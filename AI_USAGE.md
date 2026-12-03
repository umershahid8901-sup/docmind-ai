# AI Usage and Development Transparency

This document records the AI-assisted tools and practices described by the original project author. It is a development disclosure, not a claim that every generated component was independently validated.

## Tools identified in the original project

- Antigravity AI (Google DeepMind agent): used as a pair-programming assistant for project structure, code generation, styling, and evaluation-suite development.
- OpenAI API: configured for text embeddings and chat-based answer generation when an API key is supplied.

## Reported areas of AI assistance

| Area | Reported AI assistance | Developer responsibilities |
|---|---|---|
| Architecture | Suggested separation of FastAPI endpoints, backend services, and React components | Defined supported file formats and product requirements |
| Backend | Assisted with document parsing, vector storage, and retrieval code | Reviewed retrieval thresholds and fallback behavior |
| Frontend | Assisted with React components and styling | Adjusted layout and interactive UI behavior |
| Evaluation | Assisted with initial test prompts | Reviewed the evaluation logic and reported metrics |

## Verification and limitations

The repository implementation should be treated as the source of truth. In particular, the current embedding fallback in `backend/app/services/embeddings.py` is a deterministic hash-based term representation. It is not Hugging Face SentenceTransformers, despite that claim in the original project notes.

The built-in evaluation suite uses project-defined test cases and heuristic checks. Its scores should not be presented as independently validated benchmark results.

AI-assisted code should be reviewed, tested, and checked for security before production use. Never commit API keys, private documents, or other secrets.
