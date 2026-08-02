import { useState, useEffect } from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { LandingPage } from './components/LandingPage';
import { TouristLayout } from './components/MobileApp/TouristLayout';
import { AdminLayout } from './components/AdminDashboard/AdminLayout';
import { Shield, Smartphone, Monitor, Globe, Moon, Sun } from 'lucide-react';

const AppContent: React.FC = () => {
  const { darkMode, setDarkMode } = useAppState();
  
  // View states: 'landing' | 'tourist' | 'admin'
  const [currentView, setCurrentView] = useState<'landing' | 'tourist' | 'admin'>('landing');

  // Inject light/dark background colors to document body
  useEffect(() => {
    if (darkMode) {
      document.body.style.backgroundColor = '#080d19';
      document.body.classList.add('dark');
    } else {
      document.body.style.backgroundColor = '#f8fafc';
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all duration-350 ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Global Interactive Navigation Control bar */}
      <div className={`border-b px-6 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs z-40 sticky top-0 ${
        darkMode ? 'bg-slate-900/90 border-slate-850' : 'bg-white/90 border-slate-200'
      } backdrop-blur-md`}>
        
        <div className="flex items-center gap-2 font-black text-slate-200">
          <Shield className="w-5 h-5 text-blue-500 animate-double-pulse" />
          <span className={darkMode ? 'text-slate-200' : 'text-slate-800'}>
            SafeTour AI • Hackathon Demo Controller
          </span>
        </div>

        {/* View Switches */}
        <div className={`flex items-center gap-1 p-1 rounded-xl border ${
          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-300'
        }`}>
          <button
            onClick={() => setCurrentView('landing')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'landing'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Landing Page
          </button>
          
          <button
            onClick={() => setCurrentView('tourist')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'tourist'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Tourist Portal
          </button>

          <button
            onClick={() => setCurrentView('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'admin'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            Admin Command Deck
          </button>
        </div>

        {/* Dark/Light mode and tips */}
        <div className="flex items-center gap-4">
          {/* Theme trigger */}
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-xl border transition-all hover:scale-105 cursor-pointer ${
              darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-slate-100 border-slate-350 text-indigo-600'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <div className="hidden lg:flex items-center gap-1.5 text-slate-500 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>SOS dispatches and KYC approvals sync between portals instantly!</span>
          </div>
        </div>

      </div>

      {/* Main view container */}
      <div className="flex-1 flex flex-col">
        {currentView === 'landing' && (
          <LandingPage onNavigate={(portal) => setCurrentView(portal)} />
        )}
        {currentView === 'tourist' && (
          <TouristLayout />
        )}
        {currentView === 'admin' && (
          <AdminLayout />
        )}
      </div>

    </div>
  );
};

function App() {
  return (
    <AppStateProvider>
      <AppContent />
    </AppStateProvider>
  );
}

export default App;
