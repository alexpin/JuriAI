import React, { useState, useEffect } from 'react';
import { fetchCases, createCase } from '../services/casesStore';
import { Case } from '../types';

const CasesView: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('Todos');
  const [loading, setLoading] = useState(true);

  // Estado para el modal de creación
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCaseData, setNewCaseData] = useState({ title: '', client: '', area: '' });

  const loadCases = async () => {
    setLoading(true);
    const data = await fetchCases();
    setCases(data);
    setLoading(false);
  };

  useEffect(() => {
    loadCases();
  }, []);

  const filteredCases = cases.filter(c =>
    (filter === 'Todos' || c.status === filter) &&
    (c.title.toLowerCase().includes(searchTerm.toLowerCase()) || c.client.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCreateCase = async () => {
    if (!newCaseData.title || !newCaseData.client) return;

    const newCasePayload = {
      title: newCaseData.title,
      client: newCaseData.client,
      area: newCaseData.area || 'General',
      status: 'Activo' as const,
      deadline: 'Por definir'
    };

    const createdCase = await createCase(newCasePayload);

    if (createdCase) {
      setCases([createdCase, ...cases]);
      setNewCaseData({ title: '', client: '', area: '' });
      setIsModalOpen(false);
    }
  };

  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-y-auto bg-juri-dark relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Expedientes Digitales</h1>
          <p className="text-slate-400">Gestión centralizada de asuntos y documentación.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-colors font-medium shadow-lg hover:shadow-blue-500/25"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Nuevo Expediente
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-juri-card border border-slate-700 rounded-xl p-4 mb-6 flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
        <div className="flex space-x-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
          {['Todos', 'Activo', 'En Pausa', 'Cerrado'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${filter === f ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-64">
          <svg className="w-5 h-5 text-slate-500 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            type="text"
            placeholder="Buscar expediente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500"
          />
        </div>
      </div>

      {/* Cases Table */}
      <div className="bg-juri-card border border-slate-700 rounded-xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider border-b border-slate-700">
                <th className="p-4 font-semibold">ID</th>
                <th className="p-4 font-semibold">Asunto / Título</th>
                <th className="p-4 font-semibold">Cliente</th>
                <th className="p-4 font-semibold">Área Práctica</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4 font-semibold">Próximo Vencimiento</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/30 transition-colors group">
                  <td className="p-4 text-slate-500 font-mono text-xs">{c.id}</td>
                  <td className="p-4">
                    <div className="font-medium text-white">{c.title}</div>
                    <div className="text-xs text-slate-500">Act: {c.lastUpdate}</div>
                  </td>
                  <td className="p-4 text-slate-300">
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white">
                        {c.client.substring(0, 2).toUpperCase()}
                      </div>
                      <span>{c.client}</span>
                    </div>
                  </td>
                  <td className="p-4 text-slate-400 text-sm">{c.area}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${c.status === 'Activo' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        c.status === 'En Pausa' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-slate-700 text-slate-400 border-slate-600'
                      }`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 text-slate-300 text-sm">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>{c.deadline}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <button className="text-slate-500 hover:text-white p-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCases.length === 0 && (
            <div className="p-12 text-center text-slate-500">
              <p>No se encontraron expedientes con los filtros actuales.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Nuevo Expediente */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-juri-card w-full max-w-lg rounded-xl border border-slate-700 shadow-2xl p-6 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Crear Nuevo Expediente</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Título / Asunto</label>
                <input
                  type="text"
                  autoFocus
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Ej. Demanda Laboral vs Empresa X"
                  value={newCaseData.title}
                  onChange={(e) => setNewCaseData({ ...newCaseData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Cliente</label>
                <input
                  type="text"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="Nombre del cliente"
                  value={newCaseData.client}
                  onChange={(e) => setNewCaseData({ ...newCaseData, client: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Área de Práctica</label>
                <select
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  value={newCaseData.area}
                  onChange={(e) => setNewCaseData({ ...newCaseData, area: e.target.value })}
                >
                  <option value="">Seleccionar área...</option>
                  <option value="Corporativo / M&A">Corporativo / M&A</option>
                  <option value="Laboral">Laboral</option>
                  <option value="Propiedad Intelectual">Propiedad Intelectual</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Tecnología">Tecnología</option>
                  <option value="Penal">Penal</option>
                  <option value="Civil">Civil</option>
                </select>
              </div>
            </div>

            <div className="mt-8 flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateCase}
                disabled={!newCaseData.title || !newCaseData.client}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                Crear Expediente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CasesView;