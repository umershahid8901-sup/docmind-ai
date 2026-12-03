import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, Save, RefreshCw, Key, Sliders, Cpu, FileCode } from 'lucide-react';

const SettingsPage = () => {
  const { settings, setSettings, showToast } = useApp();
  const [form, setForm] = useState({ ...settings });

  const handleSave = (e) => {
    e.preventDefault();
    setSettings(form);
    showToast('RAG Pipeline settings saved successfully!', 'success');
  };

  const handleReset = () => {
    const defaults = {
      topK: 4,
      similarityThreshold: 0.35,
      chunkSize: 500,
      chunkOverlap: 50,
      systemPrompt: "You are a knowledge-base assistant. Answer the user's question only using the provided context. Do not invent facts. If the answer is not present in the context, clearly state that the information could not be found in the knowledge base."
    };
    setForm(defaults);
    setSettings(defaults);
    showToast('Settings reset to default parameters', 'info');
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: '850px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem' }}>Pipeline & System Settings</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Configure vector retrieval parameters, similarity thresholds, and AI prompt guardrails
        </p>
      </div>

      <form onSubmit={handleSave}>
        {/* RAG Retrieval Parameters */}
        <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders color="var(--accent-primary)" /> Retrieval & Embedding Parameters
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Top-K Chunks Retrieved ({form.topK})
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={form.topK}
                onChange={(e) => setForm({ ...form, topK: parseInt(e.target.value) })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Number of relevant vector chunks passed to LLM context window.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Similarity Threshold ({form.similarityThreshold})
              </label>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={form.similarityThreshold}
                onChange={(e) => setForm({ ...form, similarityThreshold: parseFloat(e.target.value) })}
                style={{ width: '100%' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Minimum cosine similarity score required to trigger LLM answer vs fallback.
              </span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Chunk Size (Chars)
              </label>
              <input
                type="number"
                value={form.chunkSize}
                onChange={(e) => setForm({ ...form, chunkSize: parseInt(e.target.value) })}
                className="chat-input"
                style={{ width: '100%', padding: '0.6rem 0.85rem' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Chunk Overlap (Chars)
              </label>
              <input
                type="number"
                value={form.chunkOverlap}
                onChange={(e) => setForm({ ...form, chunkOverlap: parseInt(e.target.value) })}
                className="chat-input"
                style={{ width: '100%', padding: '0.6rem 0.85rem' }}
              />
            </div>
          </div>
        </div>

        {/* System Prompt Customization */}
        <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileCode color="var(--accent-primary)" /> Anti-Hallucination System Prompt
          </h3>

          <textarea
            rows="5"
            className="chat-input"
            value={form.systemPrompt}
            onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
            style={{ width: '100%', resize: 'vertical', lineHeight: 1.5 }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', display: 'block' }}>
            Instructs LLM to rely solely on retrieved document context.
          </span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            <RefreshCw size={16} /> Reset to Defaults
          </button>
          <button type="submit" className="btn-primary">
            <Save size={16} /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
