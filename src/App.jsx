// src/App.jsx
import React, { useState, useEffect } from 'react';
import { auth, db } from './firebaseConfig'; // arquivo de config
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';

// páginas e componentes
import { LoadingSpinner } from './components/LoadingSpinner';
import { Sidebar } from './components/Sidebar';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { AlunosPage } from './pages/AlunosPage';
import { DisciplinasPage } from './pages/DisciplinasPage';
import { NotasPage } from './pages/NotasPage';
import { IconMenu } from './components/Icons';

export default function App() {
  const [user, setUser] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Estados dos dados (Sincronizados com o Firestore)
  const [students, setStudents] = useState([]);
  const [disciplines, setDisciplines] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Efeito de Autenticação (Simplificado para Local)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setUserId(currentUser.uid);
      } else {
        setUser(null);
        setUserId(null);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Efeito de Carregamento de Dados (Firestore)
  useEffect(() => {
    if (!isAuthReady || !userId) {
      if (isAuthReady && !userId) setLoadingData(false);
      return;
    }
    
    setLoadingData(true);
    
    // CAMINHOS DO FIRESTORE
    const studentsPath = collection(db, 'teachers', userId, 'students');
    const disciplinesPath = collection(db, 'teachers', userId, 'disciplines');
    const gradesPath = collection(db, 'teachers', userId, 'grades');

    const unsubStudents = onSnapshot(studentsPath, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() }));
      setStudents(data);
    }, (error) => console.error("Erro ao buscar alunos:", error));

    const unsubDisciplines = onSnapshot(disciplinesPath, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() }));
      setDisciplines(data);
    }, (error) => console.error("Erro ao buscar disciplinas:", error));
    
    const unsubGrades = onSnapshot(gradesPath, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ docId: doc.id, ...doc.data() }));
      setGrades(data);
      setLoadingData(false); // Marca como carregado após a principal coleção
    }, (error) => {
      console.error("Erro ao buscar notas:", error);
      setLoadingData(false);
    });

    // Limpeza ao desmontar
    return () => {
      unsubStudents();
      unsubDisciplines();
      unsubGrades();
    };

  }, [isAuthReady, userId]); // Depende do userId estar pronto

  // Funções de Navegação e Logout
  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setUserId(null);
    // Limpa os dados locais
    setStudents([]);
    setDisciplines([]);
    setGrades([]);
  };

  const navigateTo = (page) => {
    setCurrentPage(page);
    setIsSidebarOpen(false); // Fecha a sidebar mobile ao navegar
  };

  // Renderiza a página atual
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage students={students} disciplines={disciplines} grades={grades} />;
      case 'alunos':
        return <AlunosPage students={students} grades={grades} userId={userId} />;
      case 'disciplinas':
        return <DisciplinasPage disciplines={disciplines} userId={userId} />;
      case 'notas':
        return <NotasPage students={students} disciplines={disciplines} grades={grades} userId={userId} />;
      default:
        return <DashboardPage students={students} disciplines={disciplines} grades={grades} />;
    }
  };

  // --- Renderização ---

  if (!isAuthReady) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <AuthPage />; // Renderiza a pagina de login
  }

  // Se logado, mas os dados ainda estão carregando
  if (loadingData) {
     return <LoadingSpinner />;
  }

  return (
    <div className="flex h-screen bg-gray-100 font-inter">
      <Sidebar
        currentPage={currentPage}
        navigateTo={navigateTo}
        handleLogout={handleLogout}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />
      
      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header (Mobile) */}
        <header className="md:hidden flex items-center justify-between h-20 bg-white shadow-md p-4">
          <button onClick={() => setIsSidebarOpen(true)} className="text-gray-700">
            <IconMenu />
          </button>
          <span className="text-lg font-bold text-gray-800 capitalize">{currentPage}</span>
          <div className="w-6"></div> {/* Spacer */}
        </header>

        {/* Área de Conteúdo */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-8">
          {renderCurrentPage()}
        </main>
      </div>
    </div>
  );
}