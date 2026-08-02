import React, { useState, useEffect, useRef } from 'react';
import { 
  useAppState 
} from '../../context/AppStateContext';
import type { IncidentReport } from '../../context/AppStateContext';
import { GoogleRouteMap } from '../shared/GoogleRouteMap';
import { 
  Shield, ShieldAlert, Navigation, 
  MapPin, CloudSun, AlertTriangle, MessageSquare, Wallet, 
  Send, Image as ImageIcon, 
  Video, CheckCircle2, X, Radio, 
  Volume2, ShieldCheck, Sliders
} from 'lucide-react';

export const TouristLayout: React.FC = () => {
  const { 
    tourists,
    currentUser, 
    simulatedZone, 
    setSimulatedZone,
    safetyModes,
    toggleSafetyMode,
    simulatedRiskParams, 
    setSimulatedRiskParams,
    triggerSOS, 
    cancelSOS,
    sosRequests,
    reportIncident,
    alerts,
    timelineItems,
    appLanguage,
    setAppLanguage,
    verifyTouristIdentity
  } = useAppState();

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // Interactive UI states
  const [chatMessages, setChatMessages] = useState<Array<{sender: 'user' | 'bot', text: string, time: string}>>([
    { sender: 'bot', text: "Hello Sarah! I am your SafeTour AI assistant. I can translate, display local scams, convert currency, or offer health advice.", time: '12:00 PM' }
  ]);
  const [chatInput, setChatInput] = useState('');
  
  // SOS countdown states
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const countdownTimer = useRef<any>(null);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [emergencyChatMsg, setEmergencyChatMsg] = useState('');
  const [emergencyChatLogs, setEmergencyChatLogs] = useState<Array<{sender: 'tourist' | 'dispatcher', text: string}>>([
    { sender: 'dispatcher', text: 'Sarah, we have received your SOS coordinates. Responders have been dispatched. Are you in a secure area?' }
  ]);

  // Map overlays
  const [mapLayer, setMapLayer] = useState<'normal' | 'crime' | 'flood' | 'police' | 'hospitals' | 'services'>('normal');
  const [routeType, setRouteType] = useState<'safest' | 'fastest' | null>(null);
  const [destinationSearch, setDestinationSearch] = useState('');
  
  // Incident Form state
  const [incidentCategory, setIncidentCategory] = useState<IncidentReport['category']>('Theft');
  const [incidentDesc, setIncidentDesc] = useState('');
  const [incidentImage, setIncidentImage] = useState<string | null>(null);
  const [incidentVoiceMock, setIncidentVoiceMock] = useState(false);
  const [incidentSubmitted, setIncidentSubmitted] = useState(false);

  // Chatbot helpers
  const [converterBase, setConverterBase] = useState('USD');
  const [converterAmt, setConverterAmt] = useState('100');
  
  // Audio Speech Synthesizer
  const playVoiceMessage = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.lang = appLanguage === 'Spanish' ? 'es-ES' : 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.log('Voice synthesis failed', e);
    }
  };

  const playBuzzerSound = (freq = 880, duration = 0.3) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sawtooth';
      oscillator.frequency.value = freq;
      gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.log('Buzzer sound failed', e);
    }
  };

  // Trigger geofence warnings
  useEffect(() => {
    if (simulatedZone === 'Warning') {
      playBuzzerSound(440, 0.4);
      playVoiceMessage("Caution: Stay Alert. Entering Warning Zone.");
    } else if (simulatedZone === 'Danger') {
      playBuzzerSound(880, 0.6);
      playVoiceMessage("High Risk Danger Zone Entered. Seeking Emergency Relocation Path.");
      setActiveTab('geofencing'); // Auto-switch tab to alert tourist immediately!
    }
  }, [simulatedZone]);

  // SOS Countdown logic
  const handleSOSClick = () => {
    if (isSOSActive) {
      setIsSOSActive(false);
      // Cancel SOS in context
      const activeSOS = sosRequests.find(s => s.touristId === currentUser?.id);
      if (activeSOS) {
        cancelSOS(activeSOS.id);
      }
      return;
    }
    setSosCountdown(3);
  };

  useEffect(() => {
    if (sosCountdown === null) return;
    if (sosCountdown > 0) {
      playBuzzerSound(600, 0.15);
      countdownTimer.current = setTimeout(() => {
        setSosCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else {
      setSosCountdown(null);
      setIsSOSActive(true);
      triggerSOS("Active Tourist SOS - Emergency assistance requested.", "");
      playVoiceMessage("SOS Broadcaster engaged. Dispatching global positioning hashes.");
      setActiveTab('sos'); // Switch view to SOS detail logs
    }
    return () => {
      if (countdownTimer.current) clearTimeout(countdownTimer.current);
    };
  }, [sosCountdown]);

  // Send chatbot query
  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [...prev, { sender: 'user', text: userText, time }]);
    setChatInput('');

    setTimeout(() => {
      let response = '';
      const textLower = userText.toLowerCase();
      
      const localizedTips = {
        scam: "Beware of the 'Fake friendship band' scam near the Colosseum. Street peddlers will wrap a thread around your wrist and demand €20. Simply walk away without engaging.",
        laws: "In Rome, it is illegal to eat messy food on historic monument stairs, jump in fountains, or purchase counterfeit items from street merchants. Fines reach up to €450.",
        medical: "If you need immediate pharmacy access, look for the 'Green Neon Cross' signs. The pharmacy on Via Nazionale 28 is open 24/7. Emergency ambulance dial is 118."
      };

      if (textLower.includes('scam') || textLower.includes('cheat')) {
        response = localizedTips.scam;
      } else if (textLower.includes('law') || textLower.includes('rule')) {
        response = localizedTips.laws;
      } else if (textLower.includes('medical') || textLower.includes('pharmacy') || textLower.includes('doctor')) {
        response = localizedTips.medical;
      } else if (textLower.includes('translate') || textLower.includes('how do you say')) {
        response = "Translating query: 'I need police assistance' ➔ Italian: 'Ho bisogno di assistenza della polizia'.";
      } else {
        response = "I have scanned the local tourist database. For immediate dispatch, use the sidebar SOS panel; for safety, follow the green routing path on maps.";
      }
      setChatMessages(prev => [...prev, { sender: 'bot', text: response, time }]);
    }, 1000);
  };

  // Submit incident
  const handleIncidentForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDesc.trim()) return;

    reportIncident({
      category: incidentCategory,
      description: incidentDesc,
      image: incidentImage || undefined
    });

    setIncidentSubmitted(true);
    setTimeout(() => {
      setIncidentSubmitted(false);
      setIncidentDesc('');
      setIncidentImage(null);
      setIncidentVoiceMock(false);
      setActiveTab('dashboard');
    }, 2000);
  };

  // Emergency Chat log submit
  const sendEmergencyChat = () => {
    if (!emergencyChatMsg.trim()) return;
    setEmergencyChatLogs(prev => [...prev, { sender: 'tourist', text: emergencyChatMsg.trim() }]);
    setEmergencyChatMsg('');
    setTimeout(() => {
      setEmergencyChatLogs(prev => [...prev, { sender: 'dispatcher', text: 'Officer Davis has received your message. Estimated arrival time at Colosseum coordinates: 4 minutes.' }]);
    }, 1200);
  };

  // Mock currency helper
  const getExchangeRate = () => {
    const amt = parseFloat(converterAmt) || 0;
    if (converterBase === 'USD') return (amt * 0.91).toFixed(2) + ' EUR';
    if (converterBase === 'GBP') return (amt * 1.16).toFixed(2) + ' EUR';
    if (converterBase === 'INR') return (amt * 0.011).toFixed(2) + ' EUR';
    return (amt * 0.91).toFixed(2) + ' EUR';
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row bg-slate-950 min-h-screen animate-fade-in text-slate-100">
      
      {/* Tourist Sidebar */}
      <aside className="lg:w-64 bg-slate-900/40 border-r border-slate-850 flex flex-col p-4 gap-2">
        <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-850/60 mb-4">
          <div className="relative">
            <img 
              src={currentUser?.avatar} 
              alt="Profile" 
              className="w-10 h-10 rounded-xl object-cover border border-blue-500/30" 
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-slate-900"></span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">{currentUser?.name}</h4>
            <span className="text-[9px] text-slate-400 font-mono">Passport Verified</span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('dashboard')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'dashboard' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4" /> Personal Dashboard
        </button>

        <button
          onClick={() => setActiveTab('map')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'map' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <Navigation className="w-4 h-4" /> Safe Navigation
        </button>

        <button
          onClick={() => setActiveTab('geofencing')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
            activeTab === 'geofencing' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <span className="flex items-center gap-3">
            <Radio className="w-4 h-4" /> Geofencing
          </span>
          {simulatedZone !== 'Safe' && (
            <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${simulatedZone === 'Warning' ? 'bg-yellow-500 text-slate-950 animate-pulse' : 'bg-red-500 text-white animate-vibrate'}`}>
              ALERT
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('sos')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'sos' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4" /> Emergency SOS
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'wallet' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <Wallet className="w-4 h-4" /> Blockchain Identity
        </button>

        <button
          onClick={() => setActiveTab('incidents')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'incidents' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <AlertTriangle className="w-4 h-4" /> Report Incident
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center gap-3 border ${
            activeTab === 'chat' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 font-extrabold' : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> AI Chatbot Assistant
        </button>

        {/* Dynamic SOS Panic Switcher directly in sidebar */}
        <div className="border-t border-slate-850/60 mt-auto pt-4 space-y-3">
          <button 
            onClick={handleSOSClick}
            className={`w-full py-3 rounded-xl text-xs font-black tracking-wide text-white border flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all ${
              sosCountdown !== null 
                ? 'bg-amber-600 border-amber-400 animate-pulse'
                : isSOSActive 
                ? 'bg-red-950 border-red-500/40 text-red-400 shadow-red-950/20' 
                : 'bg-red-600 border-red-400 hover:bg-red-500 shadow-red-600/10 animate-sos-pulse'
            }`}
          >
            {sosCountdown !== null ? `ALERT TRIPPING IN ${sosCountdown}...` : isSOSActive ? 'SOS ENGAGED (CANCEL)' : 'ACTIVATE SOS PANIC'}
          </button>
        </div>
      </aside>

      {/* Main dashboard content panels */}
      <main className="flex-1 p-6 overflow-y-auto space-y-6">
        
        {/* Welcome banner & Safety mode switches */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-850 pb-4">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-blue-400 font-extrabold">Tourist Console</span>
            <h2 className="text-xl font-black text-slate-100 mt-0.5">Welcome, Sarah Connor</h2>
            <p className="text-xs text-slate-400">Secure travel instance synced to Polygon Node and local Embassy</p>
          </div>

          {/* Safety mode toggles */}
          <div className="flex gap-2 items-center flex-wrap">
            <button 
              onClick={() => { toggleSafetyMode('womenSafety'); playVoiceMessage("Women safety mode active."); }}
              className={`py-1.5 px-3 rounded-full text-[10px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                safetyModes.womenSafety 
                  ? 'bg-purple-600/10 border-purple-500 text-purple-400 font-extrabold' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              👩 Women's Safety
            </button>
            <button 
              onClick={() => toggleSafetyMode('seniorSafety')}
              className={`py-1.5 px-3 rounded-full text-[10px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                safetyModes.seniorSafety 
                  ? 'bg-amber-600/10 border-amber-500 text-amber-400 font-extrabold' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              👵 Senior Mode
            </button>
            <button 
              onClick={() => toggleSafetyMode('childSafety')}
              className={`py-1.5 px-3 rounded-full text-[10px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                safetyModes.childSafety 
                  ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400 font-extrabold' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              👶 Child Safety
            </button>
          </div>
        </div>

        {/* App Screens Router */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            
            {/* Left 2 cols */}
            <div className="xl:col-span-2 space-y-6">
              
              {/* Gauges & Risk details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Gauge 1: Safety Score */}
                <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl flex flex-col items-center justify-between text-center min-h-[180px]">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Dynamic Safety Level</span>
                  
                  <div className="relative my-2 w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="48" cy="48" r="42" className="stroke-slate-800" strokeWidth="6" fill="transparent" />
                      <circle 
                        cx="48" 
                        cy="48" 
                        r="42" 
                        className={
                          currentUser?.riskLevel === 'Low' ? 'stroke-emerald-500' :
                          currentUser?.riskLevel === 'Medium' ? 'stroke-yellow-500' : 'stroke-red-500'
                        } 
                        strokeWidth="6" 
                        fill="transparent" 
                        strokeDasharray={263} 
                        strokeDashoffset={263 - (263 * (currentUser?.safetyScore || 90)) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-xl font-black text-slate-100">{currentUser?.safetyScore}%</span>
                  </div>

                  <span className="text-xs font-semibold text-slate-300">
                    {currentUser?.safetyScore && currentUser.safetyScore > 80 ? 'Status: Secure Safe Travel' : 
                     currentUser?.safetyScore && currentUser.safetyScore > 50 ? 'Status: Keep belongings secure' : 'Status: High Local Alerts'}
                  </span>
                </div>

                {/* Gauge 2: Parameter controls */}
                <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-850/60 pb-1.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI Risk Simulation</span>
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                      currentUser?.riskLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      currentUser?.riskLevel === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {currentUser?.riskLevel} Risk
                    </span>
                  </div>

                  {/* Sliders */}
                  <div className="space-y-2.5 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex justify-between font-bold text-[10px] text-slate-400">
                        <span>Crowd Density</span>
                        <span>{simulatedRiskParams.crowdDensity}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" 
                        value={simulatedRiskParams.crowdDensity}
                        onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, crowdDensity: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex justify-between font-bold text-[10px] text-slate-400">
                        <span>Crime History index</span>
                        <span>{simulatedRiskParams.crimeHistory}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" 
                        value={simulatedRiskParams.crimeHistory}
                        onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, crimeHistory: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-red-500"
                      />
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex justify-between font-bold text-[10px] text-slate-400">
                        <span>Weather Index (Storms)</span>
                        <span>{simulatedRiskParams.weatherSeverity}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="100" 
                        value={simulatedRiskParams.weatherSeverity}
                        onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, weatherSeverity: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-slate-850 rounded appearance-none cursor-pointer accent-yellow-500"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Interactive Widget Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Weather alert widget */}
                <div className="bg-slate-900/40 border border-slate-850 p-4.5 rounded-2xl flex items-center gap-3">
                  <CloudSun className="w-8 h-8 text-amber-400" />
                  <div>
                    <span className="block text-[8px] text-slate-500 uppercase font-black">Weather</span>
                    <span className="text-xs font-bold text-slate-200">26°C • Rain Warning</span>
                    <span className="block text-[9px] text-red-400 font-semibold">Thunderstorms 22:00</span>
                  </div>
                </div>

                {/* Location Widget */}
                <div className="bg-slate-900/40 border border-slate-850 p-4.5 rounded-2xl flex items-center gap-3">
                  <MapPin className="w-8 h-8 text-blue-400" />
                  <div className="overflow-hidden">
                    <span className="block text-[8px] text-slate-500 uppercase font-black">Coordinates</span>
                    <span className="text-xs font-bold text-slate-200 block truncate">{currentUser?.location.address}</span>
                    <span className="block text-[9px] text-slate-400 font-mono">lat: {currentUser?.location.lat}</span>
                  </div>
                </div>

                {/* Blockchain preview widget */}
                <div className="bg-slate-900/40 border border-slate-850 p-4.5 rounded-2xl flex items-center gap-3">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                  <div>
                    <span className="block text-[8px] text-slate-500 uppercase font-black">Blockchain Link</span>
                    <span className="text-xs font-bold text-slate-200">Polygon Mainnet</span>
                    <span className="block text-[9px] text-emerald-400 font-mono truncate max-w-[110px]">Verified KYC</span>
                  </div>
                </div>

              </div>

              {/* Assistances / Hospital & Police Lists */}
              <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-850/60 pb-2">
                  <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Nearby Safety Operations</h3>
                  <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Synced</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-2 border-r border-slate-850/60 pr-4">
                    <h4 className="font-bold text-slate-200">👮 Police Stations</h4>
                    <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                        <span>Central Police Roma</span>
                        <span className="text-blue-400">300m</span>
                      </div>
                      <p className="text-[10px] text-slate-500">Via Cavour 14 | Call: 112</p>
                    </div>
                  </div>

                  <div className="space-y-2 pl-2">
                    <h4 className="font-bold text-slate-200">🏥 Emergency Hospitals</h4>
                    <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-850 space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                        <span>San Giovanni Addolorata</span>
                        <span className="text-red-400">850m</span>
                      </div>
                      <p className="text-[10px] text-slate-500">Piazza San Giovanni 4 | ER Open 24h</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* Right sidebar details */}
            <div className="space-y-6">
              
              {/* Timeline travel agenda */}
              <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Active Travel Timeline</h3>
                
                <div className="space-y-3.5 relative pl-4 border-l border-slate-800">
                  {timelineItems.map((item) => (
                    <div key={item.id} className="relative">
                      {/* marker bullet */}
                      <span className={`absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full border border-slate-900 ${
                        item.status === 'completed' ? 'bg-blue-500' :
                        item.status === 'current' ? 'bg-emerald-500 animate-ping' : 'bg-slate-700'
                      }`}></span>
                      {item.status === 'current' && (
                        <span className="absolute -left-[20.5px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 border border-slate-900"></span>
                      )}

                      <div className="space-y-0.5 text-xs">
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-200">{item.title}</span>
                          <span className="text-[9px] text-slate-500 font-semibold">{item.date}</span>
                        </div>
                        <p className="text-[10px] text-slate-400">{item.location} • {item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Critical Advisories & advisories alerts feed */}
              <div className="bg-slate-900/40 border border-slate-850 p-5 rounded-3xl space-y-4">
                <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Recent Regional Alerts</h3>
                
                <div className="space-y-3.5">
                  {alerts.slice(0, 3).map((al) => (
                    <div key={al.id} className={`p-3 rounded-2xl border text-xs leading-normal ${
                      al.severity === 'Critical' ? 'bg-red-500/5 border-red-500/25 text-slate-200' : 'bg-yellow-500/5 border-yellow-500/25 text-slate-200'
                    }`}>
                      <div className="flex justify-between font-bold text-[9px] uppercase tracking-wider mb-1 text-slate-400">
                        <span>{al.type}</span>
                        <span>{al.time}</span>
                      </div>
                      <h4 className="font-extrabold text-slate-200">{al.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">{al.message}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {activeTab === 'map' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-4 flex flex-col justify-between min-h-[500px]">
            <div className="border-b border-slate-850 pb-3 flex flex-col sm:flex-row justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Safe Route Mapping</h2>
                <p className="text-xs text-slate-400 font-medium">Toggle safety matrices to map detours around pickpocket hotspots</p>
              </div>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Enter target landmarks..." 
                  value={destinationSearch}
                  onChange={(e) => setDestinationSearch(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-blue-500 w-full sm:w-44 text-slate-200 font-medium"
                />
                <button 
                  onClick={() => { playVoiceMessage("Searching landmark details..."); }}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Find
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Controls */}
              <div className="space-y-4 text-xs">
                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850 space-y-3.5">
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Route Analytics Options</span>
                  
                  <div className="space-y-2">
                    <button 
                      onClick={() => { setRouteType('safest'); playVoiceMessage("Safe navigation mode. Plotting paths around danger hotspots."); }}
                      className={`w-full py-2.5 px-3 rounded-xl border font-bold text-left transition-all flex flex-col justify-center cursor-pointer ${
                        routeType === 'safest' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-extrabold' : 'bg-slate-900 border-slate-850 text-slate-400'
                      }`}
                    >
                      🛡️ Safest Path
                      <span className="text-[8px] font-normal text-slate-500 mt-0.5">14 mins • 98% Safety Factor</span>
                    </button>

                    <button 
                      onClick={() => { setRouteType('fastest'); playVoiceMessage("Direct route plotting. Warnings active inside high theft grids."); }}
                      className={`w-full py-2.5 px-3 rounded-xl border font-bold text-left transition-all flex flex-col justify-center cursor-pointer ${
                        routeType === 'fastest' ? 'bg-red-500/10 border-red-500 text-red-400 font-extrabold' : 'bg-slate-900 border-slate-850 text-slate-400'
                      }`}
                    >
                      ⚡ Fastest Path
                      <span className="text-[8px] font-normal text-slate-500 mt-0.5">8 mins • 45% Safety Factor</span>
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-850 space-y-2">
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Overlay Layers</span>
                  <button 
                    onClick={() => setMapLayer(mapLayer === 'crime' ? 'normal' : 'crime')}
                    className={`w-full py-2 px-3.5 rounded-lg border text-left font-semibold transition-all ${mapLayer === 'crime' ? 'bg-red-500 text-white' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    🔥 Crime Heatmap
                  </button>
                  <button 
                    onClick={() => setMapLayer(mapLayer === 'flood' ? 'normal' : 'flood')}
                    className={`w-full py-2 px-3.5 rounded-lg border text-left font-semibold transition-all ${mapLayer === 'flood' ? 'bg-blue-600 text-white' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    💧 Local Flood Zones
                  </button>
                  <button 
                    onClick={() => setMapLayer(mapLayer === 'police' ? 'normal' : 'police')}
                    className={`w-full py-2 px-3.5 rounded-lg border text-left font-semibold transition-all ${mapLayer === 'police' ? 'bg-blue-800 text-white' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    👮 Police stations
                  </button>
                  <button 
                    onClick={() => setMapLayer(mapLayer === 'hospitals' ? 'normal' : 'hospitals')}
                    className={`w-full py-2 px-3.5 rounded-lg border text-left font-semibold transition-all ${mapLayer === 'hospitals' ? 'bg-red-800 text-white' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                  >
                    🏥 Emergency ER
                  </button>
                </div>
              </div>

              {/* Interactive Map Layout */}
              <div className="lg:col-span-3 bg-slate-950 border border-slate-850 rounded-3xl relative overflow-hidden min-h-[350px]">
                <GoogleRouteMap 
                  mode="tourist"
                  routeType={routeType}
                  mapLayer={mapLayer}
                  tourists={tourists}
                  destinationSearch={destinationSearch}
                />
              </div>

            </div>
          </div>
        )}

        {activeTab === 'geofencing' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-6">
            <div className="border-b border-slate-850 pb-3">
              <h2 className="text-sm font-bold text-slate-100">Smart Geofence Boundary Simulator</h2>
              <p className="text-xs text-slate-400">Trigger simulated localization zone transitions to test auditory sirens, spoken advisories, and alert logs.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div 
                onClick={() => setSimulatedZone('Safe')}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[150px] ${
                  simulatedZone === 'Safe' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900'
                }`}
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-sm">🟢 Safe Zone</h3>
                  <p className="text-[11px] leading-normal text-slate-400">Simulates historic areas with active CCTV coverage, dense police patrols, and low historical crime indices.</p>
                </div>
                <span className="text-[9px] font-black uppercase">Click to Enter</span>
              </div>

              <div 
                onClick={() => setSimulatedZone('Warning')}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[150px] ${
                  simulatedZone === 'Warning' ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400' : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900'
                }`}
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-sm">🟡 Warning Zone</h3>
                  <p className="text-[11px] leading-normal text-slate-400">Breaches subway stations or transport queues. Triggers caution advisories: keep passports secured inside digital wallets.</p>
                </div>
                <span className="text-[9px] font-black uppercase">Click to Enter</span>
              </div>

              <div 
                onClick={() => setSimulatedZone('Danger')}
                className={`p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[150px] ${
                  simulatedZone === 'Danger' ? 'bg-red-500/10 border-red-500 text-red-400' : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-900'
                }`}
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-sm">🔴 Danger Zone</h3>
                  <p className="text-[11px] leading-normal text-slate-400">Breaches unlit alleyways. Triggers visual screen flashing, high-frequency alarm, and spoken audio danger warnings.</p>
                </div>
                <span className="text-[9px] font-black uppercase">Click to Enter</span>
              </div>

            </div>

            {/* Simulated Push Notification alert */}
            {simulatedZone === 'Danger' && (
              <div className="bg-red-500/10 border border-red-500/40 p-4.5 rounded-2xl flex gap-3.5 items-center animate-vibrate">
                <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
                <div>
                  <h4 className="text-xs font-black uppercase text-red-400 tracking-wider">CRITICAL ADVISORY RECEIVED</h4>
                  <p className="text-xs text-slate-300 font-medium mt-0.5">Danger zone breach detected near Esquilino dark corridors. Access translation or route to Safest Path detours.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'sos' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-6">
            <div className="border-b border-slate-850 pb-3">
              <h2 className="text-sm font-bold text-slate-100">SOS Emergency Dispatch Command Center</h2>
              <p className="text-xs text-slate-400 font-medium">Verify alert dispatch status, live camera broadcasts, and communicate directly with response officers.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 space-y-4">
                {/* Emergency status logs */}
                <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 text-xs font-mono space-y-2.5 text-slate-300">
                  <div className="text-[10px] text-blue-400 font-bold border-b border-slate-850 pb-1.5">[TRANSMISSION NODES STATUS]</div>
                  <div className="flex justify-between">
                    <span>POLICE COORDINATION:</span>
                    <span className="text-emerald-400 font-bold">ACKNOWLEDGED (EST. ARRIVAL: 4m)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>EMBASSY HOTLINE:</span>
                    <span className="text-emerald-400 font-bold">ALERTLOG TRANSMITTED</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TWILIO FAMILY SMS:</span>
                    <span className="text-emerald-400 font-bold">SENT (GPS: 41.9028, 12.4964)</span>
                  </div>
                  <div className="flex justify-between text-blue-400 animate-pulse font-bold">
                    <span>GPS CONTINUOUS BROADCAST:</span>
                    <span>ACTIVE</span>
                  </div>
                </div>

                {/* Dispatch timeline */}
                <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 space-y-3">
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Live Response Timeline</span>
                  <div className="space-y-3 relative pl-3.5 border-l border-slate-850 text-[11px] font-mono text-slate-400">
                    <div className="relative">
                      <span className="absolute -left-[19.5px] top-1 w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span>22:06:12 - Emergency SOS Tripped by Sarah Connor. Hashed on Polygon Block #192,845</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[19.5px] top-1 w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span>22:06:14 - Police Desk dispatch logged. Assigned Officer Marcus.</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[19.5px] top-1 w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                      <span className="absolute -left-[19.5px] top-1 w-2 h-2 rounded-full bg-blue-500"></span>
                      <span>22:06:20 - GPS Tracking active. Response unit coordinates broadcasted.</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right column: Emergency Chat & Camera Preview */}
              <div className="space-y-4">
                
                {/* Simulated camera feed */}
                <div className="bg-slate-950 border border-slate-850 rounded-2xl p-3 flex flex-col justify-between">
                  <div className="flex justify-between text-[8px] uppercase tracking-wider font-extrabold text-red-500 mb-2 items-center">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span> LIVE CAMERA FEED</span>
                    <span>Sarah Front Cam</span>
                  </div>
                  <div className="h-32 bg-slate-900 border border-slate-850 rounded-xl relative flex items-center justify-center text-slate-600 text-xs overflow-hidden">
                    <img src={currentUser?.avatar} alt="Sarah Feed" className="w-full h-full object-cover opacity-35" />
                    <span className="absolute text-[9px] font-mono text-white/50 top-2 left-2">RESCUE BROADCAST ACTIVE</span>
                  </div>
                </div>

                {/* Dispatch Chat */}
                <div className="bg-slate-950 border border-slate-850 rounded-2xl p-3.5 flex flex-col justify-between h-[220px]">
                  <span className="block text-[8px] uppercase font-bold text-slate-500 border-b border-slate-850 pb-1 mb-2">Emergency Dispatch Channel</span>
                  
                  <div className="flex-1 overflow-y-auto space-y-2 text-[10px] pr-1">
                    {emergencyChatLogs.map((msg, idx) => (
                      <div key={idx} className={`p-2 rounded-xl leading-normal ${
                        msg.sender === 'tourist' ? 'bg-blue-600/20 text-blue-200 border border-blue-500/20 ml-6' : 'bg-slate-900 text-slate-300 border border-slate-850 mr-6'
                      }`}>
                        {msg.text}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-1.5 mt-2.5">
                    <input 
                      type="text" 
                      placeholder="Send text to dispatch office..." 
                      value={emergencyChatMsg}
                      onChange={(e) => setEmergencyChatMsg(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && sendEmergencyChat()}
                      className="w-full bg-slate-900 border border-slate-850 rounded-xl py-1.5 px-3 text-[10px] text-slate-200 outline-none focus:border-blue-500"
                    />
                    <button 
                      onClick={sendEmergencyChat}
                      className="bg-blue-600 hover:bg-blue-500 text-white p-1.5 rounded-xl cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-6">
            
            {/* Header */}
            <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Blockchain Digital Travel Credentials</h2>
                <p className="text-xs text-slate-400">Encrypted identity assets checked against Polygon Ledger Oracle</p>
              </div>

              {currentUser?.blockchainVerified ? (
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2.5 py-1 rounded font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified KYC
                </span>
              ) : (
                <button 
                  onClick={() => { if (currentUser) verifyTouristIdentity(currentUser.id); }}
                  className="py-1 px-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded text-[10px] cursor-pointer"
                >
                  Force KYC Verification
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 columns: Cards portfolio */}
              <div className="lg:col-span-2 space-y-4">
                
                {/* Card 1: Passport details */}
                <div className="bg-gradient-to-br from-blue-900/50 via-slate-900 to-slate-900 border border-blue-500/20 p-5 rounded-2xl relative overflow-hidden">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <span className="text-[8px] uppercase tracking-wider bg-blue-500/15 border border-blue-500/25 text-blue-400 px-2 py-0.5 rounded font-black">Digital Passport</span>
                      <h3 className="text-sm font-bold text-slate-100 mt-1.5">UNITED STATES OF AMERICA</h3>
                    </div>
                    <Shield className="w-6 h-6 text-blue-400" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-mono mb-4">
                    <div>
                      <span className="block text-[8px] text-slate-500">SURNAME / GIVEN NAMES</span>
                      <span className="text-slate-200 font-semibold">{currentUser?.name.toUpperCase()}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] text-slate-500">PASSPORT NO</span>
                      <span className="text-slate-200 font-semibold">{currentUser?.passportNo}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] text-slate-500">NATIONALITY</span>
                      <span className="text-slate-200 font-semibold">{currentUser?.nationality}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] text-slate-500">EMERGENCY LINE</span>
                      <span className="text-slate-200 font-semibold">{currentUser?.emergencyContact.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Card 2: Visa details & Insurance */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  <div className="bg-slate-900/60 border border-slate-850 p-4.5 rounded-2xl space-y-2">
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400">Schengen Visa Entry</span>
                    <div className="space-y-1 text-xs">
                      <div>
                        <span className="block text-[8px] text-slate-500">STATUS:</span>
                        <span className="text-emerald-400 font-bold">ACTIVE ({currentUser?.visaStatus})</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-slate-500">EXPIRY DATE:</span>
                        <span className="text-slate-200 font-semibold">2027-02-15</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/60 border border-slate-850 p-4.5 rounded-2xl space-y-2">
                    <span className="text-[8px] uppercase tracking-wider font-extrabold text-slate-400">Allianz Travel Policy</span>
                    <div className="space-y-1 text-xs">
                      <div>
                        <span className="block text-[8px] text-slate-500">POLICY NO:</span>
                        <span className="text-slate-200 font-semibold">{currentUser?.insurancePolicy}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-slate-500">COVERAGE:</span>
                        <span className="text-emerald-400 font-bold">COMPREHENSIVE (€100k)</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* QR and Blockchain logs */}
              <div className="space-y-4">
                
                {/* QR Code Card */}
                <div className="bg-slate-900/60 border border-slate-850 p-5 rounded-2xl flex flex-col items-center text-center space-y-3 justify-center">
                  <div className="bg-white p-2.5 rounded-xl w-32 h-32 flex items-center justify-center">
                    {/* SVG code block representing mock QR */}
                    <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center text-[10px] font-black text-emerald-400 p-2 border-2 border-emerald-500 leading-none">
                      <span>SECURE QR</span>
                      <span className="text-[6px] text-slate-500 font-mono mt-1">HASH: 9A8D-4F82</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">Authorities scan this code to securely verify passport KYC without physical papers.</p>
                </div>

                {/* Ledger verification logs */}
                <div className="bg-slate-950 p-4.5 rounded-2xl border border-slate-850 text-xs font-mono space-y-1.5 text-slate-400">
                  <span className="block text-[8px] uppercase text-blue-400 font-bold border-b border-slate-850 pb-1 mb-1.5">[CHAIN HISTORY INDEX]</span>
                  <div className="text-[10px]">
                    <div>Block #192,845 verified by Validator Node.</div>
                    <div className="text-slate-500 text-[9px]">Gas limit: 50,000 | Price: 30 Gwei</div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {activeTab === 'incidents' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-6">
            <div className="border-b border-slate-850 pb-3">
              <h2 className="text-sm font-bold text-slate-100">Encrypted Incident Reporting Form</h2>
              <p className="text-xs text-slate-400 font-medium">Transmit accident, theft, or medical emergencies directly to police command nodes.</p>
            </div>

            {incidentSubmitted ? (
              <div className="py-16 text-center space-y-4 animate-fade-in">
                <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-full text-emerald-400 w-fit mx-auto">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h3 className="text-lg font-bold text-slate-100">Incident Reported Successfully</h3>
                <p className="text-xs text-slate-400 max-w-[280px] mx-auto leading-normal">
                  Your coordinates lat: {currentUser?.location.lat}, lng: {currentUser?.location.lng} have been dispatched to local authority dispatch channels.
                </p>
              </div>
            ) : (
              <form onSubmit={handleIncidentForm} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-950/40 border border-slate-850 p-5 rounded-2xl">
                  
                  {/* Category */}
                  <div className="space-y-3.5">
                    <span className="block text-[9px] uppercase font-bold text-slate-500">Incident Category</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {['Theft', 'Accident', 'Harassment', 'Medical Emergency', 'Natural Disaster', 'Lost Passport'].map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setIncidentCategory(cat as any)}
                          className={`py-2 px-2 rounded-xl text-center border font-bold transition-all cursor-pointer ${
                            incidentCategory === cat 
                              ? 'bg-blue-600 border-blue-500 text-white' 
                              : 'bg-slate-900 border-slate-850 text-slate-400 hover:bg-slate-850'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="block text-[9px] uppercase font-bold text-slate-500">Incident Description</label>
                      <textarea 
                        rows={4}
                        placeholder="Detail the timeline, physical suspect description, or vehicle parameters..."
                        value={incidentDesc}
                        onChange={(e) => setIncidentDesc(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-850 rounded-xl py-2 px-3 text-xs outline-none focus:border-blue-500 text-slate-200 placeholder-slate-500 font-medium"
                      />
                    </div>
                  </div>

                </div>

                {/* Upload simulations */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {incidentImage ? (
                    <div className="relative rounded-2xl border border-slate-850 overflow-hidden h-32">
                      <img src={incidentImage} alt="Attachment" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setIncidentImage(null)}
                        className="absolute top-2 right-2 bg-slate-950/80 p-1.5 rounded-full text-red-400"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIncidentImage('https://images.unsplash.com/photo-1518364538800-6bcb3f25da49?w=300')}
                      className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-800 hover:border-slate-650 bg-slate-950/20 py-6 rounded-2xl text-slate-400 transition-all cursor-pointer text-xs"
                    >
                      <ImageIcon className="w-6 h-6 text-blue-400" />
                      <span>Attach Photo Mock</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => { playBuzzerSound(440, 0.1); alert("Simulated video capture enabled..."); }}
                    className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-800 hover:border-slate-650 bg-slate-950/20 py-6 rounded-2xl text-slate-400 transition-all cursor-pointer text-xs"
                  >
                    <Video className="w-6 h-6 text-emerald-400" />
                    <span>Attach Video Mock</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setIncidentVoiceMock(true); playBuzzerSound(600, 0.2); }}
                    className={`flex flex-col items-center justify-center gap-1.5 border border-dashed hover:border-slate-650 py-6 rounded-2xl transition-all cursor-pointer text-xs ${
                      incidentVoiceMock ? 'border-purple-500 bg-purple-500/5 text-purple-400' : 'border-slate-800 bg-slate-950/20 text-slate-400'
                    }`}
                  >
                    <Volume2 className="w-6 h-6 text-purple-400" />
                    <span>{incidentVoiceMock ? 'Voice Recorded ✓' : 'Record Emergency Voice'}</span>
                  </button>

                </div>

                <button 
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg shadow-blue-600/10 cursor-pointer"
                >
                  Submit Encrypted Incident Docket
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-5 space-y-4 flex flex-col justify-between min-h-[500px]">
            
            {/* Header */}
            <div className="border-b border-slate-850 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-sm font-bold text-slate-100">AI Travel Assistant Chat</h2>
                <p className="text-xs text-slate-400 font-medium">Consult multilingual translations, currency exchanges, and scam advice</p>
              </div>

              <select 
                value={appLanguage}
                onChange={(e) => {
                  setAppLanguage(e.target.value);
                  playVoiceMessage("System language switched to " + e.target.value);
                }}
                className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-slate-300 outline-none font-bold"
              >
                <option>English</option>
                <option>Spanish</option>
                <option>Hindi</option>
                <option>Marathi</option>
                <option>German</option>
                <option>French</option>
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
              
              {/* Chat bubbles */}
              <div className="lg:col-span-2 bg-slate-950 border border-slate-850 rounded-3xl p-4 flex flex-col justify-between h-[360px]">
                <div className="flex-1 overflow-y-auto space-y-3.5 pr-2">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-slate-900 border border-slate-850 text-slate-200 rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[8px] text-slate-500 font-semibold mt-1">{msg.time}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 border-t border-slate-850/50 pt-3">
                  <input 
                    type="text" 
                    placeholder="Ask security, translation, or scam queries..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    className="w-full bg-slate-900 border border-slate-850 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 outline-none focus:border-blue-500 font-medium"
                  />
                  <button 
                    onClick={handleSendChat}
                    className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-xl cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Preset Cards & Tools */}
              <div className="space-y-4">
                
                {/* Preset queries */}
                <div className="bg-slate-950/40 border border-slate-850 p-4.5 rounded-2xl space-y-2">
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Preset Advisories</span>
                  <button 
                    onClick={() => { setChatInput("Highlight current street scams near Trevi"); }}
                    className="w-full text-left py-2 px-3 bg-slate-900 hover:bg-slate-850 rounded-lg text-xs font-semibold text-slate-300 transition-all border border-slate-850 block"
                  >
                    🔍 Trevi Street Scams?
                  </button>
                  <button 
                    onClick={() => { setChatInput("Roma historic site eating laws"); }}
                    className="w-full text-left py-2 px-3 bg-slate-900 hover:bg-slate-850 rounded-lg text-xs font-semibold text-slate-300 transition-all border border-slate-850 block"
                  >
                    ⚖️ Local Laws Fines?
                  </button>
                  <button 
                    onClick={() => { setChatInput("Translate: 'I need immediate medical doctor' to Italian"); }}
                    className="w-full text-left py-2 px-3 bg-slate-900 hover:bg-slate-850 rounded-lg text-xs font-semibold text-slate-300 transition-all border border-slate-850 block"
                  >
                    🗣️ Translate to Italian?
                  </button>
                </div>

                {/* Currency converter */}
                <div className="bg-slate-950/40 border border-slate-850 p-4.5 rounded-2xl space-y-3.5 text-xs">
                  <span className="block text-[9px] uppercase font-bold text-slate-500">Currency Converter</span>
                  
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      value={converterAmt} 
                      onChange={(e) => setConverterAmt(e.target.value)}
                      className="bg-slate-900 border border-slate-850 rounded px-2 py-1 text-xs w-20 text-slate-200 outline-none" 
                    />
                    <select 
                      value={converterBase}
                      onChange={(e) => setConverterBase(e.target.value)}
                      className="bg-slate-900 border border-slate-850 rounded text-[10px] px-1.5 text-slate-300 font-bold"
                    >
                      <option>USD</option>
                      <option>GBP</option>
                      <option>INR</option>
                    </select>
                  </div>
                  
                  <div className="font-bold text-slate-300">
                    ➔ {getExchangeRate()}
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </main>

    </div>
  );
};
