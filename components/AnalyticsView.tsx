import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, AreaChart, Area 
} from 'recharts';

const activityData = [
  { name: 'Lun', docs: 12, consultas: 24 },
  { name: 'Mar', docs: 19, consultas: 18 },
  { name: 'Mie', docs: 15, consultas: 32 },
  { name: 'Jue', docs: 22, consultas: 28 },
  { name: 'Vie', docs: 30, consultas: 15 },
  { name: 'Sab', docs: 5, consultas: 8 },
  { name: 'Dom', docs: 2, consultas: 3 },
];

const efficiencyData = [
  { name: 'Semana 1', horas: 45 },
  { name: 'Semana 2', horas: 38 },
  { name: 'Semana 3', horas: 32 },
  { name: 'Semana 4', horas: 28 }, // Trend going down showing efficiency
];

const AnalyticsView: React.FC = () => {
  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-y-auto bg-juri-dark">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Analítica de Rendimiento</h1>
          <p className="text-slate-400">Métricas de productividad y eficiencia del despacho.</p>
        </div>
        <div className="bg-slate-800 rounded-lg p-1 flex text-sm w-full md:w-auto overflow-x-auto">
          <button className="flex-1 md:flex-none px-4 py-1.5 bg-blue-600 text-white rounded-md shadow whitespace-nowrap">Semanal</button>
          <button className="flex-1 md:flex-none px-4 py-1.5 text-slate-400 hover:text-white whitespace-nowrap">Mensual</button>
          <button className="flex-1 md:flex-none px-4 py-1.5 text-slate-400 hover:text-white whitespace-nowrap">Anual</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Documentos Procesados" value="124" change="+12%" positive />
        <StatCard title="Horas Ahorradas (IA)" value="38.5h" change="+8.2%" positive />
        <StatCard title="Tasa de Cierre de Casos" value="64%" change="-2.1%" positive={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Activity Chart */}
        <div className="bg-juri-card p-4 md:p-6 rounded-xl border border-slate-800 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-6">Actividad de la Semana</h3>
          <div className="h-64 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
                  itemStyle={{ color: '#f1f5f9' }}
                />
                <Bar dataKey="docs" name="Documentos" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="consultas" name="Consultas IA" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Efficiency Chart */}
        <div className="bg-juri-card p-4 md:p-6 rounded-xl border border-slate-800 shadow-lg">
          <h3 className="text-lg font-semibold text-white mb-6">Tiempo Promedio por Caso</h3>
          <div className="h-64 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={efficiencyData}>
                <defs>
                  <linearGradient id="colorHoras" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{fontSize: 12}} />
                <YAxis stroke="#64748b" tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
                />
                <Area type="monotone" dataKey="horas" stroke="#10B981" fillOpacity={1} fill="url(#colorHoras)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-emerald-400 mt-2 flex items-center justify-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
            Mejora de eficiencia del 18% este mes
          </p>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; change: string; positive: boolean }> = ({ title, value, change, positive }) => (
  <div className="bg-juri-card p-6 rounded-xl border border-slate-800">
    <p className="text-sm text-slate-400 mb-2">{title}</p>
    <div className="flex items-end justify-between">
      <h3 className="text-3xl font-bold text-white">{value}</h3>
      <span className={`flex items-center text-sm font-medium ${positive ? 'text-emerald-400' : 'text-red-400'}`}>
        {positive ? (
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
        ) : (
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
        )}
        {change}
      </span>
    </div>
  </div>
);

export default AnalyticsView;