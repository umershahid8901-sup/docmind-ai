import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const getStats = async () => {
  const response = await api.get('/stats');
  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get('/documents');
  return response.data;
};

export const uploadDocuments = async (files) => {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });

  const response = await api.post('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getDocumentChunks = async (docId) => {
  const response = await api.get(`/documents/${docId}/chunks`);
  return response.data;
};

export const deleteDocument = async (docId) => {
  const response = await api.delete(`/documents/${docId}`);
  return response.data;
};

export const sendChatMessage = async (chatPayload) => {
  const response = await api.post('/chat', chatPayload);
  return response.data;
};

export const performSearch = async (searchPayload) => {
  const response = await api.post('/search', searchPayload);
  return response.data;
};

export const runEvaluation = async () => {
  const response = await api.post('/evaluation');
  return response.data;
};

export const seedSampleDocuments = async () => {
  const response = await api.post('/sample-docs/seed');
  return response.data;
};

export default api;
