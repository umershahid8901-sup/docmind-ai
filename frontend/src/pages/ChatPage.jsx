import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { sendChatMessage } from '../services/api';
import SourceCard from '../components/SourceCard';
import ReactMarkdown from 'react-markdown';
import { 
  Send, 
  Bot, 
  User, 
  Trash2, 
  RefreshCw, 
  Copy, 
  Check, 
  AlertCircle, 
  Sparkles, 
  Loader2, 
  PlusCircle,
  FileText
} from 'lucide-react';

const ChatPage = () => {
  const { chatMessages, setChatMessages, settings, showToast, documents, handleSeedSamples } = useApp();
  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const messagesEndRef = useRef(null);

  const samplePrompts = [
    "What is the recommended chunk size in DocMind AI?",
    "Summarize the key steps in the RAG pipeline.",
    "What document formats are supported for upload?",
    "What technologies are used in this project?",
    "Who won the 1998 World Cup?" // Designed to test strict fallback guardrail!
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, loading]);

  const handleSend = async (textToSend) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || loading) return;

    // Add User Message
    const userMsg = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setLoading(true);

    try {
      const response = await sendChatMessage({
        question: query,
        top_k: settings.topK,
        similarity_threshold: settings.similarityThreshold,
        system_prompt: settings.systemPrompt
      });

      const aiMsg = {
        id: `ai_${Date.now()}`,
        sender: 'ai',
        text: response.answer,
        sources: response.sources || [],
        grounded: response.grounded,
        fallback: response.fallback,
        reason: response.reason,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errDetail = err.response?.data?.detail || err.message;
      const errorMsg = {
        id: `err_${Date.now()}`,
        sender: 'ai',
        text: `⚠️ **Server Error**: Unable to complete vector retrieval. ${errDetail}`,
        sources: [],
        grounded: false,
        fallback: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Response copied to clipboard', 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = () => {
    // Find last user message
    const lastUserMsg = [...chatMessages].reverse().find((m) => m.sender === 'user');
    if (lastUserMsg) {
      handleSend(lastUserMsg.text);
    }
  };

  const handleClearChat = () => {
    setChatMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: "Chat history cleared. Ask me any question from your knowledge base documents!",
        sources: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        grounded: true
      }
    ]);
  };

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div className="chat-wrapper">
        {/* Chat Top Action Bar */}
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff'
            }}>
              <Bot size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1rem' }}>DocMind Grounded AI Assistant</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Active KB: {documents.length} Document(s) Loaded
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {documents.length === 0 && (
              <button 
                className="btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', color: 'var(--accent-primary)' }}
                onClick={handleSeedSamples}
              >
                <Sparkles size={14} /> Seed KB
              </button>
            )}

            <button 
              className="btn-secondary" 
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
              onClick={handleRegenerate}
              disabled={loading}
              title="Regenerate last response"
            >
              <RefreshCw size={14} /> Regenerate
            </button>

            <button 
              className="btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
              onClick={handleClearChat}
              title="Clear chat history"
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
        </div>

        {/* Chat Scroll Container */}
        <div className="chat-messages">
          {chatMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div key={msg.id} className={`chat-message ${isUser ? 'user' : 'ai'}`}>
                <div className={`avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
                  {isUser ? <User size={18} /> : <Bot size={18} />}
                </div>

                <div style={{ maxWidth: '80%' }}>
                  <div className="message-bubble">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>

                    {/* Fallback Guardrail Warning Badge */}
                    {!isUser && msg.fallback && (
                      <div style={{
                        marginTop: '0.75rem',
                        padding: '0.5rem 0.75rem',
                        background: 'var(--warning-bg)',
                        color: 'var(--warning)',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}>
                        <AlertCircle size={15} />
                        <span>Strict Fallback Activated: No matching document context met similarity threshold ({settings.similarityThreshold}).</span>
                      </div>
                    )}

                    {/* Sources Citations Section */}
                    {!isUser && msg.sources && msg.sources.length > 0 && (
                      <div className="sources-container">
                        <div className="sources-header">
                          <FileText size={14} color="var(--accent-primary)" />
                          <span>Retrieved Sources ({msg.sources.length})</span>
                        </div>

                        {msg.sources.map((src, idx) => (
                          <SourceCard key={idx} source={src} />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Message Bottom Action Bar */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                    gap: '10px',
                    marginTop: '0.35rem'
                  }}>
                    <span className="message-timestamp">{msg.timestamp}</span>

                    {!isUser && (
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                          fontSize: '0.75rem'
                        }}
                      >
                        {copiedId === msg.id ? <Check size={12} color="var(--success)" /> : <Copy size={12} />}
                        {copiedId === msg.id ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loading && (
            <div className="chat-message ai">
              <div className="avatar ai-avatar">
                <Bot size={18} />
              </div>
              <div className="message-bubble" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Loader2 className="animate-spin" size={18} color="var(--accent-primary)" />
                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Searching ChromaDB & generating grounded response...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Prompt Suggestions Pills */}
        <div style={{
          padding: '0.5rem 1.5rem',
          background: 'var(--bg-tertiary)',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          alignItems: 'center'
        }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            Suggestions:
          </span>
          {samplePrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              disabled={loading}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-full)',
                padding: '0.3rem 0.85rem',
                fontSize: '0.775rem',
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="chat-input-container">
          <input
            type="text"
            className="chat-input"
            placeholder="Ask something about your knowledge base..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={loading}
          />

          <button
            className="btn-primary"
            style={{ padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)' }}
            onClick={() => handleSend()}
            disabled={loading || !inputQuery.trim()}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
