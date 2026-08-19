import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import type { RiskZone } from '../../context/AppStateContext';
import { 
  BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell, LineChart as ReLineChart, Line 
} from 'recharts';
import { 
  Users, AlertCircle, ShieldAlert, Radio, Settings,
  Compass, AlertTriangle, Activity,
  Search, Plus, Trash2, Edit, X,
  ShieldCheck, Database, MapPin, Eye, LogOut,
  Layers, Terminal, Cpu, Shield, RefreshCw, Power, FileSpreadsheet
} from 'lucide-react';

interface AdminDashboardProps {
  onLogout?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const {
    tourists,
    incidents,
    sosRequests,
    authorities,
    setAuthorities,
    riskZones,
    auditLogs,
    systemApiStatus,
    setSystemApiStatus,
    addRiskZone,
    editRiskZone,
    removeRiskZone,
    toggleUserStatus,
    changeUserRole,
    addAuditLog,
    themeMode
  } = useAppState();

  // Navigation states
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'authorities' | 'zones' | 'incidents' | 'risk-engine' | 'blockchain' | 'monitoring' | 'analytics' | 'logs' | 'settings'>('overview');

  // Search & Filters
  const [userSearch, setUserSearch] = useState<string>('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'TOURIST' | 'AUTHORITY' | 'ADMIN'>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'Active' | 'Deactivated'>('all');

  const [authSearch, setAuthSearch] = useState<string>('');
  const [authStatusFilter, setAuthStatusFilter] = useState<'all' | 'Active' | 'Suspended'>('all');

  const [zoneSearch, setZoneSearch] = useState<string>('');
  const [zoneRiskFilter, setZoneRiskFilter] = useState<'all' | 'Safe' | 'Caution' | 'Danger'>('all');

  const [incidentSeverityFilter, setIncidentSeverityFilter] = useState<'all' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('all');
  const [incidentStatusFilter, setIncidentStatusFilter] = useState<'all' | 'NEW' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED'>('all');

  // Dynamic API Status check state
  const [isCheckingServices, setIsCheckingServices] = useState<boolean>(false);

  // Forms / Modals
  const [isAddZoneOpen, setIsAddZoneOpen] = useState<boolean>(false);
  const [newZoneName, setNewZoneName] = useState<string>('');
  const [newZoneRisk, setNewZoneRisk] = useState<'Safe' | 'Caution' | 'Danger'>('Caution');
  const [newZoneLat, setNewZoneLat] = useState<string>('41.8986');
  const [newZoneLng, setNewZoneLng] = useState<string>('12.4769');
  const [newZoneRadius, setNewZoneRadius] = useState<number>(200);
  const [newZoneDesc, setNewZoneDesc] = useState<string>('');

  const [editingZone, setEditingZone] = useState<RiskZone | null>(null);

  // Inspection states
  const [inspectedUser, setInspectedUser] = useState<any | null>(null);
  const [inspectedAuthority, setInspectedAuthority] = useState<any | null>(null);

  // Stats
  const totalTouristsCount = tourists.length;
  const activeAuthoritiesCount = authorities.filter(a => a.status === 'Active').length;
  const activeIncidentsCount = incidents.filter(i => i.status !== 'Resolved').length;
  const highRiskZonesCount = riskZones.filter(z => z.riskLevel === 'Danger').length;
  const activeSosCount = sosRequests.filter(s => s.status !== 'Resolved').length;

  // AI weights config (prototype sliders)
  const [aiWeights, setAiWeights] = useState({
    crimeHistory: 35,
    weather: 20,
    timeOfDay: 15,
    crowdDensity: 15,
    locationRisk: 15
  });

  const handleWeightChange = (key: keyof typeof aiWeights, val: number) => {
    setAiWeights(prev => {
      const updated = { ...prev, [key]: val };
      // Normalization check warning or detail can be added, but simple state updates are standard.
      return updated;
    });
  };

  // Re-run mock service latency check
  const handleCheckServices = () => {
    setIsCheckingServices(true);
    addAuditLog('System service checked', 'Admin', 'admin@safetour.ai', 'Forced manual ping check for external cloud APIs');
    setTimeout(() => {
      setSystemApiStatus(prev => ({
        ...prev,
        mapsLatency: Math.floor(30 + Math.random() * 50),
        weatherLatency: Math.floor(100 + Math.random() * 60),
        aiLatency: Math.floor(150 + Math.random() * 70),
        blockchainLatency: Math.floor(120 + Math.random() * 80),
        databaseLatency: Math.floor(8 + Math.random() * 15)
      }));
      setIsCheckingServices(false);
    }, 1200);
  };

  // User list actions
  const handleActivateUser = (id: string, role: string) => {
    toggleUserStatus(id, role.toLowerCase().includes('tourist') ? 'tourist' : 'authority');
  };

  const handleChangeRole = (id: string, currentRole: string, newRole: string) => {
    changeUserRole(id, currentRole.toLowerCase().includes('tourist') ? 'tourist' : 'authority', newRole);
  };

  // Authority actions
  const handleSuspendAuthority = (id: string) => {
    setAuthorities((prev: any[]) => prev.map((a: any) => {
      if (a.id === id) {
        const targetStatus = a.status === 'Active' ? 'Inactive' : 'Active';
        addAuditLog('Authority Suspended', 'User', 'admin@safetour.ai', `Set active status for Officer ${a.name} to Suspended`);
        return { ...a, status: targetStatus };
      }
      return a;
    }));
  };

  // Geofence actions
  const handleCreateZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName || !newZoneDesc) return;
    addRiskZone({
      name: newZoneName,
      riskLevel: newZoneRisk,
      coordinates: { lat: parseFloat(newZoneLat), lng: parseFloat(newZoneLng) },
      radius: newZoneRadius,
      description: newZoneDesc
    });
    setIsAddZoneOpen(false);
    // Reset Form
    setNewZoneName('');
    setNewZoneRisk('Caution');
    setNewZoneRadius(200);
    setNewZoneDesc('');
  };

  const handleEditZoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingZone) return;
    editRiskZone(editingZone.id, {
      name: editingZone.name,
      riskLevel: editingZone.riskLevel,
      coordinates: editingZone.coordinates,
      radius: editingZone.radius,
      description: editingZone.description
    });
    setEditingZone(null);
  };

  const handleToggleZone = (id: string) => {
    // Geofences are mock controlled via status. We can represent status in audit.
    const target = riskZones.find(z => z.id === id);
    addAuditLog('Geofence Status Toggled', 'RiskZone', 'admin@safetour.ai', `Status toggled for zone: ${target?.name}`);
  };

  // Analytics helper charts data
  const severityChartData = [
    { severity: 'CRITICAL', count: 12, fill: '#ef4444' },
    { severity: 'HIGH', count: 28, fill: '#f97316' },
    { severity: 'MEDIUM', count: 42, fill: '#eab308' },
    { severity: 'LOW', count: 18, fill: '#3b82f6' }
  ];

  const locationChartData = [
    { area: 'Trevi Fountain', incidents: 34 },
    { area: 'Colosseum Area', incidents: 12 },
    { area: 'Spanish Steps', incidents: 21 },
    { area: 'Esquilino Corridor', incidents: 48 },
    { area: 'Vatican Plaza', incidents: 4 }
  ];

  const responseTrendsData = [
    { day: 'Mon', responseTime: 5.2 },
    { day: 'Tue', responseTime: 4.8 },
    { day: 'Wed', responseTime: 4.2 },
    { day: 'Thu', responseTime: 3.9 },
    { day: 'Fri', responseTime: 3.5 },
    { day: 'Sat', responseTime: 3.2 },
    { day: 'Sun', responseTime: 2.8 }
  ];

  const riskZoneDistributionData = [
    { name: 'DANGER (RED)', value: riskZones.filter(z => z.riskLevel === 'Danger').length, color: '#ef4444' },
    { name: 'CAUTION (YELLOW)', value: riskZones.filter(z => z.riskLevel === 'Caution').length, color: '#eab308' },
    { name: 'SAFE (GREEN)', value: riskZones.filter(z => z.riskLevel === 'Safe').length, color: '#10b981' }
  ];

  // Incident state mappings for prototype
  const getSeverityColor = (sev: string) => {
    switch (sev.toUpperCase()) {
      case 'CRITICAL': return 'bg-red-500/10 border-red-500/25 text-red-400';
      case 'HIGH': return 'bg-orange-500/10 border-orange-500/25 text-orange-400';
      case 'MEDIUM': return 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400';
      default: return 'bg-blue-500/10 border-blue-500/25 text-blue-400';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'NEW': return 'bg-red-500/10 text-red-400';
      case 'ACKNOWLEDGED': return 'bg-yellow-500/10 text-yellow-400';
      case 'DISPATCHED': return 'bg-blue-500/10 text-blue-400';
      default: return 'bg-emerald-500/10 text-emerald-400';
    }
  };

  // Filter computations
  const filteredUsers = [
    ...tourists.map(t => ({
      id: t.id,
      name: t.name,
      email: t.email,
      role: 'TOURIST',
      status: t.activeStatus === 'Active' ? 'Active' : 'Deactivated',
      lastActive: t.lastSeen,
      avatar: t.avatar,
      raw: t
    })),
    ...authorities.map(a => ({
      id: a.id,
      name: a.name,
      email: a.name.toLowerCase().replace(' ', '.') + '@safetour.ai',
      role: 'AUTHORITY',
      status: a.status === 'Active' ? 'Active' : 'Deactivated',
      lastActive: '10 mins ago',
      avatar: a.avatar,
      raw: a
    })),
    {
      id: 'A999',
      name: 'Global Administrator',
      email: 'admin@safetour.ai',
      role: 'ADMIN',
      status: 'Active',
      lastActive: 'Just now',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      raw: null
    }
  ].filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
                          u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    const matchesStatus = userStatusFilter === 'all' || u.status === userStatusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const filteredAuthoritiesList = authorities.map(a => ({
    id: a.id,
    name: a.name,
    department: a.role,
    location: a.zone,
    status: a.status === 'Active' ? 'Active' : 'Suspended',
    activeCases: a.status === 'Active' ? Math.floor(Math.random() * 3) : 0,
    avatar: a.avatar,
    raw: a
  })).filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(authSearch.toLowerCase()) || 
                          a.department.toLowerCase().includes(authSearch.toLowerCase());
    const matchesStatus = authStatusFilter === 'all' || a.status === authStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredZonesList = riskZones.filter(z => {
    const matchesSearch = z.name.toLowerCase().includes(zoneSearch.toLowerCase()) || 
                          z.description.toLowerCase().includes(zoneSearch.toLowerCase());
    const matchesRisk = zoneRiskFilter === 'all' || z.riskLevel === zoneRiskFilter;
    return matchesSearch && matchesRisk;
  });

  const mockIncidents = incidents.map((i, idx) => ({
    ...i,
    severity: idx % 3 === 0 ? 'CRITICAL' : idx % 3 === 1 ? 'HIGH' : 'MEDIUM',
    blockchainVerification: 'VERIFIED ✓'
  }));

  const filteredIncidentsList = mockIncidents.filter(i => {
    const matchesSeverity = incidentSeverityFilter === 'all' || i.severity === incidentSeverityFilter;
    const matchesStatus = incidentStatusFilter === 'all' || i.status.toUpperCase() === incidentStatusFilter;
    return matchesSeverity && matchesStatus;
  });

  const getCardThemeClass = () => {
    switch (themeMode) {
      case 'Glassmorphic': return 'glass-card text-slate-100 border border-slate-800/80 bg-slate-900/40';
      case 'Modern': return 'bg-slate-900 border border-slate-850 text-slate-100 shadow-xl';
      case 'Minimal': return 'bg-slate-950 border border-slate-900 text-slate-200';
      case 'Professional': return 'bg-slate-900/90 border border-slate-800/80 text-white shadow-2xl';
      default: return 'glass-card';
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 min-h-screen text-slate-100 font-sans">
      
      {/* 1. TOP BAR */}
      <header className="bg-slate-900/60 border-b border-slate-850 px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-2 rounded-xl">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-md font-black tracking-tight text-white flex items-center gap-2">
              SafeTour AI
              <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded font-bold font-mono">
                Admin Console
              </span>
            </h1>
            <p className="text-xs text-slate-400">Security Parameters, Tamper-Proof Audit logs, and Geofence Boundaries</p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-850">
            <Layers className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            <span className="text-[10px] text-slate-400 font-mono">Polygon: #192,845</span>
          </div>

          <div className="h-8 w-px bg-slate-800"></div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-slate-300 font-black">System Administrator</div>
              <div className="text-[9px] text-slate-500 font-mono">admin@safetour.ai</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-slate-200">
              AD
            </div>
            {onLogout && (
              <button 
                onClick={onLogout}
                className="p-2 bg-slate-850 border border-slate-800 hover:border-red-500 hover:text-red-400 rounded-xl transition-all cursor-pointer text-slate-400"
                title="Logout Session"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. SIDEBAR AND MAIN CONTENT */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
        
        {/* Left Sidebar Menu */}
        <aside className="lg:col-span-2 flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'overview' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Compass className="w-4 h-4 font-bold" /> Overview
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'users' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" /> Users
          </button>

          <button
            onClick={() => setActiveTab('authorities')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'authorities' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Radio className="w-4 h-4" /> Authorities
          </button>

          <button
            onClick={() => setActiveTab('zones')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'zones' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-4 h-4" /> Risk Geofences
          </button>

          <button
            onClick={() => setActiveTab('incidents')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'incidents' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4" /> Incidents
          </button>

          <button
            onClick={() => setActiveTab('risk-engine')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'risk-engine' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-4 h-4" /> AI Risk Engine
          </button>

          <button
            onClick={() => setActiveTab('blockchain')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'blockchain' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" /> Blockchain
          </button>

          <button
            onClick={() => setActiveTab('monitoring')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'monitoring' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" /> System Monitor
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'analytics' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" /> Analytics
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'logs' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" /> Audit Logs
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full text-left py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
              activeTab === 'settings' 
                ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' 
                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" /> Settings
          </button>
        </aside>

        {/* Content Panel */}
        <main className="lg:col-span-10 space-y-6 overflow-y-auto max-h-[calc(100vh-120px)] pr-2">
          
          {/* ==================================================
              1. SYSTEM OVERVIEW
              ================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Total Tourists</span>
                  <div className="text-2xl font-black text-white mt-1">{totalTouristsCount}</div>
                  <span className="text-[9px] text-blue-400 mt-2 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Profiles</span>
                </div>

                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Active Authorities</span>
                  <div className="text-2xl font-black text-indigo-400 mt-1">{activeAuthoritiesCount}</div>
                  <span className="text-[9px] text-indigo-400 mt-2 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Personnel</span>
                </div>

                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">Active Incidents</span>
                  <div className="text-2xl font-black text-amber-500 mt-1">{activeIncidentsCount}</div>
                  <span className="text-[9px] text-amber-500 mt-2 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Active</span>
                </div>

                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">High-Risk Zones</span>
                  <div className="text-2xl font-black text-red-500 mt-1">{highRiskZonesCount}</div>
                  <span className="text-[9px] text-red-400 mt-2 flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5" /> Danger geofences</span>
                </div>

                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">SOS Alerts</span>
                  <div className={`text-2xl font-black mt-1 ${activeSosCount > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}>{activeSosCount}</div>
                  <span className="text-[9px] text-red-400 mt-2 flex items-center gap-1"><Radio className="w-3.5 h-3.5" /> Emergency</span>
                </div>

                <div className="bg-slate-900/45 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <span className="text-[10px] text-slate-500 uppercase font-bold font-mono">System Status</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1">ONLINE</div>
                  <span className="text-[9px] text-emerald-500 mt-2 flex items-center gap-1"><Activity className="w-3.5 h-3.5" /> Status OK</span>
                </div>
              </div>

              {/* Service API table overview */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                
                <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4`}>
                  <h3 className="text-sm font-black text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-400" /> API / Cloud Services Monitor
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
                      <span className="text-xs font-bold text-slate-300">Google Maps API</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-black font-mono">ONLINE</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
                      <span className="text-xs font-bold text-slate-300">OpenWeather API</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-black font-mono">ONLINE</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
                      <span className="text-xs font-bold text-slate-300">Gemini Risk Assessment AI</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-black font-mono">ONLINE</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
                      <span className="text-xs font-bold text-slate-300">Polygon Blockchain Oracle</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-black font-mono">ONLINE</span>
                    </div>
                    <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-slate-850/60">
                      <span className="text-xs font-bold text-slate-300">PostgreSQL Cloud DB</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded font-black font-mono">ONLINE</span>
                    </div>
                  </div>
                </div>

                <div className={`p-5 rounded-2xl ${getCardThemeClass()} flex flex-col justify-between`}>
                  <div>
                    <h3 className="text-sm font-black text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
                      <Radio className="w-4 h-4 text-emerald-400" /> Recent Emergency Dispatches
                    </h3>
                    <div className="space-y-3 mt-3">
                      {sosRequests.slice(0, 3).map(sos => (
                        <div key={sos.id} className="bg-slate-950/30 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                            <span className="font-bold text-slate-200">{sos.touristName}</span>
                          </div>
                          <span className="font-mono text-slate-400 text-[10px]">{sos.location.address}</span>
                          <span className="text-[10px] text-amber-500 font-bold font-mono">{sos.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-3.5 rounded-xl border border-slate-850/60 mt-4 text-[11px] text-slate-400 font-mono">
                    [ORACLE] Digital Passport cryptographically validated on block #192,845
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================================================
              2. USER MANAGEMENT
              ================================================== */}
          {activeTab === 'users' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 border-b border-slate-850 pb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" /> Platform User Manager
                  </h2>
                  <p className="text-xs text-slate-400">Activate or deactivate user profiles, toggle status parameters, and shift roles.</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <Search className="w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search users..." 
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="bg-transparent outline-none border-none text-slate-200 w-32" 
                    />
                  </div>

                  <select 
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-350"
                  >
                    <option value="all">All Roles</option>
                    <option value="TOURIST">Tourist</option>
                    <option value="AUTHORITY">Authority</option>
                    <option value="ADMIN">Admin</option>
                  </select>

                  <select 
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-355"
                  >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Deactivated">Deactivated</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold font-mono">
                      <th className="py-2.5 px-2">Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last Active</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(user => (
                      <tr key={user.id} className="border-b border-slate-850/60 hover:bg-slate-900/10">
                        <td className="py-3 px-2 flex items-center gap-2.5">
                          <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-lg object-cover" />
                          <span className="font-bold text-slate-200">{user.name}</span>
                        </td>
                        <td className="font-mono text-slate-400 text-[11px]">{user.email}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                            user.role === 'ADMIN' ? 'bg-red-500/10 border-red-500/25 text-red-400' :
                            user.role === 'AUTHORITY' ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400' :
                            'bg-blue-500/10 border-blue-500/25 text-blue-400'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                            user.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                            {user.status}
                          </span>
                        </td>
                        <td className="text-slate-500 font-mono text-[10px]">{user.lastActive}</td>
                        <td className="text-right py-3 space-x-1">
                          <button
                            onClick={() => setInspectedUser(user.raw)}
                            disabled={!user.raw}
                            className="p-1.5 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Inspect Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          
                          <button
                            onClick={() => handleActivateUser(user.id, user.role)}
                            disabled={user.role === 'ADMIN'}
                            className={`px-2 py-1 text-[10px] font-bold rounded-lg border cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                              user.status === 'Active' 
                                ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' 
                                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white'
                            }`}
                          >
                            {user.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>

                          <select
                            disabled={user.role === 'ADMIN'}
                            value={user.role}
                            onChange={(e) => handleChangeRole(user.id, user.role, e.target.value)}
                            className="bg-slate-950 border border-slate-850 text-[10px] py-1 px-1.5 rounded-lg text-slate-350 outline-none cursor-pointer disabled:opacity-30"
                          >
                            <option value="TOURIST">TOURIST</option>
                            <option value="AUTHORITY">AUTHORITY</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">No matching user records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* User details modal */}
              {inspectedUser && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative space-y-4">
                    <button 
                      onClick={() => setInspectedUser(null)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer border-none bg-transparent"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2 border-b border-slate-850 pb-2">
                      <Users className="w-4 h-4 text-blue-500" /> Inspected Profile Card
                    </h3>
                    <div className="flex gap-4 items-center">
                      <img src={inspectedUser.avatar} alt="avatar" className="w-12 h-12 rounded-xl object-cover border border-slate-700" />
                      <div>
                        <h4 className="font-bold text-slate-200">{inspectedUser.name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {inspectedUser.id}</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2 text-xs font-mono">
                      {('passportNo' in inspectedUser) ? (
                        <>
                          <div className="flex justify-between"><span>Passport Number:</span><span className="text-slate-300">{inspectedUser.passportNo}</span></div>
                          <div className="flex justify-between"><span>Nationality:</span><span className="text-slate-300">{inspectedUser.nationality}</span></div>
                          <div className="flex justify-between"><span>Visa Check status:</span><span className="text-emerald-400">{inspectedUser.visaStatus}</span></div>
                          <div className="flex justify-between"><span>Blockchain Hash Log:</span><span className="text-slate-500">0x8f3c...b291</span></div>
                          <div className="flex justify-between"><span>Blood Group Type:</span><span className="text-red-400 font-bold">{inspectedUser.bloodGroup}</span></div>
                          <div className="flex justify-between"><span>Insurance Policy:</span><span className="text-slate-300 text-[10px]">{inspectedUser.insurancePolicy}</span></div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between"><span>Badge Reference:</span><span className="text-slate-300">{inspectedUser.badgeNumber}</span></div>
                          <div className="flex justify-between"><span>Role:</span><span className="text-slate-300">{inspectedUser.role}</span></div>
                          <div className="flex justify-between"><span>Active Zone:</span><span className="text-slate-300">{inspectedUser.zone}</span></div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ==================================================
              3. AUTHORITY MANAGEMENT
              ================================================== */}
          {activeTab === 'authorities' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 border-b border-slate-850 pb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" /> SafeTour Authorities & Police
                  </h2>
                  <p className="text-xs text-slate-400">Track responder squad locations, suspend badge access, and allocate duty patrols.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <Search className="w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search officers..." 
                      value={authSearch}
                      onChange={(e) => setAuthSearch(e.target.value)}
                      className="bg-transparent outline-none border-none text-slate-200 w-32" 
                    />
                  </div>

                  <select 
                    value={authStatusFilter}
                    onChange={(e) => setAuthStatusFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-350"
                  >
                    <option value="all">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold font-mono">
                      <th className="py-2.5 px-2">Authority Name</th>
                      <th>Department / Duty</th>
                      <th>Precinct Location</th>
                      <th>Active Cases</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAuthoritiesList.map(auth => (
                      <tr key={auth.id} className="border-b border-slate-850/60 hover:bg-slate-900/10">
                        <td className="py-3 px-2 flex items-center gap-2.5">
                          <img src={auth.avatar} alt="avatar" className="w-8 h-8 rounded-lg object-cover" />
                          <div>
                            <div className="font-bold text-slate-200">{auth.name}</div>
                            <div className="text-[9px] text-slate-550 font-mono">ID: {auth.id}</div>
                          </div>
                        </td>
                        <td className="font-semibold text-slate-300">{auth.department}</td>
                        <td className="font-mono text-slate-400">{auth.location}</td>
                        <td className="font-mono font-bold text-slate-200">{auth.activeCases}</td>
                        <td>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                            auth.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${auth.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                            {auth.status}
                          </span>
                        </td>
                        <td className="text-right py-3 space-x-1.5">
                          <button
                            onClick={() => setInspectedAuthority(auth.raw)}
                            className="p-1.5 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleSuspendAuthority(auth.id)}
                            className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border cursor-pointer ${
                              auth.status === 'Active' 
                                ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' 
                                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white'
                            }`}
                          >
                            {auth.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Inspected Authority Details Modal */}
              {inspectedAuthority && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative space-y-4">
                    <button 
                      onClick={() => setInspectedAuthority(null)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer border-none bg-transparent"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <h3 className="text-sm font-black text-slate-100 flex items-center gap-2 border-b border-slate-850 pb-2">
                      <ShieldCheck className="w-4 h-4 text-indigo-400" /> Responding Officer Profile
                    </h3>
                    <div className="flex gap-4 items-center">
                      <img src={inspectedAuthority.avatar} alt="avatar" className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-bold text-slate-200">{inspectedAuthority.name}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">Badge ID: {inspectedAuthority.badgeNumber}</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2 text-xs font-mono">
                      <div className="flex justify-between"><span>Assigned Duty Region:</span><span className="text-slate-300">{inspectedAuthority.zone}</span></div>
                      <div className="flex justify-between"><span>Duty Station:</span><span className="text-slate-300">{inspectedAuthority.role}</span></div>
                      <div className="flex justify-between"><span>Pre-authorized status:</span><span className="text-emerald-400">{inspectedAuthority.status}</span></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================
              4. RISK GEOFENCES
              ================================================== */}
          {activeTab === 'zones' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 border-b border-slate-850 pb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-blue-500" /> Risk Geofence Configuration
                  </h2>
                  <p className="text-xs text-slate-400">Configure safe geofences, pickpocket hotspots, or restrict danger zones.</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs">
                    <Search className="w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      placeholder="Search zones..." 
                      value={zoneSearch}
                      onChange={(e) => setZoneSearch(e.target.value)}
                      className="bg-transparent outline-none border-none text-slate-200 w-32" 
                    />
                  </div>

                  <select 
                    value={zoneRiskFilter}
                    onChange={(e) => setZoneRiskFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-350"
                  >
                    <option value="all">All Risks</option>
                    <option value="Safe">Safe</option>
                    <option value="Caution">Caution</option>
                    <option value="Danger">Danger</option>
                  </select>

                  <button
                    onClick={() => setIsAddZoneOpen(true)}
                    className="flex items-center gap-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-xs font-bold text-white transition-all cursor-pointer border-none"
                  >
                    <Plus className="w-4 h-4" /> Add Zone
                  </button>
                </div>
              </div>

              {/* Grid zones list */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredZonesList.map(zone => (
                  <div key={zone.id} className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl flex flex-col justify-between hover:border-slate-800 transition-all space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-[9px] text-slate-500 font-bold">Zone ID: {zone.id}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                          zone.riskLevel === 'Safe' ? 'bg-emerald-500/10 text-emerald-400' :
                          zone.riskLevel === 'Caution' ? 'bg-yellow-500/10 text-yellow-400' :
                          'bg-red-500/10 text-red-400'
                        }`}>
                          {zone.riskLevel}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-200 text-sm">{zone.name}</h4>
                      <p className="text-xs text-slate-400 leading-normal">{zone.description}</p>
                    </div>

                    <div className="border-t border-slate-850 pt-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <div>
                        <div>Coord: {zone.coordinates.lat}, {zone.coordinates.lng}</div>
                        <div>Radius: {zone.radius} meters</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditingZone(zone)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-850 rounded-lg cursor-pointer border border-slate-800"
                        >
                          <Edit className="w-3.5 h-3.5 text-blue-400" />
                        </button>
                        <button
                          onClick={() => removeRiskZone(zone.id)}
                          className="p-1.5 bg-slate-900 hover:bg-red-500/10 rounded-lg cursor-pointer border border-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-500" />
                        </button>
                        <button
                          onClick={() => handleToggleZone(zone.id)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-850 rounded-lg cursor-pointer border border-slate-800"
                          title="Toggle active"
                        >
                          <Power className="w-3.5 h-3.5 text-emerald-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add geofence zone */}
              {isAddZoneOpen && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative">
                    <button 
                      onClick={() => setIsAddZoneOpen(false)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer border-none bg-transparent"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    
                    <form onSubmit={handleCreateZoneSubmit} className="space-y-4 text-xs">
                      <h3 className="text-sm font-black text-slate-100 mb-2">Add Risk Geofence</h3>
                      
                      <div className="space-y-1">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Zone Name</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Colosseum East Corner"
                          value={newZoneName}
                          onChange={(e) => setNewZoneName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200" 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Risk level type</label>
                          <select 
                            value={newZoneRisk}
                            onChange={(e) => setNewZoneRisk(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-300"
                          >
                            <option value="Safe">Safe Zone (Green)</option>
                            <option value="Caution">Caution Zone (Yellow)</option>
                            <option value="Danger">Danger Zone (Red)</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Radius (meters)</label>
                          <input 
                            type="number" 
                            required
                            min={50}
                            max={1000}
                            value={newZoneRadius}
                            onChange={(e) => setNewZoneRadius(parseInt(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200 font-mono" 
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Latitude</label>
                          <input 
                            type="text" 
                            required
                            value={newZoneLat}
                            onChange={(e) => setNewZoneLat(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200 font-mono" 
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Longitude</label>
                          <input 
                            type="text" 
                            required
                            value={newZoneLng}
                            onChange={(e) => setNewZoneLng(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200 font-mono" 
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Zone Warnings Description</label>
                        <textarea 
                          rows={3}
                          required
                          value={newZoneDesc}
                          onChange={(e) => setNewZoneDesc(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200" 
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all cursor-pointer border-none shadow-md"
                      >
                        Create boundary
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* Edit geofence zone */}
              {editingZone && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative">
                    <button 
                      onClick={() => setEditingZone(null)}
                      className="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer border-none bg-transparent"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    
                    <form onSubmit={handleEditZoneSubmit} className="space-y-4 text-xs">
                      <h3 className="text-sm font-black text-slate-100 mb-2">Edit Geofence Boundary</h3>
                      
                      <div className="space-y-1">
                        <label className="block text-[9px] uppercase font-bold text-slate-400">Zone Name</label>
                        <input 
                          type="text" 
                          required
                          value={editingZone.name}
                          onChange={(e) => setEditingZone({ ...editingZone, name: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200 font-semibold" 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Risk level type</label>
                          <select 
                            value={editingZone.riskLevel}
                            onChange={(e) => setEditingZone({ ...editingZone, riskLevel: e.target.value as any })}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-300 font-semibold"
                          >
                            <option value="Safe">Safe Zone (Green)</option>
                            <option value="Caution">Caution Zone (Yellow)</option>
                            <option value="Danger">Danger Zone (Red)</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[9px] uppercase font-bold text-slate-400">Radius (meters)</label>
                          <input 
                            type="number" 
                            required
                            min={50}
                            max={1000}
                            value={editingZone.radius}
                            onChange={(e) => setEditingZone({ ...editingZone, radius: parseInt(e.target.value) })}
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none text-slate-200 font-mono" 
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all cursor-pointer border-none shadow-md"
                      >
                        Save Configuration
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================================================
              5. INCIDENT MANAGEMENT
              ================================================== */}
          {activeTab === 'incidents' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 border-b border-slate-850 pb-4">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" /> Platform Incidents Ledger
                  </h2>
                  <p className="text-xs text-slate-400">View citizen reports, verify coordinates on-chain, and check severity tags.</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select 
                    value={incidentSeverityFilter}
                    onChange={(e) => setIncidentSeverityFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-350"
                  >
                    <option value="all">All Severities</option>
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LOW">LOW</option>
                  </select>

                  <select 
                    value={incidentStatusFilter}
                    onChange={(e) => setIncidentStatusFilter(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 text-xs px-3 py-2 rounded-xl outline-none font-semibold text-slate-355"
                  >
                    <option value="all">All Status</option>
                    <option value="NEW">NEW</option>
                    <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
                    <option value="DISPATCHED">DISPATCHED</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold font-mono">
                      <th className="py-2.5 px-2">Incident ID</th>
                      <th>Tourist</th>
                      <th>Location Area</th>
                      <th>Type</th>
                      <th>Severity</th>
                      <th>Timestamp</th>
                      <th>Status</th>
                      <th className="text-right">Audit status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIncidentsList.map(inc => (
                      <tr key={inc.id} className="border-b border-slate-850/60 hover:bg-slate-900/10 text-slate-300">
                        <td className="py-3 px-2 font-mono font-bold text-slate-450">{inc.id}</td>
                        <td className="font-bold text-slate-100">{inc.touristName}</td>
                        <td className="font-mono text-slate-400 text-[10.5px] max-w-xs truncate">{inc.gps.address}</td>
                        <td className="font-bold text-slate-350">{inc.category}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getSeverityColor(inc.severity)}`}>
                            {inc.severity}
                          </span>
                        </td>
                        <td className="font-mono text-slate-500 text-[10px]">{new Date(inc.timestamp).toLocaleString()}</td>
                        <td>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getStatusColor(inc.status)}`}>
                            {inc.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="text-right py-3 font-mono font-bold text-purple-400 text-[10.5px]">
                          {inc.blockchainVerification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================
              6. AI RISK ENGINE
              ================================================== */}
          {activeTab === 'risk-engine' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-6 animate-fade-in`}>
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" /> AI Risk Engine Config — Prototype
                  </h2>
                  <p className="text-xs text-slate-400">Modify dynamic threat weights evaluated by neural assessment networks.</p>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded font-black font-mono">
                  RISK ENGINE: ACTIVE
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                
                {/* Weight controls */}
                <div className="space-y-4 bg-slate-950 p-4.5 rounded-xl border border-slate-850">
                  <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Predictive Impact Weights</h3>
                  
                  <div className="space-y-3.5">
                    <div className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-400">Crime History Weight</span>
                        <span className="text-blue-400">{aiWeights.crimeHistory}%</span>
                      </div>
                      <input 
                        type="range" min={0} max={100} value={aiWeights.crimeHistory}
                        onChange={(e) => handleWeightChange('crimeHistory', parseInt(e.target.value))}
                        className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer border-none" 
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-400">OpenWeather Risk Weight</span>
                        <span className="text-blue-400">{aiWeights.weather}%</span>
                      </div>
                      <input 
                        type="range" min={0} max={100} value={aiWeights.weather}
                        onChange={(e) => handleWeightChange('weather', parseInt(e.target.value))}
                        className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer border-none" 
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-400">Time of Day (Night/Morning) Index</span>
                        <span className="text-blue-400">{aiWeights.timeOfDay}%</span>
                      </div>
                      <input 
                        type="range" min={0} max={100} value={aiWeights.timeOfDay}
                        onChange={(e) => handleWeightChange('timeOfDay', parseInt(e.target.value))}
                        className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer border-none" 
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-400">Crowd Density Weight</span>
                        <span className="text-blue-400">{aiWeights.crowdDensity}%</span>
                      </div>
                      <input 
                        type="range" min={0} max={100} value={aiWeights.crowdDensity}
                        onChange={(e) => handleWeightChange('crowdDensity', parseInt(e.target.value))}
                        className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer border-none" 
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-400">Geofence Location Weight</span>
                        <span className="text-blue-400">{aiWeights.locationRisk}%</span>
                      </div>
                      <input 
                        type="range" min={0} max={100} value={aiWeights.locationRisk}
                        onChange={(e) => handleWeightChange('locationRisk', parseInt(e.target.value))}
                        className="w-full accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer border-none" 
                      />
                    </div>
                  </div>
                </div>

                {/* Details info */}
                <div className="space-y-4 flex flex-col justify-between">
                  <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3 font-mono text-[10px]">
                    <h4 className="text-slate-300 font-bold uppercase tracking-wider text-xs font-sans">Telemetry Parameters Log</h4>
                    <div className="space-y-1.5 text-slate-400">
                      <div>[SYSTEM] API models ready. Listening to incoming device telemetry.</div>
                      <div>[ENGINE] Calculating safety score for Sarah Connor...</div>
                      <div>[PREDICTOR] Dynamic safety score: {tourists[0]?.safetyScore}%</div>
                    </div>
                  </div>

                  <div className="bg-blue-600/5 border border-blue-500/25 p-4 rounded-xl space-y-1.5 leading-relaxed text-slate-350">
                    <span className="font-bold text-blue-400 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Prototype Controller Note</span>
                    <p>These controls simulate model threshold parameters. In prototype mode, adjustments immediately tweak traveler safety scores to simulate threat elevations.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================
              7. BLOCKCHAIN
              ================================================== */}
          {activeTab === 'blockchain' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-purple-400" /> Blockchain Verification — Prototype
                  </h2>
                  <p className="text-xs text-slate-400">Cryptographic audit log of tourist passports, Schengen visas, and emergency logs.</p>
                </div>
                
                <span className="text-[10px] text-purple-400 border border-purple-500/20 bg-purple-500/5 px-2.5 py-0.5 rounded font-black font-mono">
                  Polygon Network active
                </span>
              </div>

              {/* Verification logs table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold">
                      <th className="py-2.5 px-2">Tourist ID</th>
                      <th>Document Type</th>
                      <th>Hash</th>
                      <th>Network</th>
                      <th>Gas Fee (MATIC)</th>
                      <th className="text-right">Verification Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tourists.map(tourist => (
                      <tr key={tourist.id} className="border-b border-slate-900 text-slate-400 text-[11px]">
                        <td className="py-3 px-2 font-bold text-slate-200">{tourist.id} ({tourist.name})</td>
                        <td className="font-sans font-bold text-slate-350">Digital Passport ID</td>
                        <td className="text-[10px] text-slate-500">0x8f3c{tourist.passportNo}c4a92b</td>
                        <td>Polygon Mumbai</td>
                        <td>0.0034 MATIC</td>
                        <td className="text-right text-emerald-400 font-black">
                          {tourist.blockchainVerified ? 'VERIFIED ✓' : 'STANDBY'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================
              8. SYSTEM MONITOR
              ================================================== */}
          {activeTab === 'monitoring' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-6 animate-fade-in`}>
              <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                <div>
                  <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-400" /> Service Telemetry Monitor
                  </h2>
                  <p className="text-xs text-slate-400">View live system status endpoints and pings.</p>
                </div>
                <button
                  onClick={handleCheckServices}
                  disabled={isCheckingServices}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold text-slate-200 rounded-xl cursor-pointer disabled:opacity-40"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCheckingServices ? 'animate-spin' : ''}`} />
                  Check Services
                </button>
              </div>

              {/* Service Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 font-mono">Google Maps API</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-black flex items-center gap-1">🟢 ONLINE</span>
                    <span className="font-mono text-xs text-white font-bold">{systemApiStatus.mapsLatency} ms</span>
                  </div>
                  <span className="block text-[8px] text-slate-500 font-mono">Last Checked: 5s ago</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 font-mono">Weather API</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-black flex items-center gap-1">🟢 ONLINE</span>
                    <span className="font-mono text-xs text-white font-bold">{systemApiStatus.weatherLatency} ms</span>
                  </div>
                  <span className="block text-[8px] text-slate-500 font-mono">Last Checked: 5s ago</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 font-mono">Gemini API</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-black flex items-center gap-1">🟢 ONLINE</span>
                    <span className="font-mono text-xs text-white font-bold">{systemApiStatus.aiLatency} ms</span>
                  </div>
                  <span className="block text-[8px] text-slate-500 font-mono">Last Checked: 5s ago</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 font-mono">Polygon Mumbai</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-black flex items-center gap-1">🟢 ONLINE</span>
                    <span className="font-mono text-xs text-white font-bold">{systemApiStatus.blockchainLatency} ms</span>
                  </div>
                  <span className="block text-[8px] text-slate-500 font-mono">Last Checked: 5s ago</span>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500 font-mono">PostgreSQL Cloud</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-400 font-black flex items-center gap-1">🟢 ONLINE</span>
                    <span className="font-mono text-xs text-white font-bold">{systemApiStatus.databaseLatency} ms</span>
                  </div>
                  <span className="block text-[8px] text-slate-500 font-mono">Last Checked: 5s ago</span>
                </div>

              </div>
            </div>
          )}

          {/* ==================================================
              9. ANALYTICS
              ================================================== */}
          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 animate-fade-in">
              
              {/* Severity PieChart */}
              <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-350 tracking-wider">Incidents by Severity</h3>
                <div className="h-64 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex-1 w-full h-full min-h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={severityChartData}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={3}
                          dataKey="count"
                        >
                          {severityChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="space-y-1.5 text-xs w-full sm:w-40 font-mono">
                    {severityChartData.map((entry, index) => (
                      <div key={index} className="flex justify-between items-center border-b border-slate-850/60 pb-1">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.fill }}></span>
                          {entry.severity}
                        </span>
                        <span className="font-bold text-slate-200">{entry.count} cases</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Incidents by Location */}
              <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-350 tracking-wider font-mono">Incidents by Location</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReBarChart data={locationChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="area" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Bar dataKey="incidents" name="Reported Incidents" fill="#fbbf24" radius={[4, 4, 0, 0]} />
                    </ReBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* SOS activity over time */}
              <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-355 tracking-wider font-mono">SOS Frequency / Dispatch Speed</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <ReLineChart data={responseTrendsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      <Line type="monotone" dataKey="responseTime" name="Response Speed (s)" stroke="#3b82f6" strokeWidth={2.5} />
                    </ReLineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Risk zone distribution */}
              <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4`}>
                <h3 className="text-xs font-black uppercase text-slate-355 tracking-wider font-mono">Risk-Zone Level Distribution</h3>
                <div className="h-64 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex-1 w-full h-full min-h-[180px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={riskZoneDistributionData}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={3}
                          dataKey="value"
                        >
                          {riskZoneDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="space-y-1.5 text-xs w-full sm:w-40 font-mono">
                    {riskZoneDistributionData.map((entry, index) => (
                      <div key={index} className="flex justify-between items-center border-b border-slate-850/60 pb-1">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></span>
                          {entry.name}
                        </span>
                        <span className="font-bold text-slate-200">{entry.value} zones</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ==================================================
              10. AUDIT LOGS
              ================================================== */}
          {activeTab === 'logs' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-4 animate-fade-in`}>
              <div className="border-b border-slate-850 pb-3">
                <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" /> Platform Security Audit logs
                </h2>
                <p className="text-xs text-slate-400">Immutable timestamped logs tracking admin panel configurations and credentials checks.</p>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-mono text-slate-400">
                  <thead>
                    <tr className="border-b border-slate-850 text-slate-500 font-bold">
                      <th className="py-2.5 px-2">Timestamp</th>
                      <th>Admin/Actor</th>
                      <th>Action Event</th>
                      <th>Resource Details</th>
                      <th className="text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map(log => (
                      <tr key={log.id} className="border-b border-slate-900 hover:bg-slate-900/10 text-[11px]">
                        <td className="py-3 px-2 text-slate-500 text-[10px]">{new Date(log.timestamp).toLocaleString()}</td>
                        <td className="font-bold text-slate-350">{log.actor}</td>
                        <td className="text-slate-200">{log.action}</td>
                        <td className="max-w-xs truncate text-[10.5px] text-slate-400" title={log.details}>{log.details}</td>
                        <td className="text-right text-emerald-400 font-bold">SUCCESS</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================================================
              11. SETTINGS
              ================================================== */}
          {activeTab === 'settings' && (
            <div className={`p-5 rounded-2xl ${getCardThemeClass()} space-y-6 animate-fade-in`}>
              
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-500" /> Settings Center
                </h2>
                <p className="text-xs text-slate-400 font-medium">Modify administrative visual interfaces and permission protocols.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                
                {/* Admin Profile */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Admin Profile</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="block text-[10px] text-slate-500 uppercase font-black font-mono">Role ID</span>
                      <span className="px-2.5 py-1 bg-red-500/10 border border-red-500/25 text-red-400 rounded-lg font-mono font-bold inline-block mt-1">
                        SUPER_ADMINISTRATOR
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500 uppercase font-black font-mono">Admin Email Address</span>
                      <span className="font-mono text-slate-300 font-bold block mt-1">admin@safetour.ai</span>
                    </div>
                  </div>
                </div>

                {/* Security settings */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-850 space-y-3">
                  <h3 className="text-xs font-black uppercase text-slate-355 tracking-wider">Security Settings</h3>
                  <div className="space-y-1.5 font-mono text-[10px] text-slate-450">
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span>Decryption MFA keys:</span>
                      <span className="text-emerald-400 font-bold">Polygon Wallet Handshake</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-900 pb-1">
                      <span>Access level:</span>
                      <span className="text-red-400 font-bold">Root Master Control</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Audit logging:</span>
                      <span className="text-emerald-500">Active Node syncing</span>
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
