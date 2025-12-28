import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { DocumentItem, ViewState } from '../types';
import ImageAnalysisModal from './ImageAnalysisModal';

const data = [
  { name: 'Éxito', value: 72 },
  { name: 'Riesgo', value: 28 },
];

const COLORS = ['#3B82F6', '#1e293b'];

const recentDocuments: DocumentItem[] = [
  { id: '1', name: 'NDA_TechCorp_v4.pdf', client: 'TechCorp Inc.', type: 'Contrato', status: 'Revisando', date: 'Hace 2h' },
  { id: '2', name: 'Smith v. Jones Defensa', client: 'John Smith', type: 'Litigio', status: 'Listo', date: 'Ayer' },
  { id: '3', name: 'Análisis Registro Patente', client: 'BioHealth Ltd', type: 'Investigación PI', status: 'Procesando', date: 'Ayer' },
  { id: '4', name: 'Acuerdo Fusión_Final', client: 'OmniGroup', type: 'M&A', status: 'Firmado', date: '21 Oct' },
];

interface DashboardProps {
  onNavigate: (view: ViewState) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);

  return (
    <main className="pt-20 pb-8 px-4 md:px-8 md:ml-64 min-h-screen transition-all duration-300">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Buenos Días, Consejera</h1>
          <p className="text-slate-400 max-w-2xl text-sm md:text-base">
            Tu núcleo de inteligencia ha analizado <strong className="text-white">14 nuevos precedentes</strong> durante la noche que coinciden con tus casos activos de Propiedad Intelectual.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
            <span className="text-xs text-slate-400">Estado del Sistema:</span>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-bold text-emerald-500">ONLINE</span>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <QuickActionCard 
          icon="plus" 
          title="Nueva Investigación" 
          subtitle="Consultar a JuriAi" 
          color="blue"
          onClick={() => onNavigate('research')} 
        />
        <QuickActionCard 
          icon="file" 
          title="Redactar Documento" 
          subtitle="Usar Auto-Plantillas" 
          color="slate"
          onClick={() => onNavigate('drafting')} 
        />
        {/* New Feature Integration */}
        <QuickActionCard 
          icon="scan" 
          title="Analizar Imagen (IA)" 
          subtitle="Escaneo Inteligente Gemini" 
          color="amber"
          active
          onClick={() => setIsAnalysisModalOpen(true)}
        />
        <QuickActionCard 
          icon="check" 
          title="Revisar Citaciones" 
          subtitle="Verificar validez" 
          color="slate"
          onClick={() => onNavigate('research')} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Column: Recent Docs & Insights */}
        <div className="col-span-1 lg:col-span-8 space-y-8">
          
          {/* Recent Documents */}
          <div className="bg-juri-card rounded-xl border border-slate-800 p-4 md:p-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-2">
                 <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                 </svg>
                 <h3 className="text-lg font-semibold text-white">Documentos Recientes</h3>
              </div>
              <button className="text-sm text-blue-400 hover:text-blue-300 font-medium">Ver Todos</button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-800">
                    <th className="pb-3 pl-2">Nombre Documento</th>
                    <th className="pb-3">Cliente / Caso</th>
                    <th className="pb-3">Tipo</th>
                    <th className="pb-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {recentDocuments.map((doc) => (
                    <tr key={doc.id} className="group hover:bg-slate-800/50 transition-colors">
                      <td className="py-4 pl-2">
                        <div className="flex items-center space-x-3">
                          <span className={`p-2 rounded-lg ${doc.id === '1' ? 'bg-blue-900/30 text-blue-400' : doc.id === '2' ? 'bg-indigo-900/30 text-indigo-400' : 'bg-slate-800 text-slate-400'}`}>
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          </span>
                          <span className="font-medium text-slate-200 group-hover:text-white">{doc.name}</span>
                        </div>
                      </td>
                      <td className="py-4 text-sm text-slate-400">{doc.client}</td>
                      <td className="py-4 text-sm text-slate-400">{doc.type}</td>
                      <td className="py-4">
                        <StatusBadge status={doc.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Insights Stream */}
          <div className="bg-juri-card rounded-xl border border-slate-800 p-4 md:p-6 shadow-lg">
             <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2 text-purple-400">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                   <h3 className="text-lg font-semibold text-white">Stream de Insights IA</h3>
                </div>
                <button className="text-slate-500 hover:text-white"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg></button>
             </div>
             
             <div className="bg-slate-900/50 rounded-lg p-4 border-l-4 border-red-500">
                <div className="flex justify-between items-start mb-1">
                   <h4 className="font-semibold text-slate-200 text-sm md:text-base">Alerta de Riesgo: NDA TechCorp Cláusula 4.2</h4>
                   <span className="text-xs text-slate-500 whitespace-nowrap ml-2">hace 10m</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                   La duración de no competencia (5 años) excede los límites estándar de cumplimiento de California (típicamente máx. 2 años). Se recomienda revisión inmediata.
                </p>
             </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
           
           {/* Core Active Card */}
           <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700 p-1 relative overflow-hidden group shadow-lg">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all"></div>
              <div className="p-6 relative z-10">
                 <div className="flex items-center space-x-2 mb-4">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                    </span>
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Core Active</span>
                 </div>
                 <h2 className="text-2xl font-bold text-white mb-1">Ley Civil California</h2>
                 <p className="text-sm text-slate-400 mb-6">Enfoque: Propiedad Intelectual</p>
                 
                 <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '98%' }}></div>
                 </div>
                 <div className="flex justify-end">
                    <span className="text-xs text-slate-400">Confianza: 98%</span>
                 </div>
              </div>
           </div>

           {/* Win Probability Chart */}
           <div className="bg-juri-card rounded-xl border border-slate-800 p-6 shadow-lg">
              <div className="flex justify-between items-start mb-6">
                 <h3 className="text-base font-semibold text-white">Pronóstico Probabilidad</h3>
                 <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>

              <div className="h-48 relative flex justify-center items-center">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                       <Pie
                          data={data}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          startAngle={90}
                          endAngle={-270}
                          dataKey="value"
                          stroke="none"
                       >
                          {data.map((entry, index) => (
                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                       </Pie>
                    </PieChart>
                 </ResponsiveContainer>
                 <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-4xl font-bold text-white">72%</span>
                    <span className="text-xs text-slate-500 uppercase">Agregada</span>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                 <div className="bg-slate-900 rounded-lg p-3 text-center border border-slate-800">
                    <p className="text-xs text-slate-500 mb-1">Caso Fuerte</p>
                    <p className="text-sm font-bold text-white leading-tight">TechCorp<br/>(88%)</p>
                 </div>
                 <div className="bg-slate-900 rounded-lg p-3 text-center border border-slate-800">
                    <p className="text-xs text-slate-500 mb-1">En Riesgo</p>
                    <p className="text-sm font-bold text-white leading-tight">Doe v. Roe<br/>(42%)</p>
                 </div>
              </div>
           </div>

        </div>
      </div>

      <ImageAnalysisModal isOpen={isAnalysisModalOpen} onClose={() => setIsAnalysisModalOpen(false)} />
    </main>
  );
};

const QuickActionCard: React.FC<{ icon: string; title: string; subtitle: string; color: string; active?: boolean; onClick: () => void }> = ({ icon, title, subtitle, color, active, onClick }) => {
   const isAmber = color === 'amber';
   const isBlue = color === 'blue';
   
   return (
      <button 
         onClick={onClick}
         className={`text-left p-6 rounded-xl border transition-all duration-200 group relative overflow-hidden w-full
            ${isBlue ? 'bg-blue-600 border-blue-500' : isAmber ? 'bg-amber-600/10 border-amber-500/50 hover:bg-amber-600/20' : 'bg-slate-800 border-slate-700 hover:bg-slate-700'}
         `}
      >
         <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 
            ${isBlue ? 'bg-white/20' : isAmber ? 'bg-amber-500 text-white' : 'bg-slate-700 text-blue-400 group-hover:bg-slate-600'}`}>
            {icon === 'plus' && <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>}
            {icon === 'file' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            {icon === 'scan' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
            {icon === 'check' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
         </div>
         <h3 className={`font-bold mb-1 ${isBlue ? 'text-white' : 'text-slate-200'}`}>{title}</h3>
         <p className={`text-xs ${isBlue ? 'text-blue-100' : 'text-slate-500'}`}>{subtitle}</p>
         
         {active && (
            <span className="absolute top-3 right-3 flex h-2 w-2">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
               <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
         )}
      </button>
   );
};

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let classes = "";
  switch (status) {
    case 'Revisando': classes = "bg-amber-900/30 text-amber-500 border border-amber-900/50"; break;
    case 'Listo': classes = "bg-emerald-900/30 text-emerald-500 border border-emerald-900/50"; break;
    case 'Procesando': classes = "bg-blue-900/30 text-blue-500 border border-blue-900/50"; break;
    case 'Firmado': classes = "bg-green-900/30 text-green-500 border border-green-900/50"; break;
    default: classes = "bg-slate-800 text-slate-400";
  }

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${classes}`}>
      {status}
    </span>
  );
};

export default Dashboard;