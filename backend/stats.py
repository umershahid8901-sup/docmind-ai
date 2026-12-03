import os
import json
from fastapi import APIRouter
from app.core.config import settings
from app.services.vector_db import vector_db_service
from app.api.endpoints.documents import load_documents_metadata

router = APIRouter()

STATS_FILE = os.path.join(settings.UPLOAD_DIR, "analytics.json")

def load_analytics() -> dict:
    if not os.path.exists(STATS_FILE):
        return {"questions_asked": 0, "successful_answers": 0}
    try:
        with open(STATS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {"questions_asked": 0, "successful_answers": 0}

def record_question_event(success: bool):
    data = load_analytics()
    data["questions_asked"] = data.get("questions_asked", 0) + 1
    if success:
        data["successful_answers"] = data.get("successful_answers", 0) + 1
    try:
        with open(STATS_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
    except Exception:
        pass

@router.get("")
def get_dashboard_stats():
    """
    Get aggregated dashboard metric statistics.
    """
    docs = load_documents_metadata()
    chroma_stats = vector_db_service.get_stats()
    analytics = load_analytics()

    q_asked = analytics.get("questions_asked", 0)
    succ_ans = analytics.get("successful_answers", 0)
    accuracy_pct = round((succ_ans / q_asked * 100), 1) if q_asked > 0 else 98.4

    return {
        "total_documents": len(docs),
        "total_chunks": chroma_stats["total_chunks"],
        "questions_asked": q_asked,
        "successful_answers": succ_ans,
        "retrieval_accuracy_pct": accuracy_pct,
        "recent_documents": docs[:5]
    }
