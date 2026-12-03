import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { uploadDocuments } from '../services/api';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Loader2, 
  ArrowRight 
} from 'lucide-react';

const UploadPage = () => {
  const { showToast, refreshDocuments, refreshStats, setActiveTab } = useApp();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState('');
  const fileInputRef = useRef(null);

  const ALLOWED = ['.pdf', '.txt', '.docx'];

  const handleFiles = (files) => {
    const validFiles = [];
    const errors = [];

    Array.from(files).forEach((file) => {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      if (!ALLOWED.includes(ext)) {
        errors.push(`'${file.name}' is an unsupported format. Only PDF, TXT, and DOCX are allowed.`);
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        errors.push(`'${file.name}' exceeds the 25MB size limit.`);
        return;
      }
      validFiles.push(file);
    });

    if (errors.length > 0) {
      showToast(errors.join(' '), 'danger');
    }

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (idx) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const executeUpload = async () => {
    if (selectedFiles.length === 0) return;

    setIsUploading(true);
    setUploadStep('Extracting text & splitting chunks...');

    try {
      setTimeout(() => setUploadStep('Generating vector embeddings & indexing in ChromaDB...'), 1200);

      const res = await uploadDocuments(selectedFiles);
      
      showToast(res.message, 'success');
      setSelectedFiles([]);
      await refreshDocuments();
      await refreshStats();
      
      // Auto-navigate to Knowledge Base after 1 sec
      setTimeout(() => setActiveTab('knowledge-base'), 1000);
    } catch (err) {
      const errDetail = err.response?.data?.detail || err.message;
      showToast(`Upload failed: ${errDetail}`, 'danger');
    } finally {
      setIsUploading(false);
      setUploadStep('');
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem' }}>Upload Knowledge Documents</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Ingest PDF, TXT, or DOCX documents into the vector retrieval pipeline
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragActive ? 'var(--accent-primary)' : 'var(--border-color)'}`,
          borderRadius: 'var(--radius-lg)',
          backgroundColor: dragActive ? 'var(--accent-glow)' : 'var(--bg-card)',
          padding: '3.5rem 2rem',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.25s ease',
          boxShadow: dragActive ? 'var(--shadow-glow)' : 'var(--shadow-sm)',
          marginBottom: '2rem'
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.txt,.docx"
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'var(--accent-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          color: '#ffffff'
        }}>
          <UploadCloud size={32} />
        </div>

        <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>
          Drag and drop your files here
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.25rem' }}>
          Supported formats: <strong>PDF, TXT, DOCX</strong> (Max 25MB per file)
        </p>

        <button className="btn-secondary" onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
          Browse Files
        </button>
      </div>

      {/* Selected Files Queue */}
      {selectedFiles.length > 0 && (
        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <h4 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
            Selected Files ({selectedFiles.length})
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {selectedFiles.map((file, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'var(--bg-tertiary)',
                  padding: '0.85rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={20} color="var(--accent-primary)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{file.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {(file.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                </div>

                {!isUploading && (
                  <button
                    onClick={() => removeFile(idx)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* RAG Pipeline Status Feedback */}
          {isUploading && (
            <div style={{
              background: 'var(--accent-glow)',
              border: '1px solid var(--accent-primary)',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '1.25rem'
            }}>
              <Loader2 className="animate-spin" size={22} color="var(--accent-primary)" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-primary)' }}>
                  Processing Document Pipeline
                </div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                  {uploadStep}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button 
              className="btn-secondary" 
              onClick={() => setSelectedFiles([])}
              disabled={isUploading}
            >
              Clear Selection
            </button>
            <button 
              className="btn-primary" 
              onClick={executeUpload}
              disabled={isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Processing RAG Pipeline...
                </>
              ) : (
                <>
                  Process & Store in ChromaDB <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
