import os
import re
from typing import List, Dict, Any
from pypdf import PdfReader
import docx

class DocumentProcessor:
    """Service to parse, extract, and clean text from PDF, TXT, and DOCX documents."""

    @staticmethod
    def clean_text(text: str) -> str:
        """Clean extracted raw text by normalizing whitespace and special characters."""
        if not text:
            return ""
        # Replace multiple space/newlines with clean formatting
        text = re.sub(r'[\r\f]', '\n', text)
        text = re.sub(r'\n{3,}', '\n\n', text)
        text = re.sub(r'[ \t]+', ' ', text)
        return text.strip()

    @classmethod
    def extract_text_from_pdf(cls, file_path: str) -> List[Dict[str, Any]]:
        """Extract text from PDF file page by page."""
        pages_content = []
        try:
            reader = PdfReader(file_path)
            for i, page in enumerate(reader.pages):
                raw_text = page.extract_text() or ""
                cleaned = cls.clean_text(raw_text)
                if cleaned:
                    pages_content.append({
                        "page": i + 1,
                        "text": cleaned
                    })
        except Exception as e:
            raise ValueError(f"Failed to read PDF document: {str(e)}")
        
        return pages_content

    @classmethod
    def extract_text_from_docx(cls, file_path: str) -> List[Dict[str, Any]]:
        """Extract text from DOCX document."""
        try:
            doc = docx.Document(file_path)
            full_text = []
            for p in doc.paragraphs:
                if p.text.strip():
                    full_text.append(p.text.strip())
            
            # Combine tables if present
            for table in doc.tables:
                for row in table.rows:
                    row_data = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_data:
                        full_text.append(" | ".join(row_data))
            
            combined_text = "\n".join(full_text)
            cleaned = cls.clean_text(combined_text)
            return [{"page": 1, "text": cleaned}] if cleaned else []
        except Exception as e:
            raise ValueError(f"Failed to read DOCX document: {str(e)}")

    @classmethod
    def extract_text_from_txt(cls, file_path: str) -> List[Dict[str, Any]]:
        """Extract text from TXT file with utf-8 encoding."""
        try:
            encodings = ['utf-8', 'latin-1', 'cp1252']
            text = ""
            for enc in encodings:
                try:
                    with open(file_path, 'r', encoding=enc) as f:
                        text = f.read()
                        break
                except UnicodeDecodeError:
                    continue
            
            cleaned = cls.clean_text(text)
            return [{"page": 1, "text": cleaned}] if cleaned else []
        except Exception as e:
            raise ValueError(f"Failed to read TXT document: {str(e)}")

    @classmethod
    def process_file(cls, file_path: str, filename: str) -> List[Dict[str, Any]]:
        """Main dispatcher to process document by extension."""
        ext = os.path.splitext(filename)[1].lower()
        if ext == ".pdf":
            return cls.extract_text_from_pdf(file_path)
        elif ext == ".docx":
            return cls.extract_text_from_docx(file_path)
        elif ext == ".txt":
            return cls.extract_text_from_txt(file_path)
        else:
            raise ValueError(f"Unsupported file format: {ext}")
