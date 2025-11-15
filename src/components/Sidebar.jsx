// src/components/Sidebar.jsx
import React from 'react';
import {
  IconDashboard,
  IconStudents,
  IconDisciplines,
  IconGrades,
  IconLogout,
  IconClose
} from './Icons';

// Componente de Navegação (Sidebar Item)
const NavItem = ({ icon, label, page, currentPage, navigateTo }) => (
  <button
    onClick={() => navigateTo(page)}
    className={`flex items-center space-x-3 w-full p-3 rounded-lg ${
      currentPage === page
        ? 'bg-blue-600 text-white shadow-lg'
        : 'text-gray-200 hover:bg-blue-700 hover:text-white'
    } transition-colors duration-150`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

export const Sidebar = ({ currentPage, navigateTo, handleLogout, isSidebarOpen, setIsSidebarOpen }) => {
  return (
    <>
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-gray-800 text-white shadow-lg">
        <div className="flex items-center justify-center h-20 border-b border-gray-700">
          <h1 className="text-xl font-bold">Fichário Digital</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavItem icon={<IconDashboard />} label="Dashboard" page="dashboard" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconStudents />} label="Alunos" page="alunos" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconDisciplines />} label="Disciplinas" page="disciplinas" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconGrades />} label="Lançar Notas" page="notas" currentPage={currentPage} navigateTo={navigateTo} />
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full p-3 rounded-lg text-gray-200 hover:bg-red-600 hover:text-white transition-colors duration-150"
          >
            <IconLogout />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>
      
      {/* Sidebar (Mobile) - Overlay */}
      <div 
        className={`fixed inset-0 z-30 bg-black bg-opacity-50 transition-opacity md:hidden ${
          isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsSidebarOpen(false)}
      ></div>
      <aside 
        className={`fixed top-0 left-0 z-40 h-full w-64 bg-gray-800 text-white shadow-lg transform transition-transform md:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-20 p-4 border-b border-gray-700">
          <h1 className="text-xl font-bold">Fichário Digital</h1>
          <button onClick={() => setIsSidebarOpen(false)}><IconClose /></button>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavItem icon={<IconDashboard />} label="Dashboard" page="dashboard" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconStudents />} label="Alunos" page="alunos" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconDisciplines />} label="Disciplinas" page="disciplinas" currentPage={currentPage} navigateTo={navigateTo} />
          <NavItem icon={<IconGrades />} label="Lançar Notas" page="notas" currentPage={currentPage} navigateTo={navigateTo} />
        </nav>
        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full p-3 rounded-lg text-gray-200 hover:bg-red-600 hover:text-white transition-colors duration-150"
          >
            <IconLogout />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>
    </>
  );
};