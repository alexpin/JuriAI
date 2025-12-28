import React, { useState, useEffect, useRef } from 'react';
import { createLegalChatSession } from '../services/geminiService';
import { GenerateContentResponse, Chat, Part } from "@google/genai";
import { getCases } from '../services/casesStore';
import { Case } from '../types';

interface Message {
  role: 'user' | 'model';
  text: string;
  attachments?: { name: string; type: string; preview?: string }[];
}

const ResearchView: React.FC = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [activeContextId, setActiveContextId] = useState<string>('general');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  // Canvas State
  const [showCanvas, setShowCanvas] = useState(false);
  const [canvasData, setCanvasData] = useState<Record<string, string>>({}); // Store drafts per context
  
  // Store chat history per context ID
  const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>({
    'general': [{ role: 'model', text: 'Bienvenido al módulo de investigación general. ¿En qué tema legal o precedente puedo asistirte hoy?' }]
  });

  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  // Load cases from store
  useEffect(() => {
    setCases(getCases());
  }, []);

  // Initialize or Switch Context
  useEffect(() => {
    const currentContext = cases.find(c => c.id === activeContextId);
    let systemInstruction = '';

    if (currentContext) {
      systemInstruction = `
        CLIENTE: ${currentContext.client}
        CASO: ${currentContext.title}
        ÁREA DE PRÁCTICA: ${currentContext.area}
        
        Actúa como el abogado principal asignado a este caso específico. 
        Toda tu investigación y respuestas deben considerar los intereses de ${currentContext.client} y el contexto de ${currentContext.area}.
      `;
    }

    chatSessionRef.current = createLegalChatSession(systemInstruction);
    
    // If no history exists for this context, initialize it
    if (!chatHistories[activeContextId]) {
      const initialMsg: Message = { 
        role: 'model', 
        text: currentContext 
          ? `Contexto activado: **${currentContext.title}** (${currentContext.client}). \nEstoy listo para asistir con la investigación específica de este caso.` 
          : 'Bienvenido a la investigación general.'
      };
      setChatHistories(prev => ({ ...prev, [activeContextId]: [initialMsg] }));
    }
    setAttachments([]); // Clear attachments on switch

    // Initialize Canvas for this context if empty
    if (!canvasData[activeContextId]) {
        setCanvasData(prev => ({
            ...prev,
            [activeContextId]: currentContext 
                ? `BORRADOR DE ESCRITO\nEXPEDIENTE: ${currentContext.id}\nASUNTO: ${currentContext.title}\n----------------------------------------\n\n`
                : "NOTAS DE INVESTIGACIÓN\n----------------------------------------\n\n"
        }));
    }

  }, [activeContextId, cases]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistories, activeContextId, attachments]); 

  // Helper: Convert File to Base64 Part
  const fileToGenerativePart = async (file: File): Promise<Part> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        resolve({
          inlineData: {
            data: base64Data,
            mimeType: file.type
          }
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Drag & Drop Handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragging(false);
    dragCounter.current = 0;
    const files = Array.from(e.dataTransfer.files);
    if (files && files.length > 0) setAttachments(prev => [...prev, ...files]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Chat Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || !chatSessionRef.current) return;

    const userMsgText = input;
    const userAttachments = [...attachments];
    
    setInput('');
    setAttachments([]);
    
    const attachmentPreviews = userAttachments.map(file => ({
        name: file.name,
        type: file.type,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    }));

    setChatHistories(prev => ({
      ...prev,
      [activeContextId]: [...(prev[activeContextId] || []), { 
          role: 'user', 
          text: userMsgText,
          attachments: attachmentPreviews
      }]
    }));
    
    setIsLoading(true);

    try {
      const parts: (string | Part)[] = [];
      if (userAttachments.length > 0) {
          const fileParts = await Promise.all(userAttachments.map(fileToGenerativePart));
          parts.push(...fileParts);
      }
      if (userMsgText) parts.push({ text: userMsgText });

      const result = await chatSessionRef.current.sendMessageStream({ message: parts });
      
      let fullResponse = "";
      setChatHistories(prev => ({
        ...prev,
        [activeContextId]: [...prev[activeContextId], { role: 'model', text: "" }]
      }));

      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          fullResponse += c.text;
          setChatHistories(prev => {
            const currentHistory = [...prev[activeContextId]];
            currentHistory[currentHistory.length - 1] = { role: 'model', text: fullResponse };
            return { ...prev, [activeContextId]: currentHistory };
          });
        }
      }
    } catch (error) {
      console.error("Error in chat:", error);
      setChatHistories(prev => ({
        ...prev,
        [activeContextId]: [...prev[activeContextId], { role: 'model', text: "Lo siento, hubo un error técnico. Por favor intenta nuevamente." }]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Feature: Copy Full Chat
  const handleCopyChat = () => {
    const history = chatHistories[activeContextId] || [];
    const formattedText = history.map(m => `[${m.role.toUpperCase()}]: ${m.text}`).join('\n\n');
    navigator.clipboard.writeText(formattedText);
    alert("Historial del chat copiado al portapapeles.");
  };

  // Feature: Download Canvas
  const handleDownloadCanvas = () => {
    const element = document.createElement("a");
    const file = new Blob([canvasData[activeContextId]], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Borrador_${activeContextId}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const activeMessages = chatHistories[activeContextId] || [];
  const activeCaseInfo = cases.find(c => c.id === activeContextId);

  return (
    <div 
        className="flex h-[calc(100vh-5rem)] pt-16 md:pt-20 md:ml-64 bg-juri-dark overflow-hidden relative"
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
    >
      
      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 z-50 bg-blue-600/20 backdrop-blur-sm border-4 border-dashed border-blue-500 flex items-center justify-center animate-fade-in pointer-events-none">
           <div className="bg-slate-900 p-8 rounded-2xl shadow-2xl flex flex-col items-center">
              <svg className="w-16 h-16 text-blue-400 mb-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <h3 className="text-2xl font-bold text-white">Suelte los archivos aquí</h3>
              <p className="text-slate-400">Analizar PDF, Imágenes, Audio o Video</p>
           </div>
        </div>
      )}

      {/* Sidebar: Context/Gems List (Hidden on Mobile) */}
      <div className="hidden md:flex w-80 bg-slate-900 border-r border-slate-800 flex-col z-10 flex-shrink-0">
        <div className="p-4 border-b border-slate-800">
           <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Contextos Activos</h2>
           <p className="text-xs text-slate-500">Selecciona un expediente.</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {/* General Context */}
          <button
            onClick={() => setActiveContextId('general')}
            className={`w-full text-left p-3 rounded-lg transition-all border ${
              activeContextId === 'general' 
                ? 'bg-blue-600/20 border-blue-500/50' 
                : 'bg-transparent border-transparent hover:bg-slate-800'
            }`}
          >
             <div className="flex items-center space-x-3">
               <div className={`p-2 rounded-lg ${activeContextId === 'general' ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
               </div>
               <div>
                 <p className={`text-sm font-medium ${activeContextId === 'general' ? 'text-white' : 'text-slate-300'}`}>Investigación General</p>
               </div>
             </div>
          </button>

          <div className="my-2 border-t border-slate-800 mx-2"></div>
          <p className="px-3 py-2 text-xs font-semibold text-slate-600 uppercase">Expedientes / Clientes</p>

          {/* Case List */}
          {cases.map(ctx => (
            <button
              key={ctx.id}
              onClick={() => setActiveContextId(ctx.id)}
              className={`w-full text-left p-3 rounded-lg transition-all border group relative ${
                activeContextId === ctx.id 
                  ? 'bg-indigo-600/20 border-indigo-500/50' 
                  : 'bg-transparent border-transparent hover:bg-slate-800'
              }`}
            >
               <div className="flex items-center space-x-3">
                 <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    activeContextId === ctx.id 
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' 
                      : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700'
                 }`}>
                   {ctx.client.substring(0, 2).toUpperCase()}
                 </div>
                 <div className="overflow-hidden">
                   <p className={`text-sm font-medium truncate ${activeContextId === ctx.id ? 'text-white' : 'text-slate-300'}`}>{ctx.client}</p>
                   <p className="text-xs text-slate-500 truncate">{ctx.title}</p>
                 </div>
               </div>
               {activeContextId === ctx.id && (
                  <div className="absolute right-2 top-3 w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               )}
            </button>
          ))}
        </div>
      </div>

      {/* Center: Main Chat Area */}
      <div className={`flex-1 flex flex-col relative bg-slate-900/50 transition-all duration-300 ${showCanvas ? 'mr-0' : ''}`}>
        
        {/* Chat Header */}
        <div className="h-14 border-b border-slate-800 flex items-center justify-between px-4 md:px-6 bg-juri-dark/90 backdrop-blur z-10">
           {/* Mobile Context Switcher (Compact) */}
           <div className="flex items-center space-x-2 overflow-hidden mr-2">
              <div className="md:hidden">
                 <select 
                    value={activeContextId} 
                    onChange={(e) => setActiveContextId(e.target.value)}
                    className="bg-slate-800 border-none text-xs text-white rounded max-w-[120px] truncate py-1"
                 >
                    <option value="general">General</option>
                    {cases.map(c => <option key={c.id} value={c.id}>{c.client}</option>)}
                 </select>
              </div>

              {activeCaseInfo ? (
                 <div className="hidden md:flex items-center space-x-2">
                   <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
                   <span className="text-sm font-bold text-white">{activeCaseInfo.client}</span>
                   <span className="text-slate-600">/</span>
                   <span className="text-sm text-slate-300 truncate max-w-[150px]">{activeCaseInfo.title}</span>
                 </div>
              ) : (
                 <div className="hidden md:flex items-center space-x-2">
                   <span className="flex h-2 w-2 rounded-full bg-blue-500"></span>
                   <span className="text-sm font-bold text-white">Investigación General</span>
                 </div>
              )}
           </div>
           
           <div className="flex items-center space-x-2 md:space-x-3 flex-shrink-0">
             {/* Copy Button */}
             <button 
                onClick={handleCopyChat}
                className="hidden md:flex text-xs text-slate-400 hover:text-white transition-colors items-center bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700"
                title="Copiar toda la conversación"
             >
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                Copiar
             </button>

             {/* Canvas Toggle */}
             <button 
               onClick={() => setShowCanvas(!showCanvas)}
               className={`text-xs transition-colors flex items-center px-3 py-1.5 rounded-lg border ${
                 showCanvas 
                   ? 'bg-indigo-600 text-white border-indigo-500' 
                   : 'bg-slate-800 text-slate-400 hover:text-white border-slate-700'
               }`}
             >
                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                {showCanvas ? 'Cerrar' : 'Canvas'}
             </button>

             <div className="h-4 w-px bg-slate-700 mx-1 md:mx-2"></div>

             <button 
               onClick={() => setChatHistories(prev => ({ ...prev, [activeContextId]: [] }))}
               className="text-slate-500 hover:text-red-400 transition-colors p-1"
               title="Limpiar Chat"
             >
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
             </button>
           </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {activeMessages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[95%] md:max-w-[85%] rounded-2xl p-4 md:p-5 shadow-lg ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
                }`}>
                  {msg.role === 'model' && (
                    <div className="flex items-center space-x-2 mb-3 text-xs font-bold uppercase tracking-wider">
                      {activeCaseInfo ? (
                         <span className="text-indigo-400 flex items-center">
                           <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                           JuriAi Context: {activeCaseInfo.client}
                         </span>
                      ) : (
                         <span className="text-blue-400 flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                            JuriAi General
                         </span>
                      )}
                    </div>
                  )}
                  
                  {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {msg.attachments.map((att, i) => (
                            <div key={i} className={`flex items-center space-x-2 px-3 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-700/50' : 'bg-slate-700/50'}`}>
                                <span className="text-xs truncate max-w-[150px]">{att.name}</span>
                            </div>
                        ))}
                      </div>
                  )}

                  <div className="prose prose-invert prose-sm whitespace-pre-wrap leading-relaxed max-w-none">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 rounded-bl-none flex items-center space-x-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce delay-300"></div>
                  <span className="text-xs text-slate-500 ml-2 animate-pulse">Analizando...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 border-t border-slate-800 bg-juri-dark/95 backdrop-blur z-20">
          <div className="max-w-4xl mx-auto">
            {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                    {attachments.map((file, idx) => (
                        <div key={idx} className="relative group bg-slate-800 border border-slate-700 rounded-lg p-2 flex items-center space-x-3 pr-8">
                            <div className="w-8 h-8 bg-slate-700 rounded flex items-center justify-center text-slate-400 overflow-hidden">
                                {file.type.startsWith('image/') ? (
                                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                )}
                            </div>
                            <div className="text-xs">
                                <p className="text-white truncate max-w-[120px] font-medium">{file.name}</p>
                            </div>
                            <button onClick={() => removeAttachment(idx)} className="absolute right-1 top-1 text-slate-500 hover:text-red-400 p-1 rounded-full hover:bg-slate-700">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <form onSubmit={handleSubmit} className="relative flex items-end gap-2 md:gap-3">
              <div className="relative">
                  <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" multiple accept="image/*,application/pdf,text/plain,audio/*,video/*" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3 md:p-4 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700 transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  </button>
              </div>
              <div className="relative flex-1">
                  <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder={activeCaseInfo ? `Consulta...` : "Escribe o arrastra archivos..."} className="w-full bg-slate-900 text-white rounded-xl pl-4 md:pl-6 pr-12 md:pr-14 py-3 md:py-4 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-lg placeholder-slate-500 transition-all text-sm md:text-base" disabled={isLoading} />
                  <button type="submit" disabled={(!input.trim() && attachments.length === 0) || isLoading} className="absolute right-2 top-1.5 md:top-2 p-2 text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-50">
                    <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                  </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Right: Canvas Panel (Full screen overlay on mobile) */}
      {showCanvas && (
         <div className="fixed inset-0 z-50 md:static md:w-[500px] border-l border-slate-800 bg-juri-dark flex flex-col shadow-2xl animate-fade-in-right">
            {/* Canvas Header */}
            <div className="h-14 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-900">
               <div className="flex items-center space-x-2">
                  <button onClick={() => setShowCanvas(false)} className="md:hidden mr-2 text-slate-400">
                     <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  <span className="font-bold text-white">Canvas Redactor</span>
               </div>
               <button onClick={handleDownloadCanvas} className="text-slate-400 hover:text-white" title="Descargar Escrito">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
               </button>
            </div>
            
            {/* Canvas Info */}
            <div className="px-4 py-2 bg-indigo-900/10 border-b border-indigo-900/30 text-xs text-indigo-300">
               Expediente: <span className="font-bold">{activeCaseInfo ? activeCaseInfo.client : 'General'}</span>.
            </div>

            {/* Canvas Editor */}
            <div className="flex-1 bg-slate-900 relative">
               <textarea
                 value={canvasData[activeContextId] || ''}
                 onChange={(e) => setCanvasData(prev => ({ ...prev, [activeContextId]: e.target.value }))}
                 className="w-full h-full bg-slate-900 text-slate-300 p-6 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                 placeholder="Escribe aquí tus demandas, notas o borradores..."
               />
            </div>
         </div>
      )}

    </div>
  );
};

export default ResearchView;