import React from 'react';
import { Smartphone, ShieldAlert, Monitor, Shield, ArrowRight } from 'lucide-react';

interface RoleSelectionPageProps {
  onSelectRole: (role: 'tourist' | 'authority' | 'admin') => void;
  onBack: () => void;
}

export const RoleSelectionPage: React.FC<RoleSelectionPageProps> = ({ onSelectRole, onBack }) => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center bg-slate-950 p-6 min-h-[calc(100vh-60px)] relative overflow-hidden">
      
      {/* Background visual effects */}
      <div className="absolute top-10 left-1/2 transform -translate-x-1/2 w-[700px] h-[700px] bg-blue-600/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute -bottom-36 right-1/4 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl -z-10"></div>
      
      <div className="w-full max-w-5xl space-y-8 z-10">
        
        {/* Headers */}
        <div className="text-center space-y-3">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-3 rounded-2xl w-fit mx-auto shadow-lg shadow-blue-500/10">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Choose Your Access</h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Select your role to continue to the SafeTour AI Platform workspace.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          
          {/* Card 1: Tourist */}
          <div 
            onClick={() => onSelectRole('tourist')}
            className="group bg-slate-900/50 hover:bg-slate-900 border border-slate-850 hover:border-blue-500/40 p-6 rounded-3xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:shadow-2xl hover:shadow-blue-500/5 hover:-translate-y-1.5"
          >
            <div className="space-y-4">
              <div className="bg-blue-500/10 border border-blue-500/20 p-4.5 rounded-2xl w-fit text-blue-400 group-hover:scale-110 transition-transform">
                <Smartphone className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-blue-400 tracking-wider">ROLE 01</span>
                <h3 className="text-lg font-black text-slate-100 group-hover:text-blue-400 transition-colors">TOURIST</h3>
                <h4 className="text-xs font-bold text-slate-400">Tourist Safety Portal</h4>
                <p className="text-slate-400 text-xs leading-relaxed pt-1.5">
                  Access personalized safety monitoring, AI safe routes, SOS, and on-chain incident reporting.
                </p>
              </div>
            </div>
            
            <button className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 group-hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-600/10">
              Continue as Tourist <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: Authority */}
          <div 
            onClick={() => onSelectRole('authority')}
            className="group bg-slate-900/50 hover:bg-slate-900 border border-slate-850 hover:border-red-500/40 p-6 rounded-3xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:shadow-2xl hover:shadow-red-500/5 hover:-translate-y-1.5"
          >
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/20 p-4.5 rounded-2xl w-fit text-red-400 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-red-400 tracking-wider">ROLE 02</span>
                <h3 className="text-lg font-black text-slate-100 group-hover:text-red-400 transition-colors">AUTHORITY / POLICE</h3>
                <h4 className="text-xs font-bold text-slate-400">Emergency Command Center</h4>
                <p className="text-slate-400 text-xs leading-relaxed pt-1.5">
                  Monitor live incidents, SOS alerts, active tourists, and dynamic high-risk geofences.
                </p>
              </div>
            </div>
            
            <button className="w-full mt-6 py-3 bg-red-650 hover:bg-red-600 group-hover:bg-red-650 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-red-600/10">
              Continue as Authority <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 3: Admin */}
          <div 
            onClick={() => onSelectRole('admin')}
            className="group bg-slate-900/50 hover:bg-slate-900 border border-slate-850 hover:border-emerald-500/40 p-6 rounded-3xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-1.5"
          >
            <div className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-4.5 rounded-2xl w-fit text-emerald-400 group-hover:scale-110 transition-transform">
                <Monitor className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono font-black text-emerald-400 tracking-wider">ROLE 03</span>
                <h3 className="text-lg font-black text-slate-100 group-hover:text-emerald-400 transition-colors">ADMIN</h3>
                <h4 className="text-xs font-bold text-slate-400">Platform Administration</h4>
                <p className="text-slate-400 text-xs leading-relaxed pt-1.5">
                  Manage platform users, risk zones, AI threat factors, blockchain verification, and systems.
                </p>
              </div>
            </div>
            
            <button className="w-full mt-6 py-3 bg-emerald-600 hover:bg-emerald-500 group-hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/10">
              Continue as Admin <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Back link */}
        <div className="text-center pt-4">
          <button 
            onClick={onBack}
            className="text-xs text-slate-500 hover:text-slate-300 font-semibold cursor-pointer transition-colors bg-transparent border-none outline-none"
          >
            ← Back to Landing Page
          </button>
        </div>

      </div>
    </div>
  );
};
