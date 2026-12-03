from fastapi import APIRouter
from app.services.evaluator import evaluator_service
from app.api.endpoints.documents import load_documents_metadata

router = APIRouter()

@router.post("")
def run_rag_evaluation():
    """
    Run automated RAG evaluation benchmark suite across 10 sample test scenarios.
    Calculates accuracy, relevance, groundedness, and fallback metrics.
    """
    docs_meta = load_documents_metadata()
    evaluation_report = evaluator_service.run_evaluation(docs_meta)
    return evaluation_report
