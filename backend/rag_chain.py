import logging
import requests
from typing import Dict, Any, List, Optional
from app.core.config import settings
from app.services.vector_db import vector_db_service

logger = logging.getLogger(__name__)

FALLBACK_MESSAGE = (
    "I couldn't find a reliable answer to this question in your current knowledge base. "
    "Please upload a relevant document or ask a question related to the available documents."
)

class RAGChainService:
    """Core RAG execution engine with context injection, strict grounding, and fallback state handling."""

    def __init__(self):
        pass

    def _call_openai_chat(self, system_prompt: str, user_prompt: str) -> Optional[str]:
        api_key = settings.OPENAI_API_KEY.strip()
        if not api_key or api_key.startswith("your_"):
            return None

        try:
            url = "https://api.openai.com/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": settings.OPENAI_MODEL,
                "temperature": 0.0,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
            }
            resp = requests.post(url, json=payload, headers=headers, timeout=15)
            if resp.status_code == 200:
                data = resp.json()
                return data["choices"][0]["message"]["content"].strip()
            else:
                logger.warning(f"OpenAI API call returned status {resp.status_code}: {resp.text}")
                return None
        except Exception as e:
            logger.error(f"OpenAI API call failed: {e}")
            return None

    def execute_rag(
        self,
        question: str,
        documents_metadata: List[Dict[str, Any]],
        system_prompt: str = None,
        top_k: int = None,
        similarity_threshold: float = None
    ) -> Dict[str, Any]:
        system_prompt = system_prompt or settings.SYSTEM_PROMPT
        top_k = top_k or settings.TOP_K_RESULTS
        threshold = similarity_threshold if similarity_threshold is not None else settings.SIMILARITY_THRESHOLD

        clean_query = question.strip()
        if not clean_query:
            return {
                "answer": "Please enter a valid question to search your knowledge base.",
                "sources": [],
                "grounded": False,
                "fallback": True,
                "reason": "empty_question"
            }

        # Check 1: Documents availability in system
        stats = vector_db_service.get_stats()
        if stats["total_documents"] == 0:
            return {
                "answer": "No documents found in your knowledge base. Please upload PDF, TXT, or DOCX files to get started.",
                "sources": [],
                "grounded": False,
                "fallback": True,
                "reason": "no_documents"
            }

        # Check 2: Perform Semantic Retrieval
        retrieved_chunks = vector_db_service.search_similar(
            query=clean_query,
            top_k=top_k,
            score_threshold=threshold
        )

        # Check 3: If no chunks met threshold -> return strict Fallback response
        if not retrieved_chunks:
            return {
                "answer": FALLBACK_MESSAGE,
                "sources": [],
                "grounded": False,
                "fallback": True,
                "reason": "relevant_information_not_found"
            }

        # Build Context String from retrieved chunks
        context_blocks = []
        sources = []

        for idx, chunk in enumerate(retrieved_chunks, 1):
            context_blocks.append(
                f"[Source {idx}]: Document: {chunk['filename']} (Page {chunk['page']})\n"
                f"Content: {chunk['text']}"
            )
            sources.append({
                "document": chunk["filename"],
                "page": chunk["page"],
                "chunk": chunk["text"],
                "relevance": chunk["relevance"],
                "chunk_index": chunk["chunk_index"]
            })

        full_context = "\n\n".join(context_blocks)
        user_prompt = f"Context:\n{full_context}\n\nQuestion: {clean_query}"

        # Step 4: Execute LLM Generation
        answer = self._call_openai_chat(system_prompt, user_prompt)
        is_grounded = True

        if answer:
            negation_phrases = [
                "could not be found", "not present in the context", 
                "cannot find", "no information provided", "not mentioned in the context"
            ]
            if any(phrase in answer.lower() for phrase in negation_phrases):
                is_grounded = False
        else:
            # Fallback to direct context synthesis if OpenAI API call fails or key is missing
            answer = self._synthesize_direct_answer(clean_query, retrieved_chunks)

        return {
            "answer": answer or FALLBACK_MESSAGE,
            "sources": sources,
            "grounded": is_grounded,
            "fallback": not is_grounded,
            "reason": None if is_grounded else "unsupported_by_context"
        }

    def _synthesize_direct_answer(self, query: str, chunks: List[Dict[str, Any]]) -> str:
        top_chunk = chunks[0]
        paragraphs = [c["text"] for c in chunks[:3]]
        combined_snippets = "\n\n".join(paragraphs)

        return (
            f"Based on your document **{top_chunk['filename']}** (Page {top_chunk['page']}):\n\n"
            f"{combined_snippets}"
        )

rag_chain_service = RAGChainService()
