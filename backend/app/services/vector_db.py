import os
import logging
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from app.core.config import settings
from app.services.embeddings import embedding_service

logger = logging.getLogger(__name__)

class VectorDBService:
    """Service managing ChromaDB vector storage and semantic search."""

    def __init__(self):
        self.persist_dir = settings.CHROMA_PERSIST_DIR
        self.client = chromadb.PersistentClient(
            path=self.persist_dir,
            settings=ChromaSettings(allow_reset=True, anonymized_telemetry=False)
        )
        self.collection_name = "docmind_knowledge_base"
        self.collection = self._get_or_create_collection()

    def _get_or_create_collection(self):
        try:
            return self.client.get_or_create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )
        except Exception as e:
            logger.error(f"Error initializing ChromaDB collection: {e}")
            raise

    def add_chunks(self, chunks: List[Dict[str, Any]]):
        """Add list of chunk dictionaries to ChromaDB."""
        if not chunks:
            return

        ids = [c["id"] for c in chunks]
        documents = [c["text"] for c in chunks]
        metadatas = [
            {
                "doc_id": c["doc_id"],
                "filename": c["filename"],
                "file_type": c["file_type"],
                "page": c["page"],
                "chunk_index": c["chunk_index"],
                "char_count": c["char_count"]
            }
            for c in chunks
        ]

        embeddings = embedding_service.embed_texts(documents)

        self.collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas
        )
        logger.info(f"Successfully added {len(chunks)} chunks to ChromaDB.")

    def search_similar(
        self,
        query: str,
        top_k: int = None,
        score_threshold: float = None
    ) -> List[Dict[str, Any]]:
        """
        Search for top_k most similar chunks for a query string.
        Returns chunk metadata, text, and normalized similarity score (0.0 to 1.0).
        """
        top_k = top_k or settings.TOP_K_RESULTS
        threshold = score_threshold if score_threshold is not None else settings.SIMILARITY_THRESHOLD

        if self.collection.count() == 0:
            return []

        query_embedding = embedding_service.embed_query(query)

        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k, self.collection.count()),
            include=["documents", "metadatas", "distances"]
        )

        matched_chunks = []
        if results and results.get("documents") and results["documents"][0]:
            docs = results["documents"][0]
            metas = results["metadatas"][0]
            distances = results["distances"][0]

            for doc, meta, dist in zip(docs, metas, distances):
                # Cosine distance to cosine similarity: similarity = 1 - distance
                similarity = max(0.0, min(1.0, 1.0 - float(dist)))
                
                # Check if similarity meets threshold
                if similarity >= threshold:
                    matched_chunks.append({
                        "id": meta.get("doc_id"),
                        "filename": meta.get("filename"),
                        "page": meta.get("page", 1),
                        "chunk_index": meta.get("chunk_index", 0),
                        "text": doc,
                        "relevance": round(similarity, 4),
                        "char_count": meta.get("char_count", len(doc))
                    })

        # Sort by relevance descending
        matched_chunks.sort(key=lambda x: x["relevance"], reverse=True)
        return matched_chunks

    def delete_document(self, doc_id: str) -> int:
        """Remove all vector entries associated with doc_id."""
        existing = self.collection.get(where={"doc_id": doc_id})
        if existing and existing.get("ids"):
            ids_to_delete = existing["ids"]
            self.collection.delete(ids=ids_to_delete)
            logger.info(f"Deleted {len(ids_to_delete)} vector entries for doc_id: {doc_id}")
            return len(ids_to_delete)
        return 0

    def get_stats(self) -> Dict[str, Any]:
        """Return collection level stats."""
        total_chunks = self.collection.count()
        # Find unique doc_ids
        unique_docs = set()
        if total_chunks > 0:
            all_meta = self.collection.get(include=["metadatas"])
            if all_meta and all_meta.get("metadatas"):
                for m in all_meta["metadatas"]:
                    if m and "doc_id" in m:
                        unique_docs.add(m["doc_id"])
        
        return {
            "total_chunks": total_chunks,
            "total_documents": len(unique_docs)
        }

    def get_chunks_for_doc(self, doc_id: str) -> List[Dict[str, Any]]:
        """Retrieve all chunk records for a given document."""
        data = self.collection.get(where={"doc_id": doc_id}, include=["documents", "metadatas"])
        chunks = []
        if data and data.get("ids"):
            for chunk_id, doc, meta in zip(data["ids"], data["documents"], data["metadatas"]):
                chunks.append({
                    "id": chunk_id,
                    "page": meta.get("page", 1),
                    "chunk_index": meta.get("chunk_index", 0),
                    "text": doc,
                    "char_count": meta.get("char_count", len(doc))
                })
            chunks.sort(key=lambda x: x["chunk_index"])
        return chunks

    def reset_db(self):
        """Purge all data from collection."""
        self.client.reset()
        self.collection = self._get_or_create_collection()

vector_db_service = VectorDBService()
