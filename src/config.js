// src/config.js

export const API_URL = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV
    ? "http://localhost:8000"
    : "https://mlmbackend-mauve.vercel.app");

// VITE_API_URL is configured in Vercel only after the RAG backend is live.
export const CHAT_API_ENABLED = Boolean(
  import.meta.env.DEV || import.meta.env.VITE_API_URL
);
