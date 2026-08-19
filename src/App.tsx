import { useState, useEffect } from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { LandingPage } from './components/LandingPage';
import { TouristLayout } from './components/MobileApp/TouristLayout';
import { AdminLayout } from './components/AdminDashboard/AdminLayout';
import { AdminDashboard } from './components/AdminDashboard/AdminDashboard';
import { LoginPage } from './components/shared/LoginPage';
import { RoleSelectionPage } from './components/shared/RoleSelectionPage';
import { Shield, Smartphone, Monitor, Globe, Moon, Sun, ShieldAlert, LogOut } from 'lucide-react';

const AppContent: React.FC = () => {
  const { darkMode, setDarkMode } = useAppState();
  
  // Current view: 'landing' | 'select-role' | 'login' | 'tourist' | 'authority' | 'admin'
  const [currentView, setCurrentView] = useState<'landing' | 'select-role' | 'login' | 'tourist' | 'authority' | 'admin'>('landing');
  
  // Target preselected role inside login screen
  const [loginTarget, setLoginTarget] = useState<'tourist' | 'authority' | 'admin'>('tourist');

  // Authenticated user role from sessionStorage
  const [currentUserRole, setCurrentUserRole] = useState<'tourist' | 'authority' | 'admin' | null>(() => {
    const role = sessionStorage.getItem('safetour_role');
    const isAuthenticated = sessionStorage.getItem('safetour_authenticated') === 'true';
    return isAuthenticated ? (role as any) : null;
  });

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

  // Hash Router implementation with stage redirect verification
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash || '#/';
      const role = sessionStorage.getItem('safetour_role');
      const isAuthenticated = sessionStorage.getItem('safetour_authenticated') === 'true';

      if (hash === '#/' || hash === '#/landing') {
        setCurrentView('landing');
      } else if (hash === '#/select-role') {
        setCurrentView('select-role');
      } else if (hash === '#/login/tourist') {
        setLoginTarget('tourist');
        setCurrentView('login');
      } else if (hash === '#/login/authority') {
        setLoginTarget('authority');
        setCurrentView('login');
      } else if (hash === '#/login/admin') {
        setLoginTarget('admin');
        setCurrentView('login');
      } else if (hash === '#/tourist') {
        if (isAuthenticated && role === 'tourist') {
          setCurrentView('tourist');
        } else {
          window.location.hash = '#/login/tourist';
        }
      } else if (hash === '#/authority') {
        if (isAuthenticated && role === 'authority') {
          setCurrentView('authority');
        } else {
          window.location.hash = '#/login/authority';
        }
      } else if (hash === '#/admin/dashboard') {
        if (isAuthenticated && role === 'admin') {
          setCurrentView('admin');
        } else {
          window.location.hash = '#/login/admin';
        }
      } else {
        window.location.hash = '#/';
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUserRole]);

  // Login handler
  const handleLoginSuccess = (role: 'tourist' | 'authority' | 'admin') => {
    sessionStorage.setItem('safetour_role', role);
    sessionStorage.setItem('safetour_authenticated', 'true');
    setCurrentUserRole(role);

    // Redirect to respective dashboard
    if (role === 'tourist') {
      window.location.hash = '#/tourist';
    } else if (role === 'authority') {
      window.location.hash = '#/authority';
    } else if (role === 'admin') {
      window.location.hash = '#/admin/dashboard';
    }
  };

  // Logout handler
  const handleLogout = () => {
    sessionStorage.removeItem('safetour_role');
    sessionStorage.removeItem('safetour_authenticated');
    setCurrentUserRole(null);
    window.location.hash = '#/';
  };

  // Manual view switcher inside Hackathon Demo Controller
  const handleViewSwitch = (view: 'landing' | 'tourist' | 'authority' | 'admin') => {
    if (view === 'landing') {
      window.location.hash = '#/';
    } else if (view === 'tourist') {
      window.location.hash = '#/tourist';
    } else if (view === 'authority') {
      window.location.hash = '#/authority';
    } else if (view === 'admin') {
      window.location.hash = '#/admin/dashboard';
    }
  };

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
            SafeTour AI • Demo Routing Gate
          </span>
        </div>

        {/* View Switches */}
        <div className={`flex items-center gap-1 p-1 rounded-xl border ${
          darkMode ? 'bg-slate-950 border-slate-800' : 'bg-slate-100 border-slate-300'
        }`}>
          <button
            onClick={() => handleViewSwitch('landing')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'landing' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Landing Page
          </button>
          
          <button
            onClick={() => handleViewSwitch('tourist')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'tourist' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            {currentUserRole === 'tourist' ? 'Tourist Portal' : 'Tourist Lock'}
          </button>

          <button
            onClick={() => handleViewSwitch('authority')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'authority' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {currentUserRole === 'authority' ? 'Authority Portal' : 'Authority Lock'}
          </button>

          <button
            onClick={() => handleViewSwitch('admin')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
              currentView === 'admin' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            {currentUserRole === 'admin' ? 'Admin Dashboard' : 'Admin Lock'}
          </button>
        </div>

        {/* Action Controls & Session Stats */}
        <div className="flex items-center gap-4">
          {currentUserRole && (
            <button 
              onClick={handleLogout}
              className="flex items-center gap-1 px-2.5 py-1 bg-red-600/10 border border-red-500/20 rounded-lg text-red-400 font-bold hover:bg-red-600 hover:text-white transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" /> Log Out
            </button>
          )}

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-xl border transition-all hover:scale-105 cursor-pointer ${
              darkMode ? 'bg-slate-800 border-slate-700 text-amber-400' : 'bg-slate-100 border-slate-350 text-indigo-600'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Main view container */}
      <div className="flex-1 flex flex-col">
        {currentView === 'landing' && (
          <LandingPage onNavigate={(portal) => { window.location.hash = `#/${portal}`; }} />
        )}
        {currentView === 'select-role' && (
          <RoleSelectionPage 
            onSelectRole={(role) => { window.location.hash = `#/login/${role}`; }}
            onBack={() => { window.location.hash = '#/'; }}
          />
        )}
        {currentView === 'login' && (
          <LoginPage 
            role={loginTarget}
            onLoginSuccess={handleLoginSuccess}
            onCancel={() => { window.location.hash = '#/select-role'; }}
          />
        )}
        {currentView === 'tourist' && (
          <TouristLayout />
        )}
        {currentView === 'authority' && (
          <AdminLayout onLogout={handleLogout} />
        )}
        {currentView === 'admin' && (
          <AdminDashboard onLogout={handleLogout} />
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
