from typing import Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from app.services.vector_db import vector_db_service

router = APIRouter()

class SearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = 4
    similarity_threshold: Optional[float] = 0.0

@router.post("")
def semantic_search(request: SearchRequest):
    """
    Perform direct semantic retrieval search on ChromaDB without LLM generation.
    Returns matched chunks, scores, and metadata.
    """
    if not request.query or not request.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Search query cannot be empty."
        )

    matched = vector_db_service.search_similar(
        query=request.query,
        top_k=request.top_k,
        score_threshold=request.similarity_threshold
    )

    return {
        "query": request.query,
        "total_results": len(matched),
        "results": matched
    }
