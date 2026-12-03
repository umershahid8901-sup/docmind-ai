import React from 'react';
import { useApp } from './context/AppContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import UploadPage from './pages/UploadPage';
import KnowledgeBase from './pages/KnowledgeBase';
import ChatPage from './pages/ChatPage';
import EvaluationPage from './pages/EvaluationPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  const { activeTab } = useApp();

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'landing': return <LandingPage />;
      case 'dashboard': return <Dashboard />;
      case 'upload': return <UploadPage />;
      case 'knowledge-base': return <KnowledgeBase />;
      case 'chat': return <ChatPage />;
      case 'evaluation': return <EvaluationPage />;
      case 'settings': return <SettingsPage />;
      default: return <LandingPage />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <main className="page-wrapper">
          {renderCurrentPage()}
        </main>
      </div>
      <Toast />
    </div>
  );
}

export default App;
