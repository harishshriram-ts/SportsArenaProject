// Base URL of the Spring Boot API. Override with VITE_API_BASE_URL (see .env.example).
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';
