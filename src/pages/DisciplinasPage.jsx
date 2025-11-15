// src/pages/DisciplinasPage.jsx
import React, { useState } from 'react';
import { db } from '../firebaseConfig'; // Importa o DB
import { collection, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { IconEdit, IconDelete } from '../components/Icons';

export const DisciplinasPage = ({ disciplines, userId }) => {
  const [form, setForm] = useState({ name: '', acronym: '' });
  const [editingDiscipline, setEditingDiscipline] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // caminho do Firestore
  const disciplinesCollection = collection(db, 'teachers', userId, 'disciplines');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    setLoading(true);
    
    try {
      if (editingDiscipline) {
        // Atualizar
        const discDoc = doc(db, 'teachers', userId, 'disciplines', editingDiscipline.docId);
        await updateDoc(discDoc, form);
        setEditingDiscipline(null);
      } else {
        // Adicionar
        await addDoc(disciplinesCollection, form);
      }
      setForm({ name: '', acronym: '' });
    } catch (err) {
      console.error("Erro ao salvar disciplina:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (discipline) => {
    setForm({ name: discipline.name, acronym: discipline.acronym || '' });
    setEditingDiscipline(discipline);
  };
  
  const handleDelete = async (disciplineDocId) => {
    if (window.confirm("Tem certeza que deseja excluir esta disciplina?")) {
      try {
        const discDoc = doc(db, 'teachers', userId, 'disciplines', disciplineDocId);
        await deleteDoc(discDoc);
      } catch (err) {
        console.error("Erro ao excluir disciplina:", err);
      }
    }
  };
  
  const cancelEdit = () => {
    setEditingDiscipline(null);
    setForm({ name: '', acronym: '' });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Gerenciar Disciplinas</h1>
      
      {/* Formulário */}
      <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow-md space-y-4">
        <h3 className="text-lg font-semibold">{editingDiscipline ? 'Editar Disciplina' : 'Adicionar Nova Disciplina'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleInputChange}
            placeholder="Nome da Disciplina (ex: Matemática)"
            required
            className="p-2 border rounded-md"
          />
          <input
            type="text"
            name="acronym"
            value={form.acronym}
            onChange={handleInputChange}
            placeholder="Sigla (ex: MAT)"
            className="p-2 border rounded-md"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Salvando...' : (editingDiscipline ? 'Atualizar' : 'Salvar')}
          </button>
          {editingDiscipline && (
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
      
      {/* Lista de Disciplinas */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-2">Lista de Disciplinas</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sigla</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {disciplines.map(disc => (
                <tr key={disc.docId}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{disc.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{disc.acronym || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => handleEdit(disc)} className="text-indigo-600 hover:text-indigo-900"><IconEdit /></button>
                    <button onClick={() => handleDelete(disc.docId)} className="text-red-600 hover:text-red-900"><IconDelete /></button>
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