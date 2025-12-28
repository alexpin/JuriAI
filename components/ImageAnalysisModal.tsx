import React, { useState, useRef, useEffect } from 'react';
import { analyzeLegalDocumentImage } from '../services/geminiService';
import { AnalysisStatus } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const ImageAnalysisModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedFile(null);
      setPreviewUrl(null);
      setStatus(AnalysisStatus.IDLE);
      setResult('');
    }
  }, [isOpen]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Por favor suba un archivo de imagen válido.');
        return;
      }
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setStatus(AnalysisStatus.IDLE);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setStatus(AnalysisStatus.ANALYZING);
    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        
        try {
          const analysisText = await analyzeLegalDocumentImage(base64Data, selectedFile.type);
          setResult(analysisText);
          setStatus(AnalysisStatus.COMPLETED);
        } catch (err) {
            console.error(err);
          setStatus(AnalysisStatus.ERROR);
        }
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      setStatus(AnalysisStatus.ERROR);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-juri-card w-full max-w-4xl max-h-[90vh] rounded-xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
          <div>
            <h2 className="text-xl font-bold text-white">Análisis Visual de Documentos (IA)</h2>
            <p className="text-sm text-slate-400 mt-1">Impulsado por Gemini 3 Pro Vision</p>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Upload & Preview */}
          <div className="space-y-4">
             <div 
                className={`border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center cursor-pointer transition-all ${previewUrl ? 'border-blue-500 bg-slate-800' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'}`}
                onClick={() => fileInputRef.current?.click()}
             >
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-contain rounded-lg" />
                ) : (
                  <div className="text-center p-6">
                    <svg className="w-12 h-12 text-slate-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-slate-300 font-medium">Haga clic para subir una imagen</p>
                    <p className="text-slate-500 text-sm mt-1">JPG, PNG soporta escaneos de alta resolución</p>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept="image/*" 
                  className="hidden" 
                />
             </div>
             
             <button
               onClick={handleAnalyze}
               disabled={!selectedFile || status === AnalysisStatus.ANALYZING}
               className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 ${
                 !selectedFile 
                   ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                   : status === AnalysisStatus.ANALYZING
                     ? 'bg-blue-600/50 text-white cursor-wait'
                     : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
               }`}
             >
                {status === AnalysisStatus.ANALYZING ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Analizando Documento...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                    <span>Iniciar Análisis</span>
                  </>
                )}
             </button>
          </div>

          {/* Right: Results */}
          <div className="bg-slate-900 rounded-xl border border-slate-700 p-6 overflow-y-auto max-h-[600px]">
            {status === AnalysisStatus.IDLE && !result && (
              <div className="h-full flex flex-col items-center justify-center text-slate-500">
                <p>El resultado del análisis aparecerá aquí.</p>
              </div>
            )}
            
            {status === AnalysisStatus.ANALYZING && (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                <div className="h-32 bg-slate-700 rounded w-full"></div>
                <div className="h-4 bg-slate-700 rounded w-5/6"></div>
              </div>
            )}

            {status === AnalysisStatus.ERROR && (
               <div className="flex items-center space-x-2 text-red-400 bg-red-400/10 p-4 rounded-lg">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                 <span>Hubo un error al procesar el documento. Por favor verifique su conexión o intente con otra imagen.</span>
               </div>
            )}

            {result && status === AnalysisStatus.COMPLETED && (
              <div className="prose prose-invert prose-sm max-w-none">
                <h3 className="text-blue-400 font-bold text-lg mb-4 flex items-center">
                   <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                   Análisis Completo
                </h3>
                <div className="whitespace-pre-wrap font-light leading-relaxed text-slate-200">
                  {result}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageAnalysisModal;
