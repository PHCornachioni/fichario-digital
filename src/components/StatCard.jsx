// src/components/StatCard.jsx
import React from 'react';

// Componente de Card de Estatística (Dashboard)
export const StatCard = ({ title, value,
  bgColor = "bg-blue-500",
  textColor = "text-blue-100" }) => (
  <div className={`p-4 rounded-lg shadow-md ${bgColor} ${textColor}`}>
    <h3 className="text-sm font-medium uppercase opacity-70">{title}</h3>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);