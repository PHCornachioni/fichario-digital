// src/pages/DashboardPage.jsx
import React, { useMemo } from 'react';
import { StatCard } from '../components/StatCard';

export const DashboardPage = ({ students, disciplines, grades }) => {
  const stats = useMemo(() => {
    const totalStudents = students.length;
    const totalDisciplines = disciplines.length;
    let overallAverage = 0;
    
    if (grades.length > 0) {
      const sum = grades.reduce((acc, grade) => acc + (parseFloat(grade.grade) || 0), 0);
      overallAverage = (sum / grades.length).toFixed(1);
    }
    
    // Média por Aluno
    const gradesByStudent = grades.reduce((acc, grade) => {
      if (!acc[grade.studentDocId]) {
        acc[grade.studentDocId] = {
          name: grade.studentName,
          grades: []
        };
      }
      acc[grade.studentDocId].grades.push(parseFloat(grade.grade) || 0);
      return acc;
    }, {});
    
    const studentAverages = Object.values(gradesByStudent).map(student => {
      const sum = student.grades.reduce((a, b) => a + b, 0);
      const avg = student.grades.length > 0 ? sum / student.grades.length : 0;
      return { name: student.name, average: avg };
    }).sort((a, b) => b.average - a.average); // Ordena do maior para o menor

    const topStudents = studentAverages.slice(0, 10);
    const bottomStudents = [...studentAverages].reverse().slice(0, 10); // Pega os 10 últimos

    // Média por Disciplina
    const gradesByDiscipline = grades.reduce((acc, grade) => {
      if (!acc[grade.disciplineDocId]) {
        acc[grade.disciplineDocId] = {
          name: grade.disciplineName,
          grades: []
        };
      }
      acc[grade.disciplineDocId].grades.push(parseFloat(grade.grade) || 0);
      return acc;
    }, {});

    const disciplineAverages = Object.values(gradesByDiscipline).map(disc => {
      const sum = disc.grades.reduce((a, b) => a + b, 0);
      const avg = disc.grades.length > 0 ? sum / disc.grades.length : 0;
      return { name: disc.name, average: avg.toFixed(1) };
    });
    
     // Média por Turma
    const gradesByClass = grades.reduce((acc, grade) => {
      const student = students.find(s => s.docId === grade.studentDocId);
      const className = student ? student.class : 'Sem Turma';
      if (!acc[className]) {
        acc[className] = { grades: [] };
      }
      acc[className].grades.push(parseFloat(grade.grade) || 0);
      return acc;
    }, {});

    const classAverages = Object.keys(gradesByClass).map(className => {
      const sum = gradesByClass[className].grades.reduce((a, b) => a + b, 0);
      const avg = gradesByClass[className].grades.length > 0 ? sum / gradesByClass[className].grades.length : 0;
      return { name: className, average: avg.toFixed(1) };
    });


    return {
      totalStudents,
      totalDisciplines,
      overallAverage: grades.length > 0 ? overallAverage : 'N/A',
      topStudents,
      bottomStudents,
      disciplineAverages,
      classAverages,
    };
  }, [students, disciplines, grades]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
      
      {/* Cards de Estatística */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Total de Alunos" value={stats.totalStudents} bgColor="bg-blue-500" textColor="text-blue-100" />
        <StatCard title="Total de Disciplinas" value={stats.totalDisciplines} bgColor="bg-green-500" textColor="text-green-100" />
        <StatCard title="Média Geral" value={stats.overallAverage} bgColor="bg-yellow-500" textColor="text-yellow-100" />
      </div>

      {/* Visão Geral */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Alunos */}
        <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-700 mb-2">Top 10 Alunos</h3>
          <ul className="space-y-2">
            {stats.topStudents.length > 0 ? (
              stats.topStudents.map((student, i) => (
                <li key={i} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 truncate">{student.name}</span>
                  <span className="font-bold text-green-600">{student.average.toFixed(1)}</span>
                </li>
              ))
            ) : (
              <p className="text-sm text-gray-500">Sem dados de notas.</p>
            )}
          </ul>
        </div>

        {/* Alunos com Menor Média */}
        <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-700 mb-2">Alunos (Menor Média)</h3>
          <ul className="space-y-2">
            {stats.bottomStudents.length > 0 ? (
              stats.bottomStudents.map((student, i) => (
                <li key={i} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 truncate">{student.name}</span>
                  <span className="font-bold text-red-600">{student.average.toFixed(1)}</span>
                </li>
              ))
            ) : (
              <p className="text-sm text-gray-500">Sem dados de notas.</p>
            )}
          </ul>
        </div>
        
        {/* Média por Turma */}
        <div className="lg:col-span-1 bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-700 mb-2">Média por Turma</h3>
          <ul className="space-y-2">
            {stats.classAverages.length > 0 ? (
              stats.classAverages.map((c, i) => (
                <li key={i} className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 truncate">{c.name}</span>
                  <span className="font-bold text-blue-600">{c.average}</span>
                </li>
              ))
            ) : (
              <p className="text-sm text-gray-500">Sem dados de notas.</p>
            )}
          </ul>
        </div>

        {/* Média por Disciplina */}
        <div className="lg:col-span-3 bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold text-gray-700 mb-2">Média por Disciplina</h3>
          <ul className="space-y-2">
            {stats.disciplineAverages.length > 0 ? (
              stats.disciplineAverages.map((disc, i) => (
                <li key={i} className="flex justify-between items-center text-sm p-2 bg-gray-50 rounded">
                  <span className="text-gray-600 font-medium">{disc.name}</span>
                  <span className="font-bold text-indigo-600">{disc.average}</span>
                </li>
              ))
            ) : (
              <p className="text-sm text-gray-500">Sem dados de disciplinas ou notas.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};