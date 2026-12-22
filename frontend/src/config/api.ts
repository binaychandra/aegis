/**
 * API Configuration
 * Automatically detects the correct API base URL based on environment
 */

// In production, backend is served on same origin (Nginx reverse proxy)
// In development, backend runs on localhost:8000
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.MODE === 'production' ? '' : 'http://localhost:8000');

console.log('API Base URL:', API_BASE_URL);
