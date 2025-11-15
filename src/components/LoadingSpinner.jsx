// src/components/LoadingSpinner.jsx
import React from 'react';

// Componente de Spinner de Carregamento
export const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);