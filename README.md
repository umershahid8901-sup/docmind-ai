# DocMind AI — Document-Grounded Knowledge Assistant

DocMind AI is a full-stack document question-answering application. Upload PDF, TXT, or DOCX files, index their text in ChromaDB, and ask questions through a React interface. Answers include retrieved source snippets so users can inspect the context used.

**Repository:** https://github.com/umershahid8901-sup/docmind-ai

**Source files:** Add the extracted `backend/` and `frontend/` folders from the original project archive to this repository. The project documentation and dependency/configuration templates are already prepared here.

## Features

- Upload and process PDF, TXT, and DOCX documents
- Extract, clean, and split document text into overlapping chunks
- Store chunks and embeddings in persistent ChromaDB storage
- Retrieve relevant chunks and apply a similarity threshold
- Use the OpenAI API for answer generation when configured
- Return a fallback response when useful context is not found
- Display source references and retrieved text
- Browse documents, inspect chunks, view metrics, and run built-in evaluation examples
- React + Vite frontend and FastAPI backend

## How it works

1. **Ingest:** extract text from uploaded documents.
2. **Chunk:** split extracted text into smaller overlapping passages.
3. **Embed and store:** embed passages and save them in ChromaDB.
4. **Retrieve:** compare a question embedding with stored passages.
5. **Filter:** use the configured similarity threshold to decide whether context is useful.
6. **Answer:** use the configured OpenAI chat API when credentials are available; otherwise use the local context-based fallback.
7. **Inspect:** display source information with the response.

## Technology

| Area | Tools |
|---|---|
| Frontend | React 18, Vite, Axios, React Markdown, Lucide |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| Document parsing | PyPDF, python-docx |
| Vector storage | ChromaDB |
| AI integration | OpenAI API (optional; configured through environment variables) |
| Deployment configuration | Docker, Render, Vercel |

## Run locally

### Requirements

- Python 3.10+
- Node.js 18+ and npm
- An OpenAI API key for OpenAI-powered features (optional)

### 1. Get the source

Extract the original `DocMind.AI-main.zip` archive on your computer, then upload its `backend/` and `frontend/` folders to the root of this repository using GitHub's **Add file → Upload files** option.

### 2. Start the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment:

- Windows PowerShell: `.venv\\Scripts\\Activate.ps1`
- macOS/Linux: `source .venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and add your own API key if you want to use OpenAI services. Never commit a real API key.

Start the API:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Configuration

The backend reads settings from `backend/.env`. Common options:

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Optional OpenAI API credential |
| `OPENAI_MODEL` | Chat model name |
| `OPENAI_EMBEDDING_MODEL` | OpenAI embedding model name |
| `CHUNK_SIZE` | Approximate chunk length |
| `CHUNK_OVERLAP` | Overlap between adjacent chunks |
| `SIMILARITY_THRESHOLD` | Retrieval cutoff |
| `TOP_K_RESULTS` | Maximum retrieved chunks |
| `CHROMA_PERSIST_DIR` | ChromaDB persistence directory |
| `UPLOAD_DIR` | Uploaded-document storage directory |

See `backend/.env.example` for defaults.

## Important implementation notes

- The supplied embedding service calls the OpenAI embeddings endpoint when a usable API key is configured. Its current local fallback is a hash-based term representation; it is **not** SentenceTransformers or a transformer-based semantic embedding model.
- The local fallback answer path is context-based and is not equivalent to an LLM response.
- The evaluation dashboard uses built-in test cases and heuristic metrics. These are project-level checks, not an independently validated benchmark.
- Similarity thresholds and source displays can help limit unsupported answers, but they do not guarantee factual correctness.
- Uploaded documents and ChromaDB data are runtime data and are excluded from version control.

## Project structure

After uploading the source folders, the repository should contain:

```text
docmind-ai/
├── backend/
│   ├── app/
│   │   ├── api/endpoints/
│   │   ├── core/
│   │   └── services/
│   ├── sample_documents/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
├── AI_USAGE.md
└── README.md
```

## License

No license file was included in the supplied archive. Unless the project owner adds a license, the source has no explicit open-source license.
