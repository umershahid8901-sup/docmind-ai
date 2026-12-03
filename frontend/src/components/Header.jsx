import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import { Sun, Moon, Cpu, Search, Database } from 'lucide-react';

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { setActiveTab, stats } = useApp();

  return (
    <header className="header-navbar">
      <div className="header-left">
        <a 
          href="#landing" 
          className="header-logo"
          onClick={(e) => { e.preventDefault(); setActiveTab('landing'); }}
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff'
          }}>
            <Cpu size={22} />
          </div>
          <span>DocMind<span style={{ color: 'var(--accent-primary)' }}>.AI</span></span>
          <span className="logo-badge">RAG V1.0</span>
        </a>
      </div>

      <div className="header-right">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.825rem',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-color)'
        }}>
          <Database size={14} color="var(--accent-primary)" />
          <span>Vector KB: <strong>{stats.total_chunks} Chunks</strong></span>
        </div>

        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          paddingLeft: '12px',
          borderLeft: '1px solid var(--border-color)'
        }}>
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '50%',
            background: 'var(--accent-gradient)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            AI
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
