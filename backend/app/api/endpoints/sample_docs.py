import os
import shutil
import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from app.core.config import settings
from app.services.document_processor import DocumentProcessor
from app.services.chunker import TextChunker
from app.services.vector_db import vector_db_service
from app.api.endpoints.documents import load_documents_metadata, save_documents_metadata

router = APIRouter()

SAMPLE_DOCS_DATA = [
    {
        "filename": "AI_Development_Guide.txt",
        "content": """====================================================================
DocMind AI DEVELOPMENT GUIDE & BEST PRACTICES
====================================================================

1. System Architecture Overview
DocMind AI is a production-grade Retrieval-Augmented Generation (RAG) assistant.
The system follows a strict document-grounded strategy:
Document Upload -> Text Extraction -> Chunking -> Vector Storage (ChromaDB) -> Semantic Retrieval -> Context Injection -> LLM Answer.

2. Chunking & Vector Search Parameters
- Recommended Chunk Size: 500 characters
- Chunk Overlap: 50 characters
- Default Similarity Metric: Cosine Similarity
- Threshold Cutoff: 0.35
- Top-K Retrieval: 4 chunks per query.

3. Anti-Hallucination Guardrails
The system prompt enforces zero hallucination:
"Answer the user's question only using the provided context. Do not invent facts."
If similarity scores fall below 0.35 or no context exists, the system MUST return the standard fallback response:
"I couldn't find a reliable answer to this question in your current knowledge base. Please upload a relevant document or ask a question related to the available documents."
"""
    },
    {
        "filename": "RAG_Architecture_Primer.txt",
        "content": """====================================================================
RETRIEVAL-AUGMENTED GENERATION (RAG) PRIMER
====================================================================

RAG optimizes the output of a large language model by referencing an authoritative knowledge base outside its training data before generating a response.

Key Advantages of RAG:
1. Prevents LLM Hallucinations: Grounds answers in real-time uploaded documents.
2. Source Transparency: Every generated claim includes clickable document name, page number, and relevance percentage.
3. Easy Data Updates: Deleting a document instantly removes its vectors from ChromaDB without needing LLM retraining.
4. Data Privacy: Enterprise documents stay in local vector storage.
"""
    },
    {
        "filename": "docmind_Product_Documentation.txt",
        "content": """====================================================================
DocMind AI PRODUCT MANUAL & USER GUIDE
====================================================================

Supported Document Types:
- PDF (.pdf): Extracts page-by-page text using PyPDF parser.
- Text (.txt): Ingests UTF-8 and Latin-1 encoded plain text.
- Word (.docx): Extracts paragraphs and tables via python-docx.

Dashboard & Analytics:
The dashboard tracks total uploaded documents, total embedded chunks in ChromaDB, questions asked, successful answers, and overall retrieval accuracy percentage.

Test & Evaluation Suite:
Includes 10 built-in test benchmarks measuring Answer Correctness, Groundedness %, Source Relevance, and Fallback Accuracy.
"""
    },
    {
        "filename": "Company_FAQ_and_Policies.txt",
        "content": """====================================================================
docmind ENTERPRISE FAQ AND COMPLIANCE POLICIES
====================================================================

Q: How is data stored?
A: Documents are stored locally in the uploaded_documents directory, and embeddings are stored in ChromaDB vector database.

Q: Is API key required?
A: No, if no OpenAI API Key is provided, DocMind AI seamlessly uses local SentenceTransformers (all-MiniLM-L6-v2) for embeddings and direct context synthesis.

Q: What is the file size limit?
A: Maximum document size per file is 25 MB.
"""
    },
    {
        "filename": "Internship_Project_Guide.txt",
        "content": """====================================================================
INTERNSHIP & AI CAPSTONE PROJECT DELIVERABLES GUIDE
====================================================================

Project Deliverables Required:
1. Deployed React + Vite Frontend UI.
2. Deployed Python FastAPI Backend API with ChromaDB integration.
3. RAG Pipeline demonstrating Upload -> Extraction -> Chunking -> Vector DB -> Retrieval -> Citation.
4. Comprehensive README.md with 20 sections and AI_USAGE.md.
5. Evaluation Table with 10 test scenarios.
"""
    }
]

@router.post("/seed")
def seed_sample_knowledge_base():
    """
    Auto-populate 5 sample documents into Knowledge Base and ingest them into ChromaDB.
    """
    existing_docs = load_documents_metadata()
    existing_names = {d["name"] for d in existing_docs}

    chunker = TextChunker()
    seeded_count = 0

    for item in SAMPLE_DOCS_DATA:
        fname = item["filename"]
        if fname in existing_names:
            continue

        # Save to sample_documents and upload_documents directory
        sample_path = os.path.join(settings.SAMPLE_DOCS_DIR, fname)
        with open(sample_path, "w", encoding="utf-8") as f:
            f.write(item["content"])

        doc_id = f"doc_sample_{uuid.uuid4().hex[:6]}"
        upload_path = os.path.join(settings.UPLOAD_DIR, f"{doc_id}_{fname}")
        shutil.copyfile(sample_path, upload_path)

        file_size = len(item["content"].encode("utf-8"))

        # Process & Chunk
        pages_content = [{"page": 1, "text": DocumentProcessor.clean_text(item["content"])}]
        chunks = chunker.chunk_pages(
            pages_content=pages_content,
            doc_id=doc_id,
            filename=fname,
            file_type="TXT"
        )

        vector_db_service.add_chunks(chunks)

        doc_record = {
            "id": doc_id,
            "name": fname,
            "type": "TXT",
            "size_bytes": file_size,
            "size_formatted": f"{round(file_size / 1024, 1)} KB",
            "chunks_count": len(chunks),
            "pages_count": 1,
            "status": "Processed",
            "upload_date": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "file_path": upload_path
        }

        existing_docs.insert(0, doc_record)
        seeded_count += 1

    save_documents_metadata(existing_docs)

    return {
        "message": f"Successfully seeded {seeded_count} sample document(s) into ChromaDB knowledge base.",
        "seeded_count": seeded_count,
        "total_documents": len(existing_docs)
    }

