import React, { useEffect, useState } from 'react';
import { getSettings } from '../services/settingsStore';
import { UserProfile } from '../types';

interface HeaderProps {
  onToggleMenu?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onToggleMenu }) => {
  const [profile, setProfile] = useState<UserProfile>(getSettings().profile);

  useEffect(() => {
    // Function to update local state from store
    const updateProfile = () => {
      const settings = getSettings();
      setProfile(settings.profile);
    };

    // Listen for custom event 'settings-updated' dispatched from settingsStore
    window.addEventListener('settings-updated', updateProfile);
    
    // Initial load
    updateProfile();

    return () => {
      window.removeEventListener('settings-updated', updateProfile);
    };
  }, []);

  return (
    <header className="h-16 bg-juri-dark border-b border-slate-800 flex items-center justify-between px-4 md:px-8 fixed top-0 left-0 md:left-64 right-0 z-20 transition-all duration-300">
      <div className="flex items-center space-x-3">
        {/* Mobile Hamburger Button */}
        <button 
          onClick={onToggleMenu}
          className="md:hidden text-slate-400 hover:text-white p-2"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        
        <div className="text-lg font-semibold text-white hidden sm:block">
          Panel de Control
        </div>
      </div>
      
      <div className="flex-1 max-w-xl mx-4 md:mx-8">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
             <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
             </svg>
          </span>
          <input 
            type="text" 
            className="w-full bg-slate-800 text-sm text-white rounded-lg pl-10 pr-4 py-2 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500" 
            placeholder="Buscar..." 
          />
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4">
        <button className="relative p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors">
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-juri-dark"></span>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        </button>
        
        <div className="flex items-center space-x-3 pl-2 md:pl-4 md:border-l border-slate-700">
            <div className="text-right hidden lg:block">
                <p className="text-sm font-medium text-white">{profile.title} {profile.name}</p>
                <p className="text-xs text-slate-500 truncate max-w-[150px]">{profile.firmName || 'Abogado Independiente'}</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-slate-700 overflow-hidden bg-slate-800 flex items-center justify-center flex-shrink-0">
              {profile.avatarUrl ? (
                <img 
                    src={profile.avatarUrl} 
                    alt="Profile" 
                    className="w-full h-full object-cover" 
                />
              ) : (
                <span className="text-sm font-bold text-slate-400">
                    {profile.name.substring(0, 2).toUpperCase()}
                </span>
              )}
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;