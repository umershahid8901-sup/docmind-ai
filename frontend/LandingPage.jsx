import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  MessageSquareCode, 
  UploadCloud, 
  Layers, 
  ShieldCheck, 
  Zap, 
  FileText, 
  CheckCircle2, 
  ArrowRight,
  Database,
  Cpu,
  Sparkles,
  GitPullRequest
} from 'lucide-react';

const LandingPage = () => {
  const { setActiveTab, handleSeedSamples } = useApp();

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Hero Section */}
      <section style={{
        textAlign: 'center',
        padding: '4rem 1rem 3rem',
        position: 'relative'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: 'var(--radius-full)',
          background: 'var(--accent-glow)',
          border: '1px solid var(--accent-primary)',
          color: 'var(--accent-primary)',
          fontSize: '0.85rem',
          fontWeight: 600,
          marginBottom: '1.5rem'
        }}>
          <Sparkles size={16} /> Production-Grade RAG AI Engine
        </div>

        <h1 style={{
          fontSize: '3.25rem',
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          maxWidth: '850px',
          margin: '0 auto 1.25rem',
          lineHeight: 1.15
        }}>
          Your Documents. Your Knowledge. <span style={{
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Your AI.</span>
        </h1>

        <p style={{
          fontSize: '1.2rem',
          color: 'var(--text-secondary)',
          maxWidth: '680px',
          margin: '0 auto 2.5rem',
          lineHeight: 1.6
        }}>
          Ask questions from your documents and get reliable, context-aware answers with transparent source references powered by ChromaDB vector search.
        </p>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <button 
            className="btn-primary" 
            style={{ fontSize: '1rem', padding: '0.85rem 1.85rem' }}
            onClick={() => setActiveTab('chat')}
          >
            <MessageSquareCode size={20} />
            Start Chatting
          </button>

          <button 
            className="btn-secondary"
            style={{ fontSize: '1rem', padding: '0.85rem 1.85rem' }}
            onClick={() => setActiveTab('upload')}
          >
            <UploadCloud size={20} />
            Upload Documents
          </button>

          <button 
            className="btn-secondary"
            style={{ fontSize: '1rem', padding: '0.85rem 1.5rem', borderColor: 'var(--accent-primary)' }}
            onClick={() => {
              handleSeedSamples();
              setActiveTab('dashboard');
            }}
          >
            <Sparkles size={18} color="var(--accent-primary)" />
            Load Sample KB (1-Click)
          </button>
        </div>
      </section>

      {/* How RAG Works Section */}
      <section style={{ margin: '4rem 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>How RAG Pipeline Works</h2>
          <p style={{ color: 'var(--text-secondary)' }}>From raw document upload to grounded AI citation answers</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem'
        }}>
          {[
            { step: '01', title: 'Document Ingestion', desc: 'Upload PDF, TXT, or DOCX files into the system parser.', icon: UploadCloud },
            { step: '02', title: 'Semantic Chunking', desc: 'Split documents into 500-char overlapping context windows.', icon: Layers },
            { step: '03', title: 'ChromaDB Vector Store', desc: 'Generate dense embeddings & index into ChromaDB.', icon: Database },
            { step: '04', title: 'Context Retrieval', desc: 'Retrieve top-k relevant chunks based on query similarity.', icon: GitPullRequest },
            { step: '05', title: 'Grounded LLM Answer', desc: 'Inject context into prompt for accurate response + source links.', icon: ShieldCheck }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="glass-card" style={{ padding: '1.75rem', position: 'relative' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  color: 'var(--accent-primary)',
                  letterSpacing: '0.1em',
                  marginBottom: '0.5rem'
                }}>
                  STEP {item.step}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.75rem' }}>
                  <Icon size={22} color="var(--accent-primary)" />
                  <h3 style={{ fontSize: '1.1rem' }}>{item.title}</h3>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Features */}
      <section style={{ margin: '4rem 0' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Key Platform Features</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Engineered for transparency, accuracy, and anti-hallucination</p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.5rem'
        }}>
          {[
            { title: 'Zero Hallucination Guardrail', desc: 'Strict system prompt prevents inventing unsupported facts. Triggers fallback response when data is missing.', icon: ShieldCheck },
            { title: 'Clickable Source Citations', desc: 'Every answer displays file name, page number, relevance score %, and exact chunk text drawer.', icon: FileText },
            { title: 'ChromaDB Persistence', desc: 'Local vector store for instantaneous sub-100ms similarity retrieval.', icon: Database },
            { title: 'Dual Embedding Provider', desc: 'OpenAI Embeddings with local SentenceTransformers (all-MiniLM-L6-v2) fallback.', icon: Cpu },
            { title: 'RAG Evaluation Benchmarks', desc: 'Interactive test suite evaluating Answer Correctness, Groundedness %, and Fallback Accuracy.', icon: Zap },
            { title: 'Document Chunk Inspector', desc: 'View raw parsed vector chunks for any uploaded document in real time.', icon: Layers }
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="glass-card glass-card-interactive" style={{ padding: '1.75rem' }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: 'var(--accent-glow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem'
                }}>
                  <Icon size={24} color="var(--accent-primary)" />
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Supported Documents & Tech Stack */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2rem',
        margin: '4rem 0'
      }}>
        {/* Supported Files */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText color="var(--accent-primary)" /> Supported Document Types
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} color="var(--success)" />
              <div><strong>PDF Documents (.pdf)</strong> – Multi-page extraction with page number tracking</div>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} color="var(--success)" />
              <div><strong>Plain Text (.txt)</strong> – Plain text files with utf-8 character parsing</div>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={18} color="var(--success)" />
              <div><strong>Microsoft Word (.docx)</strong> – Paragraphs & table data extraction</div>
            </li>
          </ul>
        </div>

        {/* Tech Stack */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu color="var(--accent-primary)" /> Technology Stack
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.9rem' }}>
            <div><strong>Frontend:</strong> React 18, Vite, Axios</div>
            <div><strong>Backend:</strong> Python, FastAPI</div>
            <div><strong>Orchestration:</strong> LangChain</div>
            <div><strong>Vector DB:</strong> ChromaDB</div>
            <div><strong>Embeddings:</strong> OpenAI / HuggingFace</div>
            <div><strong>LLM Engine:</strong> GPT-4o-mini / Local</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        marginTop: '5rem',
        paddingTop: '2rem',
        borderTop: '1px solid var(--border-color)',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '0.85rem'
      }}>
        <p>© 2026 DocMind AI – Retrieval-Augmented Knowledge Assistant. Production-Ready Architecture.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
