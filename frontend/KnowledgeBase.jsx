import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { deleteDocument } from '../services/api';
import ChunkViewerModal from '../components/ChunkViewerModal';
import { 
  FileText, 
  Trash2, 
  Layers, 
  Search, 
  Grid, 
  List, 
  Sparkles,
  UploadCloud,
  Eye
} from 'lucide-react';

const KnowledgeBase = () => {
  const { documents, refreshDocuments, refreshStats, showToast, setActiveTab, handleSeedSamples } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [selectedDocForChunks, setSelectedDocForChunks] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const filteredDocs = documents.filter((d) => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (docId, docName) => {
    if (!window.confirm(`Are you sure you want to delete '${docName}'? This will purge all associated vector embeddings from ChromaDB.`)) {
      return;
    }

    setDeletingId(docId);
    try {
      const res = await deleteDocument(docId);
      showToast(res.message, 'success');
      await refreshDocuments();
      await refreshStats();
    } catch (err) {
      showToast(`Failed to delete document: ${err.message}`, 'danger');
    } finally {
      setDeletingId(null);
    }
  };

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
          <h1 style={{ fontSize: '1.85rem' }}>Knowledge Base Repository</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Manage vector-indexed knowledge documents ({documents.length} Total)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={handleSeedSamples}>
            <Sparkles size={16} /> Seed Samples
          </button>
          <button className="btn-primary" onClick={() => setActiveTab('upload')}>
            <UploadCloud size={16} /> Upload New Document
          </button>
        </div>
      </div>

      {/* Filter and View Mode Bar */}
      <div className="glass-card" style={{
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'var(--bg-tertiary)',
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)',
          minWidth: '280px',
          flex: 1
        }}>
          <Search size={18} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search documents by name or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              width: '100%',
              fontSize: '0.9rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={`btn-secondary ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
            style={{ padding: '0.5rem 0.85rem' }}
          >
            <List size={18} /> Table
          </button>
          <button
            className={`btn-secondary ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            style={{ padding: '0.5rem 0.85rem' }}
          >
            <Grid size={18} /> Grid
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredDocs.length === 0 ? (
        <div className="glass-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'var(--bg-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            color: 'var(--text-muted)'
          }}>
            <FileText size={30} />
          </div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No documents found</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            {searchTerm ? 'No results matched your search term.' : 'Your knowledge base is currently empty.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button className="btn-primary" onClick={() => setActiveTab('upload')}>
              <UploadCloud size={18} /> Upload Document
            </button>
            <button className="btn-secondary" onClick={handleSeedSamples}>
              <Sparkles size={18} /> Load Sample KB
            </button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="glass-card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.85rem' }}>Document Name</th>
                <th style={{ padding: '0.85rem' }}>Format</th>
                <th style={{ padding: '0.85rem' }}>Size</th>
                <th style={{ padding: '0.85rem' }}>Vector Chunks</th>
                <th style={{ padding: '0.85rem' }}>Status</th>
                <th style={{ padding: '0.85rem' }}>Upload Date</th>
                <th style={{ padding: '0.85rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => (
                <tr key={doc.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.85rem', fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={16} color="var(--accent-primary)" />
                      {doc.name}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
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
                  <td style={{ padding: '0.85rem', color: 'var(--text-secondary)' }}>{doc.size_formatted}</td>
                  <td style={{ padding: '0.85rem' }}>
                    <button
                      onClick={() => setSelectedDocForChunks(doc)}
                      style={{
                        background: 'var(--accent-glow)',
                        color: 'var(--accent-primary)',
                        border: '1px solid var(--accent-primary)',
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Layers size={13} /> {doc.chunks_count} Chunks
                    </button>
                  </td>
                  <td style={{ padding: '0.85rem' }}>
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
                  <td style={{ padding: '0.85rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{doc.upload_date}</td>
                  <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button
                        onClick={() => setSelectedDocForChunks(doc)}
                        className="btn-secondary"
                        style={{ padding: '0.4rem 0.65rem', fontSize: '0.8rem' }}
                        title="Inspect Vector Chunks"
                      >
                        <Eye size={14} /> Chunks
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id, doc.name)}
                        className="btn-danger"
                        style={{ padding: '0.4rem 0.65rem' }}
                        disabled={deletingId === doc.id}
                        title="Delete document & purge ChromaDB vectors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="glass-card glass-card-interactive" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'var(--accent-glow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-primary)'
                }}>
                  <FileText size={22} />
                </div>
                <button
                  onClick={() => handleDelete(doc.id, doc.name)}
                  className="btn-danger"
                  style={{ padding: '0.3rem 0.5rem' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <h4 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', wordBreak: 'break-all' }}>{doc.name}</h4>
              
              <div style={{ display: 'flex', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                <span>Format: <strong>{doc.type}</strong></span>
                <span>•</span>
                <span>{doc.size_formatted}</span>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '0.75rem',
                borderTop: '1px solid var(--border-color)'
              }}>
                <button
                  onClick={() => setSelectedDocForChunks(doc)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-primary)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer'
                  }}
                >
                  <Layers size={14} /> {doc.chunks_count} Chunks
                </button>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.upload_date.split(' ')[0]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chunk Viewer Modal */}
      {selectedDocForChunks && (
        <ChunkViewerModal
          doc={selectedDocForChunks}
          onClose={() => setSelectedDocForChunks(null)}
        />
      )}
    </div>
  );
};

export default KnowledgeBase;
