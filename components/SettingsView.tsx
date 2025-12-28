import React, { useState, useEffect, useRef } from 'react';
import { getSettings, saveSettings, COUNTRIES } from '../services/settingsStore';
import { UserSettings, TrustedResource, UserProfile } from '../types';

const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(getSettings());
  const [isSaved, setIsSaved] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  
  // Resource Form State
  const [newResourceName, setNewResourceName] = useState('');
  const [newResourceUrl, setNewResourceUrl] = useState('');
  const [resourceType, setResourceType] = useState<'website' | 'file'>('website');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSave = () => {
    saveSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleJurisdictionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSettings({ ...settings, jurisdiction: e.target.value });
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSettings({ ...settings, customSystemPrompt: e.target.value });
  };

  const handleProfileChange = (field: keyof UserProfile, value: string) => {
    setSettings({
      ...settings,
      profile: {
        ...settings.profile,
        [field]: value
      }
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleProfileChange('avatarUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addResource = () => {
    if (!newResourceName || !newResourceUrl) return;
    const newResource: TrustedResource = {
      id: Date.now().toString(),
      name: newResourceName,
      url: newResourceUrl,
      type: resourceType
    };
    setSettings({
      ...settings,
      trustedResources: [...settings.trustedResources, newResource]
    });
    setNewResourceName('');
    setNewResourceUrl('');
    setResourceType('website');
  };

  const removeResource = (id: string) => {
    setSettings({
      ...settings,
      trustedResources: settings.trustedResources.filter(r => r.id !== id)
    });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewResourceName(file.name);
      setNewResourceUrl(`(Archivo Local) ${file.name}`);
      setResourceType('file');
    }
  };

  const triggerFileBrowser = () => {
    fileInputRef.current?.click();
  };

  const downloadPrompt = () => {
    const element = document.createElement("a");
    const file = new Blob([settings.customSystemPrompt], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "juri_ai_prompt_personalizado.txt";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Mock Library Data based on current Jurisdiction
  const getLibraryDocs = () => {
    const country = settings.jurisdiction === 'Internacional (Neutro)' ? '' : ` de ${settings.jurisdiction}`;
    return [
      { id: 'lib_1', name: `Constitución Política${country}`, category: 'Derecho Constitucional', size: '2.4 MB' },
      { id: 'lib_2', name: `Código Civil${country}`, category: 'Derecho Civil', size: '14.1 MB' },
      { id: 'lib_3', name: `Código Penal${country}`, category: 'Derecho Penal', size: '8.5 MB' },
      { id: 'lib_4', name: `Código de Comercio`, category: 'Derecho Mercantil', size: '5.2 MB' },
      { id: 'lib_5', name: `Ley de Enjuiciamiento Civil`, category: 'Derecho Procesal', size: '6.7 MB' },
      { id: 'lib_6', name: `Estatuto de los Trabajadores`, category: 'Derecho Laboral', size: '3.1 MB' },
      { id: 'lib_7', name: `Ley de Protección de Datos`, category: 'Compliance', size: '1.8 MB' },
    ];
  };

  const importFromLibrary = (doc: { name: string, category: string }) => {
    const newResource: TrustedResource = {
      id: `lib_import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: doc.name,
      url: `juri://library/core/${doc.category.toLowerCase().replace(/\s/g, '_')}/${doc.name.toLowerCase().replace(/\s/g, '_')}.pdf`,
      type: 'file'
    };
    
    // Check if already exists
    if (!settings.trustedResources.some(r => r.name === doc.name)) {
        setSettings({
            ...settings,
            trustedResources: [...settings.trustedResources, newResource]
        });
    }
  };

  return (
    <div className="flex flex-col h-screen pt-20 md:ml-64 p-4 md:p-8 overflow-y-auto bg-juri-dark">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Configuración</h1>
          <p className="text-slate-400">Personaliza el motor de inteligencia artificial y tu entorno.</p>
        </div>
        <button 
          onClick={handleSave}
          className={`w-full md:w-auto px-6 py-2 rounded-lg font-medium transition-all flex items-center justify-center shadow-lg ${
             isSaved ? 'bg-emerald-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'
          }`}
        >
          {isSaved ? (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Guardado
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
              Guardar Cambios
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-10">
        
        {/* Columna Izquierda */}
        <div className="space-y-8">

           {/* Perfil Profesional */}
           <section className="bg-juri-card border border-slate-700 rounded-xl p-4 md:p-6 shadow-lg">
             <div className="flex items-center space-x-3 mb-6">
                <div className="p-2 bg-indigo-900/30 rounded-lg text-indigo-400">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <h2 className="text-xl font-bold text-white">Perfil Profesional</h2>
             </div>
             
             <div className="flex flex-col md:flex-row items-start space-y-4 md:space-y-0 md:space-x-6">
                {/* Avatar */}
                <div className="flex flex-col items-center w-full md:w-auto">
                   <div 
                      className="w-24 h-24 rounded-full bg-slate-800 border-2 border-slate-600 mb-3 overflow-hidden cursor-pointer hover:border-indigo-500 transition-colors flex items-center justify-center relative group"
                      onClick={() => avatarInputRef.current?.click()}
                   >
                      {settings.profile.avatarUrl ? (
                         <img src={settings.profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                         <span className="text-2xl font-bold text-slate-500">{settings.profile.name.charAt(0).toUpperCase()}</span>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                         <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      </div>
                   </div>
                   <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                   <span className="text-xs text-slate-400">Click para editar</span>
                </div>

                {/* Fields */}
                <div className="flex-1 space-y-4 w-full">
                   <div className="grid grid-cols-3 gap-4">
                      <div className="col-span-1">
                         <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Título</label>
                         <select 
                            value={settings.profile.title}
                            onChange={(e) => handleProfileChange('title', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                         >
                            <option value="Dr.">Dr.</option>
                            <option value="Dra.">Dra.</option>
                            <option value="Lic.">Lic.</option>
                            <option value="Abg.">Abg.</option>
                            <option value="Mgtr.">Mgtr.</option>
                         </select>
                      </div>
                      <div className="col-span-2">
                         <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nombre Completo</label>
                         <input 
                            type="text" 
                            value={settings.profile.name}
                            onChange={(e) => handleProfileChange('name', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                         />
                      </div>
                   </div>
                   
                   <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Nombre Estudio / Firma</label>
                      <input 
                         type="text" 
                         value={settings.profile.firmName}
                         onChange={(e) => handleProfileChange('firmName', e.target.value)}
                         className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                         <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">N° Matrícula / Colegiatura</label>
                         <input 
                            type="text" 
                            value={settings.profile.licenseNumber}
                            onChange={(e) => handleProfileChange('licenseNumber', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                         />
                      </div>
                      <div>
                         <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Casillero Judicial / Legal</label>
                         <input 
                            type="text" 
                            value={settings.profile.legalMailbox}
                            onChange={(e) => handleProfileChange('legalMailbox', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                         />
                      </div>
                   </div>
                </div>
             </div>
             <p className="mt-4 text-xs text-slate-500 bg-slate-800 p-2 rounded">
                <span className="font-bold text-indigo-400">Info:</span> Estos datos se utilizarán automáticamente para generar encabezados de escritos y pies de firma en los documentos redactados por JuriAi.
             </p>
           </section>
          
          {/* Jurisdicción */}
          <section className="bg-juri-card border border-slate-700 rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-900/30 rounded-lg text-blue-400">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h2 className="text-xl font-bold text-white">Jurisdicción Legal</h2>
            </div>
            <p className="text-sm text-slate-400 mb-4">
               Selecciona el país principal de ejercicio. Toda la generación de documentos, análisis de jurisprudencia e investigación se adaptará a las leyes y códigos vigentes de esta jurisdicción.
            </p>
            <div className="relative">
              <select 
                value={settings.jurisdiction}
                onChange={handleJurisdictionChange}
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white appearance-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                {COUNTRIES.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
            <div className="mt-4 p-3 bg-slate-800/50 rounded border border-slate-700/50 flex items-start">
               <svg className="w-5 h-5 text-emerald-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
               <p className="text-xs text-slate-400">
                 Jurisdicción activa: <span className="text-emerald-400 font-semibold">{settings.jurisdiction}</span>. Gemini utilizará este contexto para validar citas legales.
               </p>
            </div>
          </section>
        </div>

        {/* Columna Derecha */}
        <div className="space-y-8">
          
          {/* Prompt Personalizado */}
          <section className="bg-juri-card border border-slate-700 rounded-xl p-6 shadow-lg flex flex-col h-auto">
            <div className="flex justify-between items-start mb-4">
               <div className="flex items-center space-x-3">
                 <div className="p-2 bg-purple-900/30 rounded-lg text-purple-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                 </div>
                 <h2 className="text-xl font-bold text-white">Gestor de Prompt Personal</h2>
               </div>
               <button onClick={downloadPrompt} className="text-xs text-blue-400 hover:text-white flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Descargar
               </button>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              Define cómo debe comportarse JuriAi.
            </p>
            <textarea 
              value={settings.customSystemPrompt}
              onChange={handlePromptChange}
              className="w-full h-48 bg-slate-900 border border-slate-600 rounded-lg p-4 text-slate-200 text-sm font-mono leading-relaxed focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none"
              placeholder="Ej. Prioriza la jurisprudencia de la Corte Suprema..."
            />
          </section>

          {/* Base de Conocimiento / Recursos */}
          <section className="bg-juri-card border border-slate-700 rounded-xl p-6 shadow-lg h-full">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-amber-900/30 rounded-lg text-amber-400">
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
              </div>
              <h2 className="text-xl font-bold text-white">Base de Conocimiento</h2>
            </div>
            
            <p className="text-sm text-slate-400 mb-6">
               Añade códigos legales específicos o documentos locales.
            </p>

            {/* Lista de recursos */}
            <div className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-2">
               {settings.trustedResources.length === 0 && (
                  <div className="text-center p-4 border border-dashed border-slate-700 rounded-lg text-slate-500 text-sm">
                     No hay recursos confiables añadidos aún.
                  </div>
               )}
               {settings.trustedResources.map(resource => (
                 <div key={resource.id} className="flex justify-between items-center bg-slate-900 p-3 rounded-lg border border-slate-700">
                    <div className="flex items-center space-x-3 overflow-hidden">
                       <span className={`p-1 rounded flex-shrink-0 ${resource.type === 'file' ? 'text-blue-500 bg-blue-900/20' : 'text-amber-500 bg-amber-900/20'}`}>
                         {resource.type === 'file' ? (
                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                         ) : (
                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                         )}
                       </span>
                       <div className="truncate">
                          <p className="text-sm font-medium text-slate-200">{resource.name}</p>
                       </div>
                    </div>
                    <button onClick={() => removeResource(resource.id)} className="text-slate-500 hover:text-red-400 p-1">
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                 </div>
               ))}
            </div>

            {/* Añadir nuevo recurso */}
            <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
               <h3 className="text-sm font-bold text-white mb-3">Añadir Nuevo Recurso</h3>
               <div className="space-y-3">
                  <input 
                    type="text" 
                    placeholder="Nombre (Ej. Código Civil)" 
                    value={newResourceName}
                    onChange={(e) => setNewResourceName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                  
                  <div className="flex space-x-2">
                    <div className="relative flex-1">
                        <input 
                          type="text" 
                          placeholder={resourceType === 'file' ? "Archivo" : "URL"}
                          value={newResourceUrl}
                          onChange={(e) => setNewResourceUrl(e.target.value)}
                          disabled={resourceType === 'file'}
                          className={`w-full bg-slate-900 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500 ${resourceType === 'file' ? 'opacity-75 cursor-not-allowed' : ''}`}
                        />
                    </div>
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileSelect}
                    />
                    
                    <button 
                      onClick={triggerFileBrowser}
                      className="px-3 bg-slate-700 border border-slate-600 rounded hover:bg-slate-600 hover:text-white text-slate-300 transition-colors"
                    >
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" /></svg>
                    </button>
                  </div>

                  <button 
                    onClick={addResource}
                    disabled={!newResourceName || !newResourceUrl}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium py-2 rounded transition-colors disabled:opacity-50"
                  >
                    + Añadir
                  </button>
               </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-700">
               <div className="flex items-center justify-between text-slate-400">
                 <span className="text-sm">Descargar Códigos</span>
                 <button 
                   onClick={() => setIsLibraryModalOpen(true)}
                   className="text-blue-400 hover:text-white text-xs flex items-center transition-colors"
                 >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    Biblioteca
                 </button>
               </div>
            </div>

          </section>

        </div>
      </div>

      {/* Library Modal */}
      {isLibraryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in p-4">
          <div className="bg-juri-card w-full max-w-2xl rounded-xl border border-slate-700 shadow-2xl flex flex-col max-h-[80vh]">
            {/* Header */}
            <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/50 rounded-t-xl">
              <div>
                <h2 className="text-xl font-bold text-white">Biblioteca Legal Digital</h2>
                <p className="text-sm text-slate-400">Recursos jurídicos para {settings.jurisdiction}</p>
              </div>
              <button 
                onClick={() => setIsLibraryModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
               {getLibraryDocs().map((doc) => {
                 const isAdded = settings.trustedResources.some(r => r.name === doc.name);
                 return (
                   <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-900 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors gap-4">
                      <div className="flex items-center space-x-3">
                         <div className="p-2 bg-slate-800 rounded text-slate-400">
                           <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                         </div>
                         <div>
                            <h3 className="font-semibold text-white">{doc.name}</h3>
                            <div className="flex items-center space-x-2 text-xs text-slate-500">
                               <span>{doc.category}</span>
                               <span>•</span>
                               <span>{doc.size}</span>
                            </div>
                         </div>
                      </div>
                      <button 
                        onClick={() => importFromLibrary(doc)}
                        disabled={isAdded}
                        className={`px-3 py-1.5 rounded text-sm font-medium transition-colors flex items-center justify-center ${
                          isAdded 
                            ? 'bg-emerald-900/30 text-emerald-500 cursor-default' 
                            : 'bg-blue-600 hover:bg-blue-500 text-white'
                        }`}
                      >
                         {isAdded ? (
                           <>
                             <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                             Añadido
                           </>
                         ) : (
                           <>
                             <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                             Importar
                           </>
                         )}
                      </button>
                   </div>
                 );
               })}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-700 bg-slate-800/50 rounded-b-xl flex justify-between items-center text-xs text-slate-400">
               <p>Los códigos se descargan y añaden automáticamente.</p>
               <button onClick={() => setIsLibraryModalOpen(false)} className="hover:text-white">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;