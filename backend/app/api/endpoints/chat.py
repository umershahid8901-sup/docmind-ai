from typing import Optional, List, Dict, Any
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from app.services.rag_chain import rag_chain_service
from app.api.endpoints.documents import load_documents_metadata

router = APIRouter()

class ChatRequest(BaseModel):
    question: str
    top_k: Optional[int] = None
    similarity_threshold: Optional[float] = None
    system_prompt: Optional[str] = None

class SourceReference(BaseModel):
    document: str
    page: int
    chunk: str
    relevance: float
    chunk_index: Optional[int] = None

class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceReference]
    grounded: bool
    fallback: bool
    reason: Optional[str] = None

@router.post("", response_model=ChatResponse)
def chat_with_knowledge_base(request: ChatRequest):
    """
    Process question against ChromaDB knowledge base using RAG pipeline.
    Returns grounded AI answer with expandable source references.
    """
    if not request.question or not request.question.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question string cannot be empty."
        )

    docs_meta = load_documents_metadata()

    result = rag_chain_service.execute_rag(
        question=request.question,
        documents_metadata=docs_meta,
        system_prompt=request.system_prompt,
        top_k=request.top_k,
        similarity_threshold=request.similarity_threshold
    )

    return result
