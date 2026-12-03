import React, { useState } from 'react';
import { runEvaluation } from '../services/api';
import { useApp } from '../context/AppContext';
import { 
  TestTube2, 
  Play, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  Target, 
  Zap, 
  Loader2,
  FileText
} from 'lucide-react';

const EvaluationPage = () => {
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [evalData, setEvalData] = useState(null);

  const handleExecuteEvaluation = async () => {
    setLoading(true);
    showToast('Executing 10 automated RAG benchmark tests...', 'info');

    try {
      const data = await runEvaluation();
      setEvalData(data);
      showToast('Evaluation benchmark complete!', 'success');
    } catch (err) {
      showToast(`Evaluation failed: ${err.message}`, 'danger');
    } finally {
      setLoading(false);
    }
  };

  const metrics = evalData?.metrics;
  const results = evalData?.results || [];

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h1 style={{ fontSize: '1.85rem' }}>Test & Evaluation Suite</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Benchmark RAG accuracy, source relevance, groundedness, and hallucination resistance
          </p>
        </div>

        <button 
          className="btn-primary"
          onClick={handleExecuteEvaluation}
          disabled={loading}
          style={{ padding: '0.85rem 1.65rem' }}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={18} /> Running Benchmarks...
            </>
          ) : (
            <>
              <Play size={18} /> Run RAG Evaluation (10 Tests)
            </>
          )}
        </button>
      </div>

      {/* Metrics Header Cards */}
      {metrics && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem'
        }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Answer Correctness
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)', marginTop: '0.25rem' }}>
              {metrics.answer_correctness_pct}%
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Groundedness Score
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-primary)', marginTop: '0.25rem' }}>
              {metrics.groundedness_pct}%
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Source Relevance
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', marginTop: '0.25rem' }}>
              {metrics.source_relevance_pct}%
            </div>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Fallback Accuracy
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--warning)', marginTop: '0.25rem' }}>
              {metrics.fallback_accuracy_pct}%
            </div>
          </div>
        </div>
      )}

      {/* Evaluation Results Table */}
      <div className="glass-card" style={{ padding: '1.5rem', overflowX: 'auto' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TestTube2 color="var(--accent-primary)" />
          Benchmark Evaluation Dataset (10 Test Questions)
        </h3>

        {results.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Click <strong>"Run RAG Evaluation"</strong> to execute live benchmark queries against your knowledge base!
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem' }}>#</th>
                <th style={{ padding: '0.75rem' }}>Test Category</th>
                <th style={{ padding: '0.75rem' }}>Question</th>
                <th style={{ padding: '0.75rem' }}>Expected Answer</th>
                <th style={{ padding: '0.75rem' }}>AI Response</th>
                <th style={{ padding: '0.75rem' }}>Top Source</th>
                <th style={{ padding: '0.75rem' }}>Grounded?</th>
                <th style={{ padding: '0.75rem' }}>Correct?</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 700 }}>{r.id}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{
                      background: 'var(--bg-tertiary)',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}>
                      {r.test_type}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', fontWeight: 600, maxWidth: '200px' }}>{r.question}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-secondary)', maxWidth: '200px' }}>{r.expected_answer}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-primary)', maxWidth: '220px' }}>{r.ai_answer}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.top_source}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {r.grounded ? (
                      <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                        <CheckCircle2 size={15} /> Yes
                      </span>
                    ) : (
                      <span style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '3px', fontWeight: 700 }}>
                        <XCircle size={15} /> No
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {r.correct ? (
                      <span style={{ color: 'var(--success)', fontWeight: 700 }}>PASS</span>
                    ) : (
                      <span style={{ color: 'var(--danger)', fontWeight: 700 }}>FAIL</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EvaluationPage;
