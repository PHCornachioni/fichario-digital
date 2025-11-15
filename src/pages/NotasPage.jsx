// src/pages/NotasPage.jsx
import React, { useState, useMemo } from 'react';
import { db } from '../firebaseConfig'; // Importa o DB
import { collection, doc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { IconDelete } from '../components/Icons';

export const NotasPage = ({ students, disciplines, grades, userId }) => {
  const [form, setForm] = useState({
    studentDocId: '',
    disciplineDocId: '',
    grade: '',
    period: '1º Bimestre',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  
  // Caminho do Firestore
  const gradesCollection = collection(db, 'teachers', userId, 'grades');
  
  // Ordena as notas por data de criação (mais recentes primeiro)
  const recentGrades = useMemo(() => {
    return [...grades].sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
  }, [grades]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentDocId || !form.disciplineDocId || !form.grade) return;
    setLoading(true);

    const student = students.find(s => s.docId === form.studentDocId);
    const discipline = disciplines.find(d => d.docId === form.disciplineDocId);
    
    // Normaliza a nota para usar ponto (ex: 9,5 -> 9.5)
    const normalizedGrade = form.grade.replace(',', '.');

    try {
      await addDoc(gradesCollection, {
        ...form,
        grade: normalizedGrade,
        studentName: student?.name || 'Aluno Desconhecido',
        disciplineName: discipline?.name || 'Disciplina Desconhecida',
        createdAt: serverTimestamp() // Adiciona data de criação
      });
      setForm({
        studentDocId: '',
        disciplineDocId: '',
        grade: '',
        period: '1º Bimestre',
        description: ''
      });
    } catch (err) {
      console.error("Erro ao salvar nota:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (gradeDocId) => {
    if (window.confirm("Tem certeza que deseja excluir este lançamento?")) {
      try {
        const gradeDoc = doc(db, 'teachers', userId, 'grades', gradeDocId);
        await deleteDoc(gradeDoc);
      } catch (err) {
        console.error("Erro ao excluir nota:", err);
      }
    }
  };
  
  const periodos = ["1º Bimestre", "2º Bimestre", "3º Bimestre", "4º Bimestre"];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Lançar Notas</h1>

      {/* Formulário de Lançamento */}
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow-md space-y-4">
        <h3 className="text-lg font-semibold">Lançar Nova Nota</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select
            name="studentDocId"
            value={form.studentDocId}
            onChange={handleInputChange}
            required
            className="p-2 border rounded-md"
          >
            <option value="">Selecione um Aluno</option>
            {students.map(s => (
              <option key={s.docId} value={s.docId}>{s.name} ({s.class})</option>
            ))}
          </select>
          <select
            name="disciplineDocId"
            value={form.disciplineDocId}
            onChange={handleInputChange}
            required
            className="p-2 border rounded-md"
          >
            <option value="">Selecione uma Disciplina</option>
            {disciplines.map(d => (
              <option key={d.docId} value={d.docId}>{d.name}</option>
            ))}
          </select>
          <input
            type="text" // Usar texto para aceitar vírgula
            name="grade"
            value={form.grade}
            onChange={handleInputChange}
            placeholder="Nota (ex: 9,5)"
            required
            className="p-2 border rounded-md"
          />
          <select
            name="period"
            value={form.period}
            onChange={handleInputChange}
            required
            className="p-2 border rounded-md"
          >
            {periodos.map(p => (<option key={p} value={p}>{p}</option>))}
          </select>
        </div>
        <input
          type="text"
          name="description"
          value={form.description}
          onChange={handleInputChange}
          placeholder="Descrição (ex: Prova 1, Trabalho...)"
          required
          className="p-2 border rounded-md w-full"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Salvando...' : 'Salvar Nota'}
        </button>
      </form>
      
      {/* Lista de Últimos Lançamentos */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">Últimos Lançamentos</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aluno</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disciplina</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nota</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Período</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descrição</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentGrades.map(grade => (
                <tr key={grade.docId}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{grade.studentName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{grade.disciplineName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{grade.grade}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{grade.period}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{grade.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleDelete(grade.docId)} className="text-red-600 hover:text-red-900"><IconDelete /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};