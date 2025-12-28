import React, { useState } from 'react';
import { generateTrendAnalysis } from '../services/geminiService';

const IntelligenceView: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [jurisdiction, setJurisdiction] = useState('');
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateReport = async () => {
    if (!topic || !jurisdiction) return;
    setIsGenerating(true);
    setReport('');
    try {
      const result = await generateTrendAnalysis(topic, jurisdiction);
      setReport(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-y-auto bg-juri-dark">
      <div className="flex items-center space-x-4 mb-8">
        <div className="bg-purple-600/20 p-3 rounded-lg border border-purple-500/50 flex-shrink-0">
          <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-1">Núcleo de Inteligencia Artificial</h1>
          <p className="text-slate-400 text-sm md:text-base">Radar legislativo y análisis predictivo potenciado por Gemini.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Controls & Monitor */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
          
          {/* Status Panel */}
          <div className="bg-juri-card border border-slate-700 rounded-xl p-6">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Estado del Sistema</h3>
            <div className="space-y-4">
               <div className="flex justify-between items-center">
                 <span className="text-slate-300">Fuentes Monitorizadas</span>
                 <span className="text-white font-mono font-bold">142</span>
               </div>
               <div className="w-full bg-slate-800 rounded-full h-1.5">
                 <div className="bg-purple-500 h-1.5 rounded-full animate-pulse" style={{width: '100%'}}></div>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-slate-300">Latencia de Inferencia</span>
                 <span className="text-emerald-400 font-mono text-sm">45ms</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-slate-300">Base de Conocimiento</span>
                 <span className="text-blue-400 font-mono text-sm">Actualizada (Hace 2m)</span>
               </div>
            </div>
          </div>

          {/* Report Generator Input */}
          <div className="bg-juri-card border border-slate-700 rounded-xl p-6 shadow-xl">
             <h3 className="text-lg font-bold text-white mb-4">Generar Radar Legal</h3>
             <div className="space-y-4">
               <div>
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Tema o Sector</label>
                 <input 
                   type="text" 
                   value={topic}
                   onChange={(e) => setTopic(e.target.value)}
                   placeholder="ej. Inteligencia Artificial..."
                   className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                 />
               </div>
               <div>
                 <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Jurisdicción</label>
                 <input 
                   type="text" 
                   value={jurisdiction}
                   onChange={(e) => setJurisdiction(e.target.value)}
                   placeholder="ej. Unión Europea, California..."
                   className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                 />
               </div>
               <button 
                 onClick={handleGenerateReport}
                 disabled={isGenerating || !topic || !jurisdiction}
                 className={`w-full py-3 rounded-lg font-bold text-white transition-all flex items-center justify-center space-x-2 shadow-lg ${
                    isGenerating ? 'bg-purple-900/50 cursor-wait' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500'
                 }`}
               >
                 {isGenerating ? (
                    <>
                      <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Analizando...</span>
                    </>
                 ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                      <span>Escanear Horizonte</span>
                    </>
                 )}
               </button>
             </div>
          </div>

        </div>

        {/* Right Column: Output */}
        <div className="col-span-1 lg:col-span-8">
           <div className="bg-slate-900 rounded-xl border border-slate-700 min-h-[500px] p-6 md:p-8 relative overflow-hidden">
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl"></div>
              
              {report ? (
                 <div className="relative z-10 prose prose-invert prose-lg max-w-none">
                    <div className="flex items-center space-x-3 mb-6 border-b border-slate-800 pb-4">
                       <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                       <h2 className="text-xl font-bold text-white m-0">Informe de Inteligencia Generado</h2>
                       <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">Modelo: Gemini 3 Pro</span>
                    </div>
                    <div className="whitespace-pre-wrap text-slate-300 font-light leading-relaxed text-sm md:text-base">
                       {report}
                    </div>
                 </div>
              ) : (
                 <div className="h-full flex flex-col items-center justify-center text-slate-500 relative z-10 p-4 text-center">
                    <div className="w-24 h-24 border-4 border-slate-800 border-t-purple-900 rounded-full animate-spin mb-6 opacity-50"></div>
                    <p className="text-lg font-medium">Esperando parámetros de búsqueda...</p>
                    <p className="text-sm max-w-md text-center mt-2 opacity-60">El núcleo generará predicciones legislativas y análisis de impacto basados en millones de puntos de datos jurídicos.</p>
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceView;