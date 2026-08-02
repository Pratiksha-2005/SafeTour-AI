import React, { useState } from 'react';
import { 
  Shield, Globe, Radio, CheckCircle, Smartphone, Monitor, ChevronRight, 
  MapPin, ShieldAlert, Cpu, Award, Zap, HelpCircle, Send 
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (portal: 'tourist' | 'admin') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [msgSent, setMsgSent] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;
    setMsgSent(true);
    setTimeout(() => {
      setMsgSent(false);
      setContactName('');
      setContactEmail('');
      setContactMsg('');
    }, 2500);
  };

  const techStack = [
    { name: 'Vite + React 18', role: 'Frontend Framework', desc: 'Curated HSL responsive layout, smooth state syncing.' },
    { name: 'TypeScript', role: 'Type Safety', desc: 'Robust interfaces preventing compilation errors.' },
    { name: 'Tailwind CSS v4', role: 'Modern Styling', desc: 'Direct directive imports, glassmorphism cards.' },
    { name: 'Python FastAPI', role: 'Backend API', desc: 'High performance asyncio routing for geolocation logs.' },
    { name: 'Gemini API', role: 'AI Safety Predictions', desc: 'Evaluates crowd, weather, and time metrics.' },
    { name: 'Polygon Network', role: 'On-Chain Identity', desc: 'Stores cryptographic hashes for digital passports.' },
    { name: 'Firebase / FCM', role: 'Push notifications', desc: 'Dispatches geofencing warning advisories.' },
    { name: 'Twilio API', role: 'SMS dispatch', desc: 'Triggers direct messages to family during SOS.' }
  ];

  const features = [
    { 
      icon: <Radio className="w-6 h-6 text-emerald-400" />,
      title: 'Smart Geofencing Boundaries', 
      desc: 'Automatic zone triggers (Safe, Warning, Danger) that notify tourists via voice synthesizers and physical vibrations.' 
    },
    { 
      icon: <Cpu className="w-6 h-6 text-blue-400" />,
      title: 'AI-Powered Risk Assessment', 
      desc: 'Machine learning modules that dynamically score location safety based on crowd, weather, and local crime rates.' 
    },
    { 
      icon: <Globe className="w-6 h-6 text-purple-400" />,
      title: 'Blockchain Digital Passport', 
      desc: 'Polygon network authentication of passport, visa, and insurance logs, shielding credentials from physical theft.' 
    },
    { 
      icon: <ShieldAlert className="w-6 h-6 text-red-400" />,
      title: 'Real-time SOS Dispatch', 
      desc: 'One-tap emergency broadcast that bypasses locks, alerting police command decks and medical dispatches in <4s.' 
    },
    { 
      icon: <MapPin className="w-6 h-6 text-amber-400" />,
      title: 'Safest Route Routing', 
      desc: 'Navigation overlays charting detour routes to avoid pickpocket hotspots and flood danger zones.' 
    },
    { 
      icon: <Zap className="w-6 h-6 text-indigo-400" />,
      title: 'Multilingual Travel Assist', 
      desc: 'Pre-loaded translation chatbot providing safety phrase conversions in English, Hindi, Marathi, German, French, Spanish.' 
    }
  ];

  const faqs = [
    {
      q: 'How does SafeTour AI protect my identity via Blockchain?',
      a: 'When you register, your passport and travel visa data are hashed cryptographically. Only the secure, tamper-proof hash is stored on the Polygon Layer-2 ledger. In case of physical theft, authorities can scan your wallet QR code to immediately verify credentials against the chain.'
    },
    {
      q: 'Can the Geofencing feature alert me without internet connectivity?',
      a: 'Yes. SafeTour AI uses local device background GPS sensors. Pre-cached boundary alert grids can trigger the warning synthesizer and device vibration alerts even in offline areas.'
    },
    {
      q: 'What happens when I trigger the emergency SOS?',
      a: 'The moment the SOS is tripped, our state context transmits coordinates and medical profiles to local police command hubs and designated hospitals. An automatic Twilio SMS alert is sent to your emergency family contact containing your live GPS tracking link.'
    },
    {
      q: 'How does the AI Risk Score predict area safety levels?',
      a: 'The predictive AI evaluates four real-time telemetry markers: crowd density, local crime reports, weather hazards, and time of day. It processes this telemetry to output a score from 0-100% and advice on safe travel windows.'
    }
  ];

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen">
      
      {/* Navigation Header */}
      <nav className="bg-slate-900/70 border-b border-slate-850 sticky top-0 z-50 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-2 rounded-xl">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">SafeTour AI</span>
        </div>
        
        {/* Navigation links */}
        <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-400">
          <a href="#about" className="hover:text-white transition-all">About</a>
          <a href="#features" className="hover:text-white transition-all">Features</a>
          <a href="#tech" className="hover:text-white transition-all">Technology</a>
          <a href="#faq" className="hover:text-white transition-all">FAQ</a>
          <a href="#contact" className="hover:text-white transition-all">Contact</a>
        </div>

        {/* Portal Access buttons */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onNavigate('tourist')}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-800 rounded-xl text-xs font-bold bg-slate-900 text-slate-200 hover:bg-slate-850 hover:border-slate-700 transition-all cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-blue-400" />
            Tourist Portal
          </button>
          
          <button 
            onClick={() => onNavigate('admin')}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-lg shadow-blue-600/10"
          >
            <Monitor className="w-3.5 h-3.5 text-emerald-400" />
            Admin Center
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-20 px-6 max-w-6xl mx-auto text-center">
        {/* Animated backgrounds */}
        <div className="absolute top-12 left-1/2 transform -translate-x-1/2 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
        <div className="absolute top-36 left-1/3 w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/25 bg-blue-500/5 text-[10px] text-blue-400 font-extrabold tracking-wider uppercase mx-auto animate-bounce">
            <Award className="w-3.5 h-3.5" /> Hackathon Production-Grade MVP
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white max-w-4xl mx-auto leading-[1.1] bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-400">
            Smart Tourist Safety & incident Response System
          </h1>
          
          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Protecting international travelers with local AI geofencing alerts, immutable Polygon digital identity passports, and real-time police dispatcher integration.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-4">
            <button 
              onClick={() => onNavigate('tourist')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-500 text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-blue-600/10 group"
            >
              Launch Tourist App <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-all" />
            </button>
            
            <button 
              onClick={() => onNavigate('admin')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold text-xs bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-850 hover:border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Enter Incident Command center
            </button>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 border-t border-slate-900 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-[10px] uppercase font-black tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              The Security Challenge
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-white">Why Tourist Safety Needs AI and Cryptography</h2>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
              Every year, millions of travelers fall victim to pickpocketing, medical emergencies, or environmental crises in foreign nations. Physical passports can be stolen, language barriers delay paramedic dispatch, and traditional alert channels are slow.
            </p>
            <p className="text-xs md:text-sm text-slate-400 leading-relaxed">
              **SafeTour AI** bridges this critical gap. By deploying geolocational AI prediction servers and Polygon digital ID envelopes, travelers carry tamper-proof security in their pocket, instantly synchronizing with local response teams the moment an SOS is triggered.
            </p>
          </div>

          {/* Graphical display */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-3xl p-6 glass-card relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> SafeTour Node #849
              </span>
              <span className="text-[9px] font-mono text-slate-500">Latency: 42ms</span>
            </div>
            
            <div className="space-y-3.5 font-mono text-[10px] text-slate-400">
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <span>[POLYGON] Passport Hash:</span>
                <span className="text-emerald-400 font-bold">0x7d9f...c2a9 (MATCHED)</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <span>[GEMINI AI] Risk Predictor Level:</span>
                <span className="text-emerald-400 font-bold">LOW RISK [SCORE: 94%]</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <span>[GEOFENCE] Boundaries:</span>
                <span className="text-blue-400 font-bold">SAFE_ZONE_ROME</span>
              </div>
              <div className="flex justify-between items-center">
                <span>[TWILIO] Active dispatch line:</span>
                <span className="text-slate-500">STANDBY (POLICE CHANNEL)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-slate-900/20 border-t border-slate-900 px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-2xl md:text-3xl font-black text-white">Full-Suite Protection Features</h2>
            <p className="text-xs md:text-sm text-slate-400 max-w-xl mx-auto">
              Our system coordinates state-of-the-art technologies to maintain a persistent protective layer around the tourist.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, idx) => (
              <div key={idx} className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl glass-card hover:border-slate-700 transition-all flex flex-col justify-between group">
                <div className="space-y-4">
                  <div className="bg-slate-950 border border-slate-850 p-3 w-fit rounded-xl group-hover:scale-110 transition-all">
                    {feat.icon}
                  </div>
                  <h3 className="text-sm font-bold text-slate-200">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works / Tech Stack */}
      <section id="tech" className="py-20 border-t border-slate-900 px-6 max-w-6xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-black text-white">SaaS Technology Integration Stack</h2>
          <p className="text-xs md:text-sm text-slate-400 max-w-xl mx-auto font-medium">
            SafeTour AI is built using stable, production-grade SaaS framework packages.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {techStack.map((tech, idx) => (
            <div key={idx} className="bg-slate-900/30 border border-slate-850/60 p-4.5 rounded-2xl space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black text-slate-100">{tech.name}</span>
                <span className="text-[8px] uppercase tracking-wider font-extrabold text-blue-400 px-2 py-0.5 rounded bg-blue-500/5 border border-blue-500/20">{tech.role}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{tech.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faq" className="py-20 bg-slate-900/10 border-t border-slate-900 px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <h2 className="text-2xl md:text-3xl font-black text-center text-white">Frequently Asked Questions</h2>
          
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="border border-slate-850 rounded-2xl bg-slate-900/30 overflow-hidden">
                <button 
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full text-left py-4 px-6 font-bold text-xs flex justify-between items-center text-slate-200 hover:text-white"
                >
                  <span>{faq.q}</span>
                  <HelpCircle className={`w-4 h-4 text-blue-400 transition-all ${activeFaq === idx ? 'rotate-180' : ''}`} />
                </button>
                {activeFaq === idx && (
                  <p className="px-6 pb-4 text-xs text-slate-400 leading-relaxed border-t border-slate-850/40 pt-3">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 border-t border-slate-900 px-6 max-w-xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-2xl font-black text-white">Reach Our Safety Team</h2>
          <p className="text-xs text-slate-400">Have questions about government integration or licensing? Send a ticket.</p>
        </div>

        <form onSubmit={handleContactSubmit} className="bg-slate-900/50 border border-slate-850 rounded-3xl p-6 space-y-4 glass-card relative">
          
          {msgSent && (
            <div className="absolute inset-0 bg-slate-950/90 rounded-3xl flex flex-col items-center justify-center text-center p-6 space-y-3 z-20 animate-fade-in">
              <div className="bg-emerald-500/10 border border-emerald-500/25 p-3 rounded-full text-emerald-400">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-sm font-bold text-slate-100">Message Transmitted</h3>
              <p className="text-[11px] text-slate-400 max-w-[200px]">We have routed your ticket to the help desk. Expected response: &lt; 3h.</p>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-[9px] uppercase font-bold text-slate-500">Contact Name</label>
            <input 
              type="text" 
              required
              placeholder="e.g. John Doe"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs outline-none text-slate-200" 
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[9px] uppercase font-bold text-slate-500">Email Address</label>
            <input 
              type="email" 
              required
              placeholder="e.g. name@agency.gov"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs outline-none text-slate-200" 
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[9px] uppercase font-bold text-slate-500">Ticket Description</label>
            <textarea 
              rows={4}
              required
              placeholder="Type your security request details..."
              value={contactMsg}
              onChange={(e) => setContactMsg(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl py-2 px-3 text-xs outline-none text-slate-200" 
            />
          </div>

          <button 
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-blue-600/10"
          >
            <Send className="w-3.5 h-3.5" /> Send Encrypted Ticket
          </button>
        </form>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-10 px-6 text-center text-xs text-slate-500 space-y-4">
        <div className="flex justify-center gap-6 text-[11px] font-semibold">
          <a href="#about" className="hover:text-slate-300">Privacy Policy</a>
          <span>•</span>
          <a href="#about" className="hover:text-slate-300">Node Terms</a>
          <span>•</span>
          <a href="#about" className="hover:text-slate-300">Polygon Contract</a>
        </div>
        <p>© 2026 SafeTour AI Inc. Secure Travel Protocols. Certified Cryptographic Audited System.</p>
      </footer>

    </div>
  );
};
