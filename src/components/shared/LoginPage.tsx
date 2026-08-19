import React, { useState, useEffect } from 'react';
import { 
  Smartphone, Radio, Monitor, Key, Lock, 
  AlertCircle, ShieldCheck
} from 'lucide-react';

interface LoginPageProps {
  role: 'tourist' | 'authority' | 'admin';
  onLoginSuccess: (portal: 'tourist' | 'authority' | 'admin') => void;
  onCancel: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ 
  role, 
  onLoginSuccess,
  onCancel
}) => {
  // Inputs
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Loader & Verification
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verificationStep, setVerificationStep] = useState<number>(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Initialize inputs with prototype quick-fill accounts
  useEffect(() => {
    setErrorMsg('');
    if (role === 'tourist') {
      setEmail('sarah.connor@safetour.ai');
      setPassword('tourist123');
    } else if (role === 'authority') {
      setEmail('officer.marcus@safetour.ai');
      setPassword('police123');
    } else if (role === 'admin') {
      setEmail('admin@safetour.ai');
      setPassword('admin123');
    }
  }, [role]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Predefined prototype checks
    if (role === 'tourist' && email === 'sarah.connor@safetour.ai' && password === 'tourist123') {
      triggerVerification();
    } else if (role === 'authority' && email === 'officer.marcus@safetour.ai' && password === 'police123') {
      triggerVerification();
    } else if (role === 'admin' && email === 'admin@safetour.ai' && password === 'admin123') {
      triggerVerification();
    } else {
      setErrorMsg(`Invalid credentials for the ${role.toUpperCase()} portal. Access logged.`);
    }
  };

  const triggerVerification = () => {
    setIsVerifying(true);
    setVerificationStep(0);
    setLogs([]);
  };

  // Simulated verification telemetry sequence
  useEffect(() => {
    if (!isVerifying) return;

    const timer = setTimeout(() => {
      if (verificationStep === 0) {
        if (role === 'tourist') {
          setLogs(prev => [...prev, '⚡ Connecting to smartphone GPS receiver...']);
        } else if (role === 'authority') {
          setLogs(prev => [...prev, '⚡ Connecting to local precinct radio terminal...']);
        } else {
          setLogs(prev => [...prev, '⚡ Connecting to Polygon ledger oracle deck...']);
        }
        setVerificationStep(1);
      } else if (verificationStep === 1) {
        if (role === 'tourist') {
          setLogs(prev => [...prev, '⚡ Synchronizing biometric travel envelope...']);
        } else if (role === 'authority') {
          setLogs(prev => [...prev, '⚡ Authenticating Officer badge credentials: PD-8829...']);
        } else {
          setLogs(prev => [...prev, '⚡ Executing biometric signature validation: SUCCESS.']);
        }
        setVerificationStep(2);
      } else if (verificationStep === 2) {
        if (role === 'tourist') {
          setLogs(prev => [...prev, '⚡ Fetching geo-fenced warning alert grids...']);
        } else if (role === 'authority') {
          setLogs(prev => [...prev, '⚡ Exposing active paramedic & rescue telemetry channels...']);
        } else {
          setLogs(prev => [...prev, '⚡ Checking principal auth token certificates...']);
        }
        setVerificationStep(3);
      } else if (verificationStep === 3) {
        setLogs(prev => [...prev, '✓ Credentials approved. Loading portal workspace...']);
        setVerificationStep(4);
      } else if (verificationStep === 4) {
        setIsVerifying(false);
        onLoginSuccess(role);
      }
    }, 850);

    return () => clearTimeout(timer);
  }, [isVerifying, verificationStep, role, onLoginSuccess]);

  const getHeadingDetails = () => {
    switch (role) {
      case 'tourist':
        return {
          title: 'Tourist Login',
          subtitle: 'Sign in to access your SafeTour safety portal.',
          icon: <Smartphone className="w-8 h-8 text-white" />
        };
      case 'authority':
        return {
          title: 'Authority Login',
          subtitle: 'Sign in to access the Emergency Command Center.',
          icon: <Radio className="w-8 h-8 text-white" />
        };
      case 'admin':
        return {
          title: 'Admin Login',
          subtitle: 'Sign in to access the Platform Administration dashboard.',
          icon: <Monitor className="w-8 h-8 text-white" />
        };
    }
  };

  const headerDetails = getHeadingDetails();

  return (
    <div className="flex-1 flex items-center justify-center bg-slate-955 p-6 min-h-[calc(100vh-60px)] relative overflow-hidden">
      
      {/* Background Visual Effects */}
      <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute -bottom-24 right-1/4 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl -z-10"></div>
      
      <div className="w-full max-w-md bg-slate-900/60 border border-slate-850 rounded-3xl p-8 backdrop-blur-xl shadow-2xl space-y-6">
        
        {/* Role Icon and Selected Headers */}
        <div className="text-center space-y-2">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-3 rounded-2xl w-fit mx-auto shadow-lg shadow-blue-500/10">
            {headerDetails.icon}
          </div>
          <h2 className="text-xl font-black text-white tracking-tight">{headerDetails.title}</h2>
          <p className="text-xs text-slate-400">{headerDetails.subtitle}</p>
        </div>

        {isVerifying ? (
          // Telemetry loader
          <div className="py-8 space-y-6 text-center animate-fade-in">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <Lock className="w-6 h-6 text-blue-400" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xs font-bold text-slate-250">Securing role authentication...</h3>
              <p className="text-[10px] text-slate-500 font-mono">Simulating secure digital handshake pings</p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 font-mono text-[9px] text-left text-slate-400 space-y-1.5 max-h-36 overflow-y-auto">
              <div className="text-blue-400">[PORTAL] Requesting entry to {role.toUpperCase()}_DECK...</div>
              {logs.map((log, idx) => (
                <div key={idx} className="text-emerald-400 animate-fade-in">{log}</div>
              ))}
            </div>
          </div>
        ) : (
          // Login Form
          <div className="space-y-5">
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/25 p-3 rounded-xl flex gap-2 text-xs text-red-400 font-semibold">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-bold text-slate-400">Portal Email/ID</label>
                <input 
                  type="email" 
                  required
                  placeholder="name@safetour.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 focus:border-blue-500 rounded-xl py-2.5 px-3.5 text-xs outline-none text-slate-200 font-semibold" 
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-bold text-slate-450">Security Passcode</label>
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 focus:border-blue-500 rounded-xl py-2.5 px-3.5 text-xs outline-none text-slate-200 font-mono" 
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button"
                  onClick={onCancel}
                  className="flex-1 py-3 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-bold text-slate-350 hover:bg-slate-900 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-600/15"
                >
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  MFA Verify & Connect
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="border-t border-slate-850 pt-4 text-center">
          <span className="text-[10px] text-slate-500 font-mono flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            Quick-fill credentials pre-applied above.
          </span>
        </div>
      </div>
    </div>
  );
};
