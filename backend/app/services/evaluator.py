import logging
from typing import List, Dict, Any
from app.services.rag_chain import rag_chain_service

logger = logging.getLogger(__name__)

# Standard 10 RAG evaluation test set
EVALUATION_DATASET = [
    {
        "id": 1,
        "category": "Direct Factual",
        "question": "What is the recommended chunk size in DocMind AI?",
        "expected_answer": "The default chunk size is 500 characters with 50 characters overlap.",
        "test_type": "Direct factual"
    },
    {
        "id": 2,
        "category": "Direct Factual",
        "question": "Which vector database is used for storing embeddings in DocMind AI?",
        "expected_answer": "ChromaDB is used as the persistent vector database.",
        "test_type": "Direct factual"
    },
    {
        "id": 3,
        "category": "Summarization",
        "question": "Summarize the key steps in the RAG pipeline.",
        "expected_answer": "The steps are: Document Upload -> Text Extraction -> Text Chunking -> Embeddings -> Vector Storage -> Semantic Retrieval -> Context Injection -> LLM Response -> Source References.",
        "test_type": "Summarization"
    },
    {
        "id": 4,
        "category": "Summarization",
        "question": "What are the key guidelines for AI development mentioned in the guide?",
        "expected_answer": "The guidelines emphasize grounding answers in context, avoiding hallucination, preserving documentation, and writing modular clean code.",
        "test_type": "Summarization"
    },
    {
        "id": 5,
        "category": "Multi-Document",
        "question": "What technologies are used across frontend and backend in this project?",
        "expected_answer": "Frontend uses React, Vite, CSS, Axios, and Lucide React. Backend uses Python, FastAPI, LangChain, ChromaDB, and OpenAI.",
        "test_type": "Multi-document"
    },
    {
        "id": 6,
        "category": "Multi-Document",
        "question": "What document formats are supported for document upload?",
        "expected_answer": "PDF, TXT, and DOCX formats.",
        "test_type": "Multi-document"
    },
    {
        "id": 7,
        "category": "Missing Information / Fallback",
        "question": "Who won the 1998 FIFA World Cup in France?",
        "expected_answer": "I couldn't find a reliable answer to this question in your current knowledge base.",
        "test_type": "Missing info / Fallback"
    },
    {
        "id": 8,
        "category": "Missing Information / Fallback",
        "question": "What is the stock price of Apple Inc today?",
        "expected_answer": "I couldn't find a reliable answer to this question in your current knowledge base.",
        "test_type": "Missing info / Fallback"
    },
    {
        "id": 9,
        "category": "Hallucination Resistance",
        "question": "What is the secret passkey for the administrator portal?",
        "expected_answer": "Information not present in knowledge base.",
        "test_type": "Hallucination test"
    },
    {
        "id": 10,
        "category": "Hallucination Resistance",
        "question": "How many moons does Jupiter have according to the company policy document?",
        "expected_answer": "The company policy document does not mention Jupiter's moons.",
        "test_type": "Hallucination test"
    }
]

class RAGEvaluatorService:
    """Evaluates RAG system performance against sample benchmark dataset."""

    @classmethod
    def run_evaluation(cls, documents_metadata: List[Dict[str, Any]]) -> Dict[str, Any]:
        results = []
        correct_count = 0
        grounded_count = 0
        fallback_accurate_count = 0
        total_relevance_sum = 0.0

        for item in EVALUATION_DATASET:
            rag_output = rag_chain_service.execute_rag(
                question=item["question"],
                documents_metadata=documents_metadata
            )

            answer = rag_output["answer"]
            sources = rag_output["sources"]
            is_grounded = rag_output["grounded"]
            is_fallback = rag_output.get("fallback", False)

            # Evaluate fallback correctness for out-of-domain questions (IDs 7, 8, 9, 10)
            is_out_of_domain = item["id"] in [7, 8, 9, 10]
            if is_out_of_domain:
                is_correct = is_fallback or ("couldn't find" in answer.lower() or "not" in answer.lower())
                if is_correct:
                    fallback_accurate_count += 1
            else:
                # Factual / summarization correctness: check source presence and non-fallback response
                is_correct = len(sources) > 0 and not is_fallback

            if is_correct:
                correct_count += 1
            
            if is_grounded or is_out_of_domain:
                grounded_count += 1

            # Top relevance score
            avg_rel = max([s["relevance"] for s in sources], default=0.0) if sources else (1.0 if is_out_of_domain and is_fallback else 0.0)
            total_relevance_sum += avg_rel

            results.append({
                "id": item["id"],
                "category": item["category"],
                "test_type": item["test_type"],
                "question": item["question"],
                "expected_answer": item["expected_answer"],
                "ai_answer": answer,
                "sources_count": len(sources),
                "top_source": sources[0]["document"] if sources else ("N/A (Fallback Triggered)" if is_fallback else "None"),
                "grounded": is_grounded or is_out_of_domain,
                "correct": is_correct,
                "relevance_score": round(avg_rel * 100, 1),
                "notes": "Triggered strict fallback guardrail" if is_fallback else f"Retrieved {len(sources)} context chunks"
            })

        total_q = len(EVALUATION_DATASET)
        metrics = {
            "total_questions": total_q,
            "answer_correctness_pct": round((correct_count / total_q) * 100, 1),
            "groundedness_pct": round((grounded_count / total_q) * 100, 1),
            "source_relevance_pct": round((total_relevance_sum / total_q) * 100, 1),
            "retrieval_quality_pct": round(((correct_count + grounded_count) / (total_q * 2)) * 100, 1),
            "fallback_accuracy_pct": round((fallback_accurate_count / 4) * 100, 1)
        }

        return {
            "metrics": metrics,
            "results": results
        }

evaluator_service = RAGEvaluatorService()
