import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ResearchView from './components/ResearchView';
import DraftingView from './components/DraftingView';
import AnalyticsView from './components/AnalyticsView';
import IntelligenceView from './components/IntelligenceView';
import CasesView from './components/CasesView';
import LitigationView from './components/LitigationView';
import SettingsView from './components/SettingsView';
import Auth from './components/Auth';
import { ViewState } from './types';

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleNavigate = (view: ViewState) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false); // Close menu on navigation (mobile)
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'research':
        return <ResearchView />;
      case 'drafting':
        return <DraftingView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'intelligence':
        return <IntelligenceView />;
      case 'cases':
        return <CasesView />;
      case 'litigation':
        return <LitigationView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-juri-dark flex items-center justify-center text-white">Cargando...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="flex bg-juri-dark min-h-screen text-slate-200 font-sans selection:bg-blue-500/30">
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <div className="flex-1 flex flex-col w-full">
        <Header onToggleMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        {renderView()}
      </div>
    </div>
  );
};

export default App;