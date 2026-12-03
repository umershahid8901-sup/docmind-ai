import os
import json
import uuid
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.core.config import settings
from app.core.security import sanitize_filename, validate_uploaded_file
from app.services.document_processor import DocumentProcessor
from app.services.chunker import TextChunker
from app.services.vector_db import vector_db_service

router = APIRouter()

META_FILE = os.path.join(settings.UPLOAD_DIR, "documents_meta.json")

def load_documents_metadata() -> List[Dict[str, Any]]:
    if not os.path.exists(META_FILE):
        return []
    try:
        with open(META_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return []

def save_documents_metadata(docs: List[Dict[str, Any]]):
    with open(META_FILE, "w", encoding="utf-8") as f:
        json.dump(docs, f, indent=2)

@router.get("")
def list_documents():
    """List all uploaded knowledge base documents."""
    docs = load_documents_metadata()
    return {"documents": docs}

@router.post("/upload")
async def upload_documents(files: List[UploadFile] = File(...)):
    """
    Upload one or multiple files (PDF, TXT, DOCX), process text, split into chunks,
    generate embeddings, and save into ChromaDB.
    """
    if not files:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No files provided for upload."
        )

    processed_docs = []
    chunker = TextChunker()

    for file in files:
        filename = sanitize_filename(file.filename)
        contents = await file.read()
        file_size = len(contents)

        # Validate file format and size
        validate_uploaded_file(filename, file_size)

        # Save file to upload directory
        doc_id = f"doc_{uuid.uuid4().hex[:8]}"
        saved_file_path = os.path.join(settings.UPLOAD_DIR, f"{doc_id}_{filename}")
        
        with open(saved_file_path, "wb") as f:
            f.write(contents)

        try:
            # Step 1: Extract Text
            pages_content = DocumentProcessor.process_file(saved_file_path, filename)
            if not pages_content:
                raise ValueError("No extractable text content found in document.")

            # Step 2: Chunk Text
            ext = os.path.splitext(filename)[1].lower()
            chunks = chunker.chunk_pages(
                pages_content=pages_content,
                doc_id=doc_id,
                filename=filename,
                file_type=ext.replace(".", "").upper()
            )

            # Step 3: Embed and store in ChromaDB
            vector_db_service.add_chunks(chunks)

            # Record Metadata
            doc_record = {
                "id": doc_id,
                "name": filename,
                "type": ext.replace(".", "").upper(),
                "size_bytes": file_size,
                "size_formatted": f"{round(file_size / 1024, 1)} KB" if file_size < 1024 * 1024 else f"{round(file_size / (1024 * 1024), 2)} MB",
                "chunks_count": len(chunks),
                "pages_count": len(pages_content),
                "status": "Processed",
                "upload_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "file_path": saved_file_path
            }

            all_docs = load_documents_metadata()
            all_docs.insert(0, doc_record)
            save_documents_metadata(all_docs)

            processed_docs.append(doc_record)

        except Exception as e:
            # Clean up file on failure
            if os.path.exists(saved_file_path):
                os.remove(saved_file_path)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error processing file '{filename}': {str(e)}"
            )

    return {
        "message": f"Successfully processed {len(processed_docs)} document(s).",
        "documents": processed_docs
    }

@router.get("/{doc_id}/chunks")
def get_document_chunks(doc_id: str):
    """Retrieve all chunk records for a given document."""
    chunks = vector_db_service.get_chunks_for_doc(doc_id)
    return {"doc_id": doc_id, "chunks": chunks}

@router.delete("/{doc_id}")
def delete_document(doc_id: str):
    """Delete document file, metadata, and associated ChromaDB vector records."""
    all_docs = load_documents_metadata()
    target_doc = next((d for d in all_docs if d["id"] == doc_id), None)
    
    if not target_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Document with ID '{doc_id}' not found."
        )

    # 1. Remove vectors from ChromaDB
    deleted_chunks_count = vector_db_service.delete_document(doc_id)

    # 2. Remove physical file
    file_path = target_doc.get("file_path")
    if file_path and os.path.exists(file_path):
        try:
            os.remove(file_path)
        except Exception:
            pass

    # 3. Update metadata JSON
    updated_docs = [d for d in all_docs if d["id"] != doc_id]
    save_documents_metadata(updated_docs)

    return {
        "message": f"Document '{target_doc['name']}' deleted successfully.",
        "doc_id": doc_id,
        "deleted_chunks": deleted_chunks_count
    }
