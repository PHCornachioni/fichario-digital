// src/pages/AlunosPage.jsx
import React, { useState, useMemo } from 'react';
import { db } from '../firebaseConfig'; // Importa o DB
import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Modal } from '../components/Modal';
import { StatCard } from '../components/StatCard';
import { IconEdit, IconDelete } from '../components/Icons';

// As props (students, grades, userId) são passadas pelo App.jsx
export const AlunosPage = ({ students, grades, userId }) => {
  const [form, setForm] = useState({ name: '', class: '', studentId: '' });
  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null); // Para o modal
  const [loading, setLoading] = useState(false);
  
  // caminho do Firestore para o projeto local
  const studentsCollection = collection(db, 'teachers', userId, 'students');
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.class) return;
    setLoading(true);
    
    try {
      if (editingStudent) {
        // Atualizar
        const studentDoc = doc(db, 'teachers', userId, 'students', editingStudent.docId);
        await updateDoc(studentDoc, form);
        setEditingStudent(null);
      } else {
        // Adicionar
        await addDoc(studentsCollection, form);
      }
      setForm({ name: '', class: '', studentId: '' });
    } catch (err) {
      console.error("Erro ao salvar aluno:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setForm({ name: student.name, class: student.class, studentId: student.studentId || '' });
    setEditingStudent(student);
  };
  
  const handleDelete = async (studentDocId) => {
    if (window.confirm("Tem certeza que deseja excluir este aluno? (Isso NÃO excluirá as notas já lançadas.)")) {
      try {
        const studentDoc = doc(db, 'teachers', userId, 'students', studentDocId);
        await deleteDoc(studentDoc);
      } catch (err) {
        console.error("Erro ao excluir aluno:", err);
      }
    }
  };
  
  const cancelEdit = () => {
    setEditingStudent(null);
    setForm({ name: '', class: '', studentId: '' });
  };
  
  // Detalhes do Aluno (Modal)
  const studentDetails = useMemo(() => {
    if (!selectedStudent) return null;
    
    const studentGrades = grades.filter(g => g.studentDocId === selectedStudent.docId);
    let average = 0;
    if (studentGrades.length > 0) {
      const sum = studentGrades.reduce((acc, g) => acc + (parseFloat(g.grade) || 0), 0);
      average = (sum / studentGrades.length).toFixed(1);
    }
    
    const gradesByDiscipline = studentGrades.reduce((acc, grade) => {
      if (!acc[grade.disciplineName]) {
        acc[grade.disciplineName] = [];
      }
      acc[grade.disciplineName].push(grade.grade);
      return acc;
    }, {});
    
    return { average, gradesByDiscipline };
    
  }, [selectedStudent, grades]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Gerenciar Alunos</h1>
      
      {/* Formulário de Adicionar/Editar */}
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow-md space-y-4">
        <h3 className="text-lg font-semibold">{editingStudent ? 'Editar Aluno' : 'Adicionar Novo Aluno'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleInputChange}
            placeholder="Nome Completo"
            required
            className="p-2 border rounded-md"
          />
          <input
            type="text"
            name="class"
            value={form.class}
            onChange={handleInputChange}
            placeholder="Turma (ex: 9º A)"
            required
            className="p-2 border rounded-md"
          />
          <input
            type="text"
            name="studentId"
            value={form.studentId}
            onChange={handleInputChange}
            placeholder="Nº Matrícula (Opcional)"
            className="p-2 border rounded-md"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Salvando...' : (editingStudent ? 'Atualizar Aluno' : 'Salvar Aluno')}
          </button>
          {editingStudent && (
            <button
              type="button"
              onClick={cancelEdit}
              className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
      
      {/* Lista de Alunos */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">Lista de Alunos</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Turma</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matrícula</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.map(student => (
                <tr key={student.docId}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button 
                      onClick={() => setSelectedStudent(student)} 
                      className="text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                      {student.name}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.class}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.studentId || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEdit(student)} className="text-indigo-600 hover:text-indigo-900"><IconEdit /></button>
                    <button onClick={() => handleDelete(student.docId)} className="text-red-600 hover:text-red-900"><IconDelete /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Modal de Detalhes do Aluno */}
      {selectedStudent && studentDetails && (
        <Modal onClose={() => setSelectedStudent(null)}>
          <h2 className="text-xl font-bold mb-2">{selectedStudent.name}</h2>
          <p className="text-gray-600 mb-4">{selectedStudent.class} {selectedStudent.studentId && `(${selectedStudent.studentId})`}</p>
          
          <div className="mb-4">
            <StatCard title="Média Geral do Aluno" value={studentDetails.average} bgColor="bg-blue-100" textColor="text-blue-800" />
          </div>

          <h3 className="font-semibold mb-2">Notas por Disciplina:</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {Object.keys(studentDetails.gradesByDiscipline).length > 0 ? (
              Object.entries(studentDetails.gradesByDiscipline).map(([discipline, gradesList]) => (
                <div key={discipline} className="p-2 bg-gray-50 rounded">
                  <span className="font-medium">{discipline}: </span>
                  <span className="text-gray-700">{gradesList.join(', ')}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500">Nenhuma nota lançada para este aluno.</p>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};