import React, { useState } from 'react';
import { generateLegalDraft } from '../services/geminiService';

const DraftingView: React.FC = () => {
  const [docType, setDocType] = useState('');
  const [parties, setParties] = useState('');
  const [context, setContext] = useState('');
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!docType || !parties) return;
    
    setIsGenerating(true);
    setGeneratedDoc('');
    try {
      const result = await generateLegalDraft(docType, parties, context);
      setGeneratedDoc(result);
    } catch (error) {
      alert("Error al generar el documento. Ver consola.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-y-auto bg-juri-dark">
      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Input Section */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Redacción Asistida</h2>
            <p className="text-slate-400">Genera borradores legales en segundos con Gemini 3 Pro.</p>
          </div>

          <div className="bg-juri-card p-4 md:p-6 rounded-xl border border-slate-800 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Tipo de Documento</label>
              <input 
                type="text" 
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                placeholder="Ej. Contrato de Arrendamiento, NDA..." 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Partes Involucradas</label>
              <textarea 
                value={parties}
                onChange={(e) => setParties(e.target.value)}
                placeholder="Ej. Arrendador: Juan Pérez, Arrendatario: Empresa X S.A." 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white h-24 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Contexto y Cláusulas Especiales</label>
              <textarea 
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Ej. Duración 1 año, cláusula de rescisión con 30 días de aviso..." 
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white h-32 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !docType || !parties}
              className={`w-full py-3 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all ${
                isGenerating 
                  ? 'bg-blue-900/50 text-blue-200 cursor-wait' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-lg'
              }`}
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Redactando...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  <span>Generar Borrador</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Section */}
        <div className="flex flex-col h-full min-h-[500px]">
          <div className="flex justify-between items-center mb-4">
             <h3 className="text-lg font-semibold text-white">Vista Previa</h3>
             {generatedDoc && (
               <button 
                 onClick={() => navigator.clipboard.writeText(generatedDoc)}
                 className="text-sm text-blue-400 hover:text-white transition-colors flex items-center"
               >
                 <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                 Copiar
               </button>
             )}
          </div>
          
          <div className="flex-1 bg-slate-100 rounded-xl p-4 md:p-8 overflow-y-auto text-slate-900 font-serif leading-relaxed shadow-inner">
            {generatedDoc ? (
              <div className="whitespace-pre-wrap text-sm md:text-base">{generatedDoc}</div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                <p>El documento generado aparecerá aquí.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default DraftingView;