import uuid
import re
from typing import List, Dict, Any
from app.core.config import settings

class RecursiveTextSplitter:
    """Standalone recursive character text splitter with overlap support."""

    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.separators = ["\n\n", "\n", ". ", "; ", ", ", " ", ""]

    def _split_text_with_separator(self, text: str, separator_idx: int) -> List[str]:
        if not text:
            return []
        if len(text) <= self.chunk_size:
            return [text]

        if separator_idx >= len(self.separators):
            # Base case: slice fixed length
            chunks = []
            for i in range(0, len(text), self.chunk_size - self.chunk_overlap):
                chunks.append(text[i:i + self.chunk_size])
            return chunks

        sep = self.separators[separator_idx]
        splits = text.split(sep) if sep else list(text)

        final_chunks = []
        current_chunk = ""

        for part in splits:
            item = part + sep if sep else part
            if len(current_chunk) + len(item) <= self.chunk_size:
                current_chunk += item
            else:
                if current_chunk:
                    final_chunks.append(current_chunk.strip())
                if len(item) > self.chunk_size:
                    sub_chunks = self._split_text_with_separator(item, separator_idx + 1)
                    final_chunks.extend(sub_chunks)
                    current_chunk = ""
                else:
                    current_chunk = item

        if current_chunk.strip():
            final_chunks.append(current_chunk.strip())

        return [c for c in final_chunks if c]

    def split_text(self, text: str) -> List[str]:
        return self._split_text_with_separator(text, 0)

class TextChunker:
    """Splits documents into overlapping chunks with metadata preservation."""

    def __init__(self, chunk_size: int = None, chunk_overlap: int = None):
        self.chunk_size = chunk_size or settings.CHUNK_SIZE
        self.chunk_overlap = chunk_overlap or settings.CHUNK_OVERLAP
        self.splitter = RecursiveTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap
        )

    def chunk_pages(
        self,
        pages_content: List[Dict[str, Any]],
        doc_id: str,
        filename: str,
        file_type: str
    ) -> List[Dict[str, Any]]:
        all_chunks = []
        global_chunk_idx = 0

        for page_data in pages_content:
            page_number = page_data.get("page", 1)
            text = page_data.get("text", "")
            
            if not text:
                continue

            raw_chunks = self.splitter.split_text(text)
            for chunk_text in raw_chunks:
                chunk_text_clean = chunk_text.strip()
                if not chunk_text_clean:
                    continue

                chunk_id = f"{doc_id}_c{global_chunk_idx}_{uuid.uuid4().hex[:6]}"
                all_chunks.append({
                    "id": chunk_id,
                    "doc_id": doc_id,
                    "filename": filename,
                    "file_type": file_type,
                    "page": page_number,
                    "chunk_index": global_chunk_idx,
                    "text": chunk_text_clean,
                    "char_count": len(chunk_text_clean)
                })
                global_chunk_idx += 1

        return all_chunks
