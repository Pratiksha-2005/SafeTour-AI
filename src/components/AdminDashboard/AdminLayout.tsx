import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { GoogleRouteMap } from '../shared/GoogleRouteMap';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RePieChart, Pie, Cell, LineChart as ReLineChart, Line
} from 'recharts';
import { 
  Users, AlertCircle, ShieldAlert, Clock, Radio, Settings,
  CheckCircle2, Compass, AlertTriangle, UserCheck, Activity, LogOut
} from 'lucide-react';

interface AdminLayoutProps {
  onLogout?: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ onLogout }) => {
  const { 
    tourists, 
    incidents, 
    sosRequests, 
    updateSOSStatus,
    dispatchIncident,
    resolveIncident,
    verifyTouristIdentity,
    themeMode,
    setThemeMode,
    darkMode,
    setDarkMode
  } = useAppState();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'kanban' | 'verification' | 'analytics' | 'settings'>('dashboard');
  const [selectedTouristId, setSelectedTouristId] = useState<string | null>(null);

  // Generate stats
  const totalTourists = tourists.length;
  const activeTourists = tourists.filter(t => t.activeStatus === 'Active').length;
  const activeSOS = sosRequests.filter(s => s.status !== 'Resolved').length;
  const pendingIncidents = incidents.filter(i => i.status === 'Pending').length;

  // Mock analytics charts data
  const monthlyTouristsData = [
    { month: 'Jan', count: 1200 },
    { month: 'Feb', count: 1450 },
    { month: 'Mar', count: 1900 },
    { month: 'Apr', count: 2400 },
    { month: 'May', count: 3100 },
    { month: 'Jun', count: 4800 },
    { month: 'Jul', count: 5200 },
    { month: 'Aug', count: 5900 }
  ];

  const countryDistributionData = [
    { name: 'USA', value: 45, color: '#3b82f6' },
    { name: 'UK', value: 25, color: '#6366f1' },
    { name: 'Japan', value: 15, color: '#ec4899' },
    { name: 'Spain', value: 15, color: '#f59e0b' }
  ];

  const responseTimesData = [
    { officer: 'Officer Marcus', responseSec: 2.8, resolved: 8 },
    { officer: 'Officer Davis', responseSec: 3.4, resolved: 12 },
    { officer: 'Officer Chen', responseSec: 4.1, resolved: 9 },
    { officer: 'Officer Lopez', responseSec: 3.9, resolved: 11 }
  ];

  const riskDistributionData = [
    { area: 'Trevi Fountain', theftIndex: 84 },
    { area: 'Colosseum Area', theftIndex: 32 },
    { area: 'Spanish Steps', theftIndex: 58 },
    { area: 'Esquilino Corridor', theftIndex: 92 },
    { area: 'Vatican Plaza', theftIndex: 22 }
  ];

  // Kanban column mappings
  const kanbanColumns = [
    { id: 'Received', title: '🚨 Received SOS', color: 'border-red-500 text-red-400 bg-red-950/10' },
    { id: 'Accepted', title: '📂 Accepted Cases', color: 'border-orange-500 text-orange-400 bg-orange-950/10' },
    { id: 'Dispatched', title: '🚓 Dispatched Squad', color: 'border-blue-500 text-blue-400 bg-blue-950/10' },
    { id: 'In Progress', title: '⚡ In Progress', color: 'border-purple-500 text-purple-400 bg-purple-950/10' },
    { id: 'Resolved', title: '🟢 Resolved & Hashed', color: 'border-emerald-500 text-emerald-400 bg-emerald-950/10' }
  ];

  const getThemeClass = () => {
    switch (themeMode) {
      case 'Glassmorphic':
        return 'glass-card text-slate-100';
      case 'Modern':
        return 'bg-slate-900 border border-slate-850 text-slate-100 shadow-xl';
      case 'Minimal':
        return 'bg-slate-950 border border-slate-900 text-slate-200';
      case 'Professional':
        return 'bg-slate-900/90 border border-slate-800/80 text-white shadow-2xl';
      default:
        return 'glass-card';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 min-h-screen text-slate-100">
      
      {/* Header bar */}
      <header className="bg-slate-900/60 border-b border-slate-850 px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-2 rounded-xl">
            <Radio className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              SafeTour AI
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold font-mono">
                Command Deck
              </span>
            </h1>
            <p className="text-xs text-slate-400">Crisis Monitoring, On-Chain Verification, and Paramedic Dispatch Telemetry</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-right">
          <div className="hidden sm:block">
            <div className="text-[9px] text-slate-500 font-bold uppercase">Polygon Oracle Ledger</div>
            <div className="text-xs text-emerald-400 font-mono flex items-center gap-1.5 justify-end">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              NODE ONLINE [BLOCK #192,845]
            </div>
          </div>
          {onLogout && (
            <button 
              onClick={onLogout}
              className="p-2 bg-slate-800 border border-slate-700 hover:border-red-500 hover:text-red-400 rounded-xl transition-all cursor-pointer text-slate-400"
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Grid wrapper */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-2 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full text-left py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'dashboard' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Compass className="w-4 h-4" /> Operations Map
          </button>

          <button
            onClick={() => setActiveTab('kanban')}
            className={`w-full text-left py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
              activeTab === 'kanban' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-3">
              <ShieldAlert className="w-4 h-4" /> Dispatch Board
            </span>
            {sosRequests.filter(s => s.status !== 'Resolved').length > 0 && (
              <span className="bg-red-500 text-white font-black text-[9px] px-2 py-0.5 rounded-full animate-pulse">
                {sosRequests.filter(s => s.status !== 'Resolved').length} ACTIVE
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('verification')}
            className={`w-full text-left py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
              activeTab === 'verification' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-3">
              <UserCheck className="w-4 h-4" /> KYC Verification
            </span>
            {tourists.filter(t => t.visaStatus === 'Pending').length > 0 && (
              <span className="bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full">
                {tourists.filter(t => t.visaStatus === 'Pending').length} REQ
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full text-left py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'analytics' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" /> Metrics & Analytics
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'settings' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" /> Admin Settings
          </button>
        </aside>

        {/* Content Pane */}
        <main className="lg:col-span-10 space-y-6">
          
          {/* Key Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-black">Total Tourists</span>
              <div className="text-2xl font-black text-white mt-1">{totalTourists}</div>
              <span className="text-[9px] text-blue-400 mt-2 flex items-center gap-1"><Users className="w-3 h-3" /> Digital ID active</span>
            </div>

            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-black">Online Users</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">{activeTourists}</div>
              <span className="text-[9px] text-emerald-500 mt-2 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> GPS Broadcaster Connected
              </span>
            </div>

            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-black">Active SOS Alerts</span>
              <div className={`text-2xl font-black mt-1 ${activeSOS > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>
                {activeSOS}
              </div>
              <span className="text-[9px] text-red-400 mt-2 flex items-center gap-1"><ShieldAlert className="w-3 h-3" /> Critical Dispatch</span>
            </div>

            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-black">Pending Incidents</span>
              <div className="text-2xl font-black text-amber-500 mt-1">{pendingIncidents}</div>
              <span className="text-[9px] text-amber-500 mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Citizen reports</span>
            </div>

            <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] text-slate-500 uppercase font-black">Avg Response Time</span>
              <div className="text-2xl font-black text-slate-200 mt-1">3.4s</div>
              <span className="text-[9px] text-slate-400 mt-2 flex items-center gap-1"><Clock className="w-3 h-3" /> Dispatch speed</span>
            </div>
          </div>

          {/* Tab Content Routing */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Telemetry map */}
              <div className={`xl:col-span-2 rounded-3xl p-5 ${getThemeClass()} flex flex-col justify-between min-h-[400px]`}>
                <div className="flex justify-between items-center border-b border-slate-850 pb-3 mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-100">Regional Tourist Telemetry Map</h2>
                    <p className="text-xs text-slate-400">Live GPS tracking and warning zone overlapping</p>
                  </div>
                  <span className="text-[10px] text-emerald-400 border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 rounded font-black flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span> Live Map
                  </span>
                </div>

                <div className="flex-1 bg-slate-950 rounded-2xl relative border border-slate-850/60 overflow-hidden min-h-[300px]">
                  <GoogleRouteMap 
                    mode="admin"
                    tourists={tourists}
                    selectedTouristId={selectedTouristId}
                    onSelectTourist={setSelectedTouristId}
                  />
                </div>
              </div>

              {/* Sidebar detail panel */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} flex flex-col justify-between`}>
                <div>
                  <h2 className="text-sm font-bold text-slate-100 border-b border-slate-850 pb-3 mb-4">Tourist Telemetry File</h2>
                  
                  {selectedTouristId ? (() => {
                    const tourist = tourists.find(t => t.id === selectedTouristId);
                    if (!tourist) return null;
                    return (
                      <div className="space-y-4 text-xs">
                        <div className="flex items-center gap-3">
                          <img src={tourist.avatar} alt="Avatar" className="w-10 h-10 rounded-xl object-cover" />
                          <div>
                            <h4 className="font-bold text-slate-200">{tourist.name}</h4>
                            <span className="text-[10px] text-slate-500">{tourist.nationality}</span>
                          </div>
                        </div>

                        <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl space-y-1.5 font-mono text-[10px]">
                          <div className="flex justify-between"><span>Safety Score:</span><span className="text-emerald-400 font-bold">{tourist.safetyScore}%</span></div>
                          <div className="flex justify-between"><span>Risk Index:</span><span>{tourist.riskLevel}</span></div>
                          <div className="flex justify-between"><span>Schengen Visa:</span><span>{tourist.visaStatus}</span></div>
                          <div className="flex justify-between"><span>Blood Group:</span><span className="text-red-400 font-bold">{tourist.bloodGroup}</span></div>
                        </div>

                        <div className="space-y-1.5">
                          <div><span className="block text-[8px] text-slate-500 uppercase">Current address</span><p className="text-slate-300 font-medium">{tourist.location.address}</p></div>
                          <div><span className="block text-[8px] text-slate-500 uppercase">Emergency Contact</span><p className="text-slate-300 font-medium">{tourist.emergencyContact.name}: {tourist.emergencyContact.phone}</p></div>
                        </div>
                      </div>
                    );
                  })() : (
                    <p className="text-xs text-slate-500 text-center py-16">Click on any tourist pin on the operations map to inspect data.</p>
                  )}
                </div>

                <div className="border-t border-slate-850 pt-4 mt-6">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 mb-2">Live Node Broadcasters</span>
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[9px] text-slate-500 space-y-1 max-h-24 overflow-y-auto">
                    <div>[NODE] Tourist coords synced...</div>
                    <div>[ORACLE] Polygon query for KYC: Verified.</div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'kanban' && (
            <div className="space-y-6">
              
              {/* Kanban Columns */}
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
                {kanbanColumns.map(col => {
                  const columnSOS = sosRequests.filter(s => s.status === col.id);
                  return (
                    <div key={col.id} className="bg-slate-900/30 border border-slate-850 p-3 rounded-2xl flex flex-col min-h-[400px]">
                      <div className={`p-2 border-b rounded-xl mb-3 text-center text-xs font-black uppercase ${col.color}`}>
                        {col.title} ({columnSOS.length})
                      </div>

                      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                        {columnSOS.map(sos => (
                          <div key={sos.id} className="bg-slate-950/70 border border-slate-850 p-3 rounded-xl space-y-3 shadow-md animate-fade-in hover:border-slate-700 transition-all">
                            
                            <div className="flex items-center gap-2">
                              <img src={sos.touristPhoto} alt="Tourist" className="w-8 h-8 rounded-lg object-cover" />
                              <div className="overflow-hidden">
                                <h4 className="font-extrabold text-[11px] text-slate-200 truncate">{sos.touristName}</h4>
                                <span className="text-[8px] text-slate-500 font-mono block">SOS ID: {sos.id}</span>
                              </div>
                            </div>

                            <p className="text-[10px] text-slate-400 font-medium leading-normal">{sos.location.address}</p>

                            {/* Actions shifting card */}
                            <div className="space-y-1">
                              {col.id === 'Received' && (
                                <button
                                  onClick={() => updateSOSStatus(sos.id, 'Accepted', 'Officer Marcus', 'Accepted cases file initialized.')}
                                  className="w-full py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded text-[9px] cursor-pointer"
                                >
                                  Accept & Assign
                                </button>
                              )}

                              {col.id === 'Accepted' && (
                                <button
                                  onClick={() => updateSOSStatus(sos.id, 'Dispatched', 'Officer Marcus', 'Rescue responders dispatched to GPS coordinates.')}
                                  className="w-full py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-[9px] cursor-pointer"
                                >
                                  Dispatch Police Squad
                                </button>
                              )}

                              {col.id === 'Dispatched' && (
                                <button
                                  onClick={() => updateSOSStatus(sos.id, 'In Progress', 'Officer Marcus', 'Responder units arrived. Rescuing tourist.')}
                                  className="w-full py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded text-[9px] cursor-pointer"
                                >
                                  Mark In Progress
                                </button>
                              )}

                              {col.id === 'In Progress' && (
                                <button
                                  onClick={() => updateSOSStatus(sos.id, 'Resolved', 'Officer Marcus', 'Emergency case closed and logged on Polygon chain.')}
                                  className="w-full py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[9px] cursor-pointer animate-pulse"
                                >
                                  Confirm Resolved
                                </button>
                              )}

                              {col.id === 'Resolved' && (
                                <span className="text-[9px] text-emerald-400 font-black flex items-center gap-1 justify-center border border-emerald-500/20 bg-emerald-500/5 py-0.5 rounded">
                                  <CheckCircle2 className="w-3 h-3" /> Hashed Case
                                </span>
                              )}
                            </div>

                          </div>
                        ))}
                        {columnSOS.length === 0 && (
                          <div className="text-center py-10 text-slate-600 text-[10px] font-semibold">No cases in column</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Incidents reports board list */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Crowd Incident Reports</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {incidents.map(inc => (
                    <div key={inc.id} className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex gap-3 text-xs">
                      {inc.image ? (
                        <img src={inc.image} alt="incident" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-16 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-center flex-shrink-0 text-slate-600">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex gap-1.5 items-center flex-wrap">
                          <span className="bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[8px] font-black uppercase px-2 py-0.5 rounded">
                            {inc.category}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">ID: {inc.id} • {inc.touristName}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 font-medium leading-relaxed">{inc.description}</p>
                        
                        <div className="flex gap-2.5 items-center mt-2.5">
                          <span className={`text-[8px] uppercase font-bold px-2 py-0.5 rounded border ${
                            inc.status === 'Pending' ? 'bg-amber-500/10 border-amber-500/25 text-amber-400' :
                            inc.status === 'Dispatched' ? 'bg-blue-600/10 border-blue-500/25 text-blue-400' :
                            'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                          }`}>
                            {inc.status}
                          </span>
                          {inc.status === 'Pending' && (
                            <button
                              onClick={() => dispatchIncident(inc.id)}
                              className="text-[9px] font-bold text-blue-400 hover:underline cursor-pointer"
                            >
                              Dispatch Squad
                            </button>
                          )}
                          {inc.status === 'Dispatched' && (
                            <button
                              onClick={() => resolveIncident(inc.id)}
                              className="text-[9px] font-bold text-emerald-400 hover:underline cursor-pointer"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'verification' && (
            <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
              <div className="border-b border-slate-850 pb-3">
                <h2 className="text-sm font-bold text-slate-100">KYC Blockchain Verification Console</h2>
                <p className="text-xs text-slate-400">Match passport visa inputs and store tamper-proof verification hashes on the Polygon network.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold">
                      <th className="py-2.5">Tourist Name</th>
                      <th>Passport ID</th>
                      <th>Country</th>
                      <th>Visa Status</th>
                      <th>On-Chain Hash Log</th>
                      <th>Verification Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tourists.map(tourist => (
                      <tr key={tourist.id} className="border-b border-slate-850/60 text-slate-350">
                        <td className="py-3 flex items-center gap-2 font-bold text-slate-200">
                          <img src={tourist.avatar} alt="Avatar" className="w-7 h-7 rounded-lg object-cover" />
                          <span>{tourist.name}</span>
                        </td>
                        <td className="font-mono text-slate-400">{tourist.passportNo}</td>
                        <td className="font-semibold">{tourist.nationality}</td>
                        <td>
                          <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                            tourist.visaStatus === 'Verified' ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400' :
                            tourist.visaStatus === 'Pending' ? 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400' : 'bg-slate-900 border-slate-850 text-slate-500'
                          }`}>
                            {tourist.visaStatus}
                          </span>
                        </td>
                        <td className="font-mono text-slate-500 text-[10px]">
                          {tourist.blockchainVerified ? '0x8f2d...b15c (Hashed)' : 'Pending verification'}
                        </td>
                        <td>
                          {tourist.visaStatus === 'Pending' ? (
                            <button
                              onClick={() => verifyTouristIdentity(tourist.id)}
                              className="py-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[10px] cursor-pointer"
                            >
                              Approve KYC & Verify
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Checked
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              
              {/* Monthly Tourists LineChart */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Monthly Tracked Tourists Count</h3>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReLineChart data={monthlyTouristsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Line type="monotone" dataKey="count" name="Tourists Registered" stroke="#10b981" strokeWidth={2.5} activeDot={{ r: 6 }} />
                    </ReLineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Country Wise PieChart */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Country-wise Tourists Allocation</h3>
                
                <div className="h-64 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex-1 w-full h-full min-h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={countryDistributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {countryDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="space-y-1.5 text-xs w-full sm:w-40">
                    {countryDistributionData.map((entry, index) => (
                      <div key={index} className="flex justify-between items-center border-b border-slate-850/60 pb-0.5">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
                          {entry.name}
                        </span>
                        <span className="font-bold text-slate-200">{entry.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* BarChart response speeds */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Officer Dispatch Latency Speeds</h3>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReBarChart data={responseTimesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="officer" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Bar dataKey="responseSec" name="Avg Latency (seconds)" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                    </ReBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* BarChart Top Risk Areas */}
              <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Top Risk Hotspots index</h3>
                
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReBarChart data={riskDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="area" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Bar dataKey="theftIndex" name="Safety Hazard Index" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </ReBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'settings' && (
            <div className={`rounded-3xl p-5 ${getThemeClass()} space-y-6`}>
              <div className="border-b border-slate-850 pb-3">
                <h2 className="text-sm font-bold text-slate-100">Global Settings Console</h2>
                <p className="text-xs text-slate-400">Manage Twilio webhook keys, Polygon validators, and FCM alert limits.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-4 text-xs">
                  <h3 className="font-bold text-blue-400 uppercase tracking-wider">Visual Interface Styling</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="block text-[11px] text-slate-400 mb-1.5">Theme layout styles</span>
                      <div className="grid grid-cols-4 gap-2">
                        {['Professional', 'Modern', 'Minimal', 'Glassmorphic'].map((t) => (
                          <button
                            key={t}
                            onClick={() => setThemeMode(t as any)}
                            className={`text-[9px] py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                              themeMode === t 
                                ? 'bg-blue-600 border-blue-500 text-white font-extrabold' 
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <div>
                        <span className="font-bold text-slate-200">System Dark theme</span>
                        <p className="text-[10px] text-slate-500">Low-intensity HSL colors</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={darkMode}
                        onChange={(e) => setDarkMode(e.target.checked)}
                        className="w-8 h-4 bg-slate-800 rounded-full appearance-none checked:bg-blue-500 cursor-pointer relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-3 after:h-3 after:bg-slate-300 after:rounded-full after:transition-all checked:after:translate-x-4 checked:after:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <h3 className="font-bold text-blue-400 uppercase tracking-wider">FCM Warning Sensitivity</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <span className="block text-[11px] text-slate-400 mb-1">Geofence warnings sensitivity</span>
                      <select className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-300 font-semibold">
                        <option>Immediate (Safety Score &lt; 50%)</option>
                        <option>Moderate (Safety Score &lt; 75%)</option>
                        <option>Continuous Tracking Disabled</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </main>

      </div>
    </div>
  );
};
