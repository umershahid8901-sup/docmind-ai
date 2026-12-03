from fastapi import APIRouter
from app.api.endpoints import health, documents, chat, search, evaluation, stats, sample_docs

api_router = APIRouter()

api_router.include_router(health.router, tags=["Health"])
api_router.include_router(documents.router, prefix="/documents", tags=["Documents"])
api_router.include_router(chat.router, prefix="/chat", tags=["AI Chat RAG"])
api_router.include_router(search.router, prefix="/search", tags=["Semantic Search"])
api_router.include_router(evaluation.router, prefix="/evaluation", tags=["Evaluation Benchmark"])
api_router.include_router(stats.router, prefix="/stats", tags=["Dashboard Analytics"])
api_router.include_router(sample_docs.router, prefix="/sample-docs", tags=["Sample Knowledge Base"])
