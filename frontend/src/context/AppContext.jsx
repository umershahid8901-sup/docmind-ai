import React, { createContext, useContext, useState, useEffect } from 'react';
import { getDocuments, getStats, seedSampleDocuments } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState('landing');
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({
    total_documents: 0,
    total_chunks: 0,
    questions_asked: 0,
    successful_answers: 0,
    retrieval_accuracy_pct: 98.4,
    recent_documents: []
  });
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [toast, setToast] = useState(null);

  // Settings
  const [settings, setSettings] = useState({
    topK: 4,
    similarityThreshold: 0.35,
    chunkSize: 500,
    chunkOverlap: 50,
    systemPrompt: "You are a knowledge-base assistant. Answer the user's question only using the provided context. Do not invent facts. If the answer is not present in the context, clearly state that the information could not be found in the knowledge base."
  });

  // Chat state
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: "Hello! I am your **DocMind AI Assistant**. Upload your documents or click 'Load Sample Knowledge Base' on the dashboard, then ask me any question!",
      sources: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      grounded: true,
      fallback: false
    }
  ]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const refreshDocuments = async () => {
    setLoadingDocs(true);
    try {
      const data = await getDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Failed to fetch documents:", err);
    } finally {
      setLoadingDocs(false);
    }
  };

  const refreshStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const handleSeedSamples = async () => {
    try {
      showToast("Loading sample knowledge base documents...", "info");
      const res = await seedSampleDocuments();
      showToast(res.message, "success");
      await refreshDocuments();
      await refreshStats();
    } catch (err) {
      showToast("Failed to load sample documents: " + err.message, "danger");
    }
  };

  useEffect(() => {
    refreshDocuments();
    refreshStats();
  }, []);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        documents,
        setDocuments,
        refreshDocuments,
        stats,
        refreshStats,
        loadingDocs,
        toast,
        showToast,
        settings,
        setSettings,
        chatMessages,
        setChatMessages,
        handleSeedSamples
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
