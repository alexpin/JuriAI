import React from 'react';

const KanbanColumn: React.FC<{ title: string; count: number; color: string; items: any[] }> = ({ title, count, color, items }) => (
  <div className="w-80 flex flex-col h-full bg-slate-900/50 rounded-xl border border-slate-800/50 flex-shrink-0 snap-center">
    <div className={`p-4 bg-slate-800 rounded-t-xl ${color} flex justify-between items-center`}>
       <h3 className="font-bold text-slate-200">{title}</h3>
       <span className="bg-slate-700 text-slate-400 px-2 py-0.5 rounded text-xs font-mono">{count}</span>
    </div>
    <div className="p-3 space-y-3 flex-1 overflow-y-auto custom-scrollbar">
       {items.map((item, idx) => (
          <div key={idx} className="bg-juri-card p-4 rounded-lg border border-slate-700 shadow-sm hover:border-slate-500 cursor-pointer transition-all group relative">
             {item.priority && (
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
             )}
             <div className="text-xs text-slate-500 mb-1">{item.client}</div>
             <h4 className="font-medium text-slate-200 mb-3 leading-snug">{item.title}</h4>
             <div className="flex justify-between items-center">
                <span className={`text-[10px] px-2 py-1 rounded border ${item.priority ? 'bg-red-900/20 text-red-400 border-red-900/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                   {item.tag}
                </span>
                <span className="text-xs text-slate-500 flex items-center">
                   <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                   {item.date}
                </span>
             </div>
          </div>
       ))}
       <button className="w-full py-2 border-2 border-dashed border-slate-700 rounded-lg text-slate-500 text-sm hover:border-slate-500 hover:text-slate-300 transition-colors">
          + Añadir Tarea
       </button>
    </div>
  </div>
);

const LitigationView: React.FC = () => {
  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-x-auto bg-juri-dark">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Tablero de Litigios</h1>
          <p className="text-slate-400">Seguimiento visual del flujo procesal.</p>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
           <div className="flex -space-x-2 overflow-hidden">
               <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://picsum.photos/101/101" alt=""/>
               <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://picsum.photos/102/102" alt=""/>
               <img className="inline-block h-8 w-8 rounded-full ring-2 ring-slate-900" src="https://picsum.photos/103/103" alt=""/>
           </div>
           <button className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-2 rounded-lg border border-slate-700 text-sm font-medium flex-1 md:flex-none">
             Filtrar
           </button>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto pb-4 snap-x snap-mandatory">
        <div className="flex space-x-6 min-w-max h-full px-1">
           <KanbanColumn 
             title="Pre-Litigio" 
             count={3} 
             color="border-t-4 border-slate-500"
             items={[
               { title: 'Evaluación Caso Johnson', client: 'Mike Johnson', date: '2d', tag: 'Investigación' },
               { title: 'Carta Demanda TechGlobal', client: 'StartUp One', date: '5d', tag: 'Borrador' },
               { title: 'Revisión Conflicto Interés', client: 'MegaCorp', date: '1d', tag: 'Compliance' },
             ]}
           />
           <KanbanColumn 
             title="Etapa Inicial" 
             count={2} 
             color="border-t-4 border-blue-500"
             items={[
               { title: 'Contestación Demanda Ruiz', client: 'Familia Ruiz', date: 'Vence Hoy', tag: 'Urgente', priority: true },
               { title: 'Presentación Moción Desestimación', client: 'BigBank SA', date: '10 Nov', tag: 'Civil' },
             ]}
           />
           <KanbanColumn 
             title="Discovery / Pruebas" 
             count={4} 
             color="border-t-4 border-purple-500"
             items={[
               { title: 'Interrogatorios Smith', client: 'John Smith', date: '15 Nov', tag: 'Laboral' },
               { title: 'Revisión Documental Masiva', client: 'TechCorp', date: '30 Nov', tag: 'IA Assist' },
               { title: 'Deposición Testigo Clave', client: 'Aseguradora X', date: '12 Nov', tag: 'Presencial' },
               { title: 'Peritaje Contable', client: 'Retail Group', date: '01 Dic', tag: 'Externo' },
             ]}
           />
           <KanbanColumn 
             title="Juicio / Audiencias" 
             count={1} 
             color="border-t-4 border-amber-500"
             items={[
               { title: 'Audiencia Preliminar Doe', client: 'Jane Doe', date: 'Mañana 10:00', tag: 'Penal', priority: true },
             ]}
           />
           <KanbanColumn 
             title="Sentencia / Cierre" 
             count={2} 
             color="border-t-4 border-emerald-500"
             items={[
               { title: 'Ejecución Sentencia N° 442', client: 'Banco Local', date: 'Completado', tag: 'Cobranza' },
               { title: 'Acuerdo Confidencialidad Final', client: 'Pharma Inc', date: 'Firma Pendiente', tag: 'M&A' },
             ]}
           />
        </div>
      </div>
    </div>
  );
};

export default LitigationView;