// src/components/Modal.jsx
import React from 'react';
import { IconClose } from './Icons';

// Componente de Modal Genérico
export const Modal = ({ children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity">
    <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg relative m-4">
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
      >
        <IconClose />
      </button>
      {children}
    </div>
  </div>
);