import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  FolderKanban, 
  UploadCloud, 
  MessageSquareCode, 
  TestTube2, 
  Settings,
  Sparkles,
  Home
} from 'lucide-react';

const Sidebar = () => {
  const { activeTab, setActiveTab } = useApp();

  const navItems = [
    { id: 'landing', label: 'Overview & Landing', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'knowledge-base', label: 'Knowledge Base', icon: FolderKanban },
    { id: 'upload', label: 'Upload Documents', icon: UploadCloud },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquareCode },
    { id: 'evaluation', label: 'Test & Evaluation', icon: TestTube2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div style={{
        fontSize: '0.75rem',
        fontWeight: 700,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        paddingLeft: '0.75rem'
      }}>
        Navigation
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveTab(item.id);
              }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div style={{
        marginTop: 'auto',
        padding: '1.25rem',
        background: 'var(--bg-tertiary)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <Sparkles size={16} color="var(--accent-primary)" />
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>RAG Engine</span>
        </div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
          Strict document grounding with ChromaDB vector search & source citations.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
