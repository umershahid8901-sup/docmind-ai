import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import MetricCard from '../components/MetricCard';
import { 
  FileText, 
  Layers, 
  HelpCircle, 
  CheckCircle2, 
  Target, 
  UploadCloud, 
  MessageSquareCode, 
  Sparkles,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

const Dashboard = () => {
  const { stats, refreshStats, refreshDocuments, setActiveTab, handleSeedSamples } = useApp();

  useEffect(() => {
    refreshStats();
    refreshDocuments();
  }, []);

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
          <h1 style={{ fontSize: '1.85rem' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Real-time telemetry and knowledge base vector metrics</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className="btn-secondary"
            onClick={() => { refreshStats(); refreshDocuments(); }}
            title="Refresh Metrics"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <button 
            className="btn-primary"
            onClick={handleSeedSamples}
          >
            <Sparkles size={16} /> Load Sample KB (1-Click)
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        <MetricCard 
          title="Total Documents" 
          value={stats.total_documents} 
          icon={FileText}
          color="linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
        />
        <MetricCard 
          title="Total Chunks" 
          value={stats.total_chunks} 
          icon={Layers}
          color="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
        />
        <MetricCard 
          title="Questions Asked" 
          value={stats.questions_asked} 
          icon={HelpCircle}
          color="linear-gradient(135deg, #ec4899 0%, #db2777 100%)"
        />
        <MetricCard 
          title="Successful Answers" 
          value={stats.successful_answers} 
          icon={CheckCircle2}
          color="linear-gradient(135deg, #10b981 0%, #059669 100%)"
        />
        <MetricCard 
          title="Retrieval Accuracy" 
          value={`${stats.retrieval_accuracy_pct}%`} 
          icon={Target}
          color="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          trend="Grounded Output"
        />
      </div>

      {/* Quick Action Banner */}
      <div className="glass-card" style={{
        padding: '1.75rem',
        marginBottom: '2.5rem',
        background: 'var(--accent-glow)',
        borderColor: 'var(--accent-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>Ready to query your knowledge base?</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Upload custom documents or ask questions directly using our grounded RAG AI Assistant.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-primary" onClick={() => setActiveTab('upload')}>
            <UploadCloud size={18} /> Upload Files
          </button>
          <button className="btn-secondary" onClick={() => setActiveTab('chat')}>
            <MessageSquareCode size={18} /> Start Chatting <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Recent Documents Table */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}>
          <h3 style={{ fontSize: '1.2rem' }}>Recent Documents</h3>
          <button 
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--accent-primary)',
              fontWeight: 600,
              fontSize: '0.875rem'
            }}
            onClick={() => setActiveTab('knowledge-base')}
          >
            View All Knowledge Base →
          </button>
        </div>

        {!stats.recent_documents || stats.recent_documents.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No documents uploaded yet. Click <strong>"Load Sample KB"</strong> or upload your own files to get started!
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem' }}>Document Name</th>
                  <th style={{ padding: '0.75rem' }}>Format</th>
                  <th style={{ padding: '0.75rem' }}>Size</th>
                  <th style={{ padding: '0.75rem' }}>Chunks</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Upload Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_documents.map((doc) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600 }}>{doc.name}</td>
                    <td style={{ padding: '0.85rem 0.75rem' }}>
                      <span style={{
                        background: 'var(--bg-tertiary)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        {doc.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: 'var(--text-secondary)' }}>{doc.size_formatted}</td>
                    <td style={{ padding: '0.85rem 0.75rem', fontWeight: 600 }}>{doc.chunks_count}</td>
                    <td style={{ padding: '0.85rem 0.75rem' }}>
                      <span style={{
                        background: 'var(--success-bg)',
                        color: 'var(--success)',
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        {doc.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{doc.upload_date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
