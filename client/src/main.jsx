import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import './styles.css';

try { document.documentElement.dataset.theme = localStorage.getItem('nb-theme') || 'dark'; } catch { /* ignore */ }
createRoot(document.getElementById('root')).render(
  <BrowserRouter><ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider></BrowserRouter>
);
