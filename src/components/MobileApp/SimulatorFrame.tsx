import React, { useState, useEffect, useRef } from 'react';
import { 
  useAppState 
} from '../../context/AppStateContext';
import type { IncidentReport } from '../../context/AppStateContext';
import { 
  Shield, Battery, Wifi, Signal, ShieldAlert, Navigation, 
  MapPin, CloudSun, MessageSquare, Wallet, 
  Phone, Send, ArrowLeft, Image as ImageIcon, 
  Video, CheckCircle2, Globe, HeartPulse, RefreshCw, X, Radio
} from 'lucide-react';

export const SimulatorFrame: React.FC = () => {
  const { 
    currentUser, 
    simulatedZone, 
    setSimulatedZone,
    simulatedRiskParams, 
    setSimulatedRiskParams,
    triggerSOS, 
    reportIncident,
    alerts,
    appLanguage
  } = useAppState();

  // Screen routing state
  const [currentScreen, setCurrentScreen] = useState<string>('splash');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  const [emailInput, setEmailInput] = useState('sarah.c@gmail.com');
  const [passwordInput, setPasswordInput] = useState('••••••••');
  
  // Interactive UI states
  const [chatbotLanguage, setChatbotLanguage] = useState('English');
  const [chatMessages, setChatMessages] = useState<Array<{sender: 'user' | 'bot', text: string, time: string}>>([
    { sender: 'bot', text: "Hello! I am your SafeTour AI assistant. How can I help you stay safe today?", time: '12:00 PM' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const countdownTimer = useRef<any>(null);
  const [sosActive, setSosActive] = useState(false);

  // Map settings
  const [mapLayer, setMapLayer] = useState<'normal' | 'crime' | 'police' | 'hospitals' | 'hotels'>('normal');
  const [routeSelected, setRouteSelected] = useState<'safest' | 'fastest' | null>(null);
  const [destinationInput, setDestinationInput] = useState('');
  
  // Incident Form state
  const [incidentCategory, setIncidentCategory] = useState<IncidentReport['category']>('Theft');
  const [incidentDesc, setIncidentDesc] = useState('');
  const [incidentImage, setIncidentImage] = useState<string | null>(null);
  const [incidentSubmitted, setIncidentSubmitted] = useState(false);

  // Audio synthesis helper for geofence danger audio voice alerts
  const playVoiceAlert = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // cancel current speech
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        if (chatbotLanguage === 'Spanish' || appLanguage === 'Spanish') utterance.lang = 'es-ES';
        else if (chatbotLanguage === 'French' || appLanguage === 'French') utterance.lang = 'fr-FR';
        else if (chatbotLanguage === 'German' || appLanguage === 'German') utterance.lang = 'de-DE';
        else utterance.lang = 'en-US';
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.log('Voice synthesis failed', e);
    }
  };

  // Sound generator (Web Audio API) for warning buzzer
  const playBuzzer = (freq = 880, duration = 0.3) => {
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

  // Trigger sound alerts when geofence changes
  useEffect(() => {
    if (simulatedZone === 'Warning') {
      playBuzzer(440, 0.4);
      setTimeout(() => playBuzzer(440, 0.4), 200);
      playVoiceAlert("Caution. You have entered a high crime warning zone. Stay alert.");
    } else if (simulatedZone === 'Danger') {
      playBuzzer(880, 0.6);
      setTimeout(() => playBuzzer(880, 0.6), 300);
      playVoiceAlert("Warning. High risk danger zone entered. Seek safety immediately.");
    } else if (simulatedZone === 'Safe') {
      playVoiceAlert("You have returned to a safe zone.");
    }
  }, [simulatedZone]);

  // Handle SOS countdown logic
  const handleSOSPress = () => {
    if (sosActive) {
      // Deactivate SOS
      setSosActive(false);
      return;
    }
    setSosCountdown(3);
  };

  useEffect(() => {
    if (sosCountdown === null) return;

    if (sosCountdown > 0) {
      playBuzzer(600, 0.15);
      countdownTimer.current = setTimeout(() => {
        setSosCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else {
      setSosCountdown(null);
      setSosActive(true);
      triggerSOS("Active Tourist SOS - Emergency assistance requested.", "");
      playBuzzer(1200, 1.5);
      playVoiceAlert("SOS Alert Sent. Dispatching emergency response coordinates.");
      setCurrentScreen('sos-triggered');
    }

    return () => {
      if (countdownTimer.current) clearTimeout(countdownTimer.current);
    };
  }, [sosCountdown]);

  // Dynamic chatbot responses based on language
  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg, time }]);
    setChatInput('');

    // Formulate a response based on keywords and language
    setTimeout(() => {
      let botResponse = '';
      const textLower = userMsg.toLowerCase();
      
      const responses: Record<string, Record<string, string>> = {
        English: {
          police: "The nearest Police Station is located 300m away on Via Cavour 14. Emergency dial is 112.",
          hospital: "San Giovanni Addolorata Hospital is 850m south. It has a 24/7 Emergency Room.",
          safety: "Your current area has a Safety Score of " + currentUser?.safetyScore + "%. " + 
                  (simulatedZone === 'Safe' ? "Everything is calm. Enjoy your travel." : "Please exercise precaution and keep your belongings secure."),
          default: "I have translated your question and queried the local safety server. Remember you can trigger SOS by pressing the red button in emergency cases."
        },
        Spanish: {
          police: "La comisaría de policía más cercana está a 300m en Via Cavour 14. Llame al 112.",
          hospital: "El hospital San Giovanni Addolorata está a 850m al sur, con urgencias 24/7.",
          safety: "Su área actual tiene un nivel de seguridad del " + currentUser?.safetyScore + "%.",
          default: "He procesado su consulta de viaje. Si tiene una emergencia, mantenga presionado el botón SOS."
        },
        Hindi: {
          police: "निकटतम पुलिस स्टेशन 300 मीटर की दूरी पर वाया कैवूर 14 पर स्थित है। आपातकालीन नंबर 112 है।",
          hospital: "सैन जियोवानी अस्पताल 850 मीटर दक्षिण में है। यहां 24 घंटे आपातकालीन सेवा उपलब्ध है।",
          safety: "आपके क्षेत्र का सुरक्षा स्कोर " + currentUser?.safetyScore + "% है।",
          default: "मैंने आपके प्रश्न का अनुवाद कर दिया है। आपातकालीन स्थिति में लाल SOS बटन दबाएं।"
        },
        Marathi: {
          police: "सर्वात जवळचे पोलीस स्टेशन 300 मीटर अंतरावर आहे. आणीबाणी क्रमांक 112 आहे.",
          hospital: "सॅन जिओव्हानी हॉस्पिटल 850 मीटर अंतरावर आहे. तेथे 24 तास तातडीची वैद्यकीय मदत उपलब्ध आहे.",
          safety: "तुमचा सध्याचा सुरक्षा स्कोर " + currentUser?.safetyScore + "% आहे.",
          default: "मी आपल्या मदतीसाठी तत्पर आहे. आणीबाणीच्या काळात कृपया लाल SOS बटण दाबा."
        },
        German: {
          police: "Die nächste Polizeistation befindet sich 300m entfernt in der Via Cavour 14. Notruf 112.",
          hospital: "Das San Giovanni Addolorata Krankenhaus ist 850m südlich entfernt. 24/7 Notaufnahme.",
          safety: "Ihr aktueller Sicherheits-Score beträgt " + currentUser?.safetyScore + "%.",
          default: "Ich habe Ihre Anfrage analysiert. Bei Gefahr können Sie jederzeit den roten SOS-Knopf drücken."
        },
        French: {
          police: "Le poste de police le plus proche est à 300m sur Via Cavour 14. Composez le 112.",
          hospital: "L'hôpital San Giovanni Addolorata est à 850m au sud. Urgences ouvertes 24h/24.",
          safety: "Votre zone affiche un score de sécurité de " + currentUser?.safetyScore + "%.",
          default: "J'ai traité votre demande. En cas d'urgence, veuillez utiliser le bouton SOS."
        }
      };

      const langMap = responses[chatbotLanguage] || responses['English'];

      if (textLower.includes('police') || textLower.includes('cop') || textLower.includes('पुलिस') || textLower.includes('पोलीस') || textLower.includes('polic')) {
        botResponse = langMap.police;
      } else if (textLower.includes('hospital') || textLower.includes('doctor') || textLower.includes('medical') || textLower.includes('रुग्णालय') || textLower.includes('अस्पताल') || textLower.includes('kranken')) {
        botResponse = langMap.hospital;
      } else if (textLower.includes('safe') || textLower.includes('danger') || textLower.includes('risk') || textLower.includes('सुरक्षा') || textLower.includes('sicher')) {
        botResponse = langMap.safety;
      } else {
        botResponse = langMap.default;
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse, time }]);
    }, 1000);
  };

  // Submit incident report mock
  const handleIncidentSubmit = (e: React.FormEvent) => {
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
      setCurrentScreen('dashboard');
    }, 2000);
  };

  const loadMockImage = (cat: string) => {
    const images: Record<string, string> = {
      Theft: 'https://images.unsplash.com/photo-1518364538800-6bcb3f25da49?w=300',
      Accident: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=300',
      Harassment: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=300',
      'Medical Emergency': 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300',
      'Natural Disaster': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=300'
    };
    setIncidentImage(images[cat] || images['Theft']);
  };

  // Render correct screen inside device wrapper
  const renderScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return (
          <div 
            onClick={() => setCurrentScreen('login')}
            className="h-full flex flex-col items-center justify-between bg-gradient-to-b from-slate-900 via-blue-950 to-slate-950 p-6 text-center cursor-pointer animate-fade-in"
          >
            <div className="flex justify-end w-full">
              <span className="text-[10px] text-emerald-400 font-mono border border-emerald-500/20 px-2 py-0.5 rounded-full bg-emerald-500/5 animate-pulse">
                Polygon Mainnet
              </span>
            </div>
            
            <div className="flex flex-col items-center gap-4 my-auto">
              <div className="relative">
                <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full scale-150 animate-pulse"></div>
                <div className="relative bg-gradient-to-br from-blue-500 to-emerald-500 p-6 rounded-3xl shadow-xl shadow-blue-500/10 border border-white/20">
                  <Shield className="w-16 h-16 text-white animate-double-pulse" />
                </div>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white mt-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-emerald-200">
                SafeTour AI
              </h1>
              <p className="text-slate-400 text-sm max-w-[200px]">
                Smart Tourist Safety & Incident Response System
              </p>
            </div>

            <div className="w-full space-y-4">
              <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Secured by Blockchain Digital ID</span>
              </div>
              
              <div className="text-slate-500 text-[10px]">
                Tap anywhere to start
              </div>
            </div>
          </div>
        );

      case 'login':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between overflow-y-auto">
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-1.5 rounded-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <span className="font-bold text-lg">SafeTour AI</span>
              </div>
              
              <h2 className="text-2xl font-bold">Welcome Back</h2>
              <p className="text-xs text-slate-400 mt-1">Please login to verify your identity on-chain.</p>
              
              <div className="space-y-3.5 mt-8">
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Email Address</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm focus:border-blue-500 outline-none text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] uppercase font-semibold text-slate-400">Password</label>
                    <button 
                      onClick={() => setCurrentScreen('forgot')} 
                      className="text-[10px] text-blue-400 font-semibold"
                    >
                      Forgot?
                    </button>
                  </div>
                  <input 
                    type="password" 
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm focus:border-blue-500 outline-none text-slate-200"
                  />
                </div>
              </div>

              <button 
                onClick={() => setCurrentScreen('dashboard')}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-600 font-semibold py-3 rounded-xl mt-6 text-sm transition-all shadow-lg shadow-blue-600/10 cursor-pointer"
              >
                Sign In
              </button>
            </div>

            <div className="mt-8 space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-800 w-full"></div>
                <span className="absolute bg-slate-950 px-2 text-[10px] text-slate-500 font-bold uppercase tracking-wider">Or Connect With</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setCurrentScreen('dashboard')}
                  className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-emerald-400" />
                  Google
                </button>
                
                <button 
                  onClick={() => setCurrentScreen('otp-login')}
                  className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-xl py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <Phone className="w-4 h-4 text-blue-400" />
                  Phone OTP
                </button>
              </div>

              <p className="text-center text-xs text-slate-400 mt-4">
                New tourist?{' '}
                <button onClick={() => setCurrentScreen('signup')} className="text-blue-400 font-bold">
                  Register Digital Passport
                </button>
              </p>
            </div>
          </div>
        );

      case 'forgot':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between">
            <div>
              <button onClick={() => setCurrentScreen('login')} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs mt-3">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </button>
              <h2 className="text-2xl font-bold mt-6">Reset Security Key</h2>
              <p className="text-xs text-slate-400 mt-2">
                Provide your registered travel email. We will dispatch a temporary recovery passphrase.
              </p>
              
              <div className="mt-8">
                <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Email Address</label>
                <input 
                  type="email" 
                  defaultValue="sarah.c@gmail.com" 
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm focus:border-blue-500 outline-none text-slate-200"
                />
              </div>

              <button 
                onClick={() => {
                  alert('Password reset link sent (Simulated)');
                  setCurrentScreen('login');
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 font-semibold py-3 rounded-xl mt-6 text-sm transition-all cursor-pointer"
              >
                Send Instructions
              </button>
            </div>
            
            <div className="text-center text-xs text-slate-500">
              Emergency local hotline: <span className="text-red-400">Dial 112</span>
            </div>
          </div>
        );

      case 'signup':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between overflow-y-auto">
            <div>
              <button onClick={() => setCurrentScreen('login')} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs mt-2">
                <ArrowLeft className="w-4 h-4" /> Login
              </button>
              <h2 className="text-2xl font-bold mt-4">Create Blockchain ID</h2>
              <p className="text-xs text-slate-400 mt-1">Encrypt passport and visa information on Polygon nodes.</p>

              <div className="space-y-3 mt-6">
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">Full Name</label>
                  <input type="text" placeholder="Sarah Connor" className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-200" />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">Passport Number</label>
                  <input type="text" placeholder="US94837582" className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-200" />
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">Blood Type</label>
                    <select className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-2 text-xs outline-none text-slate-200">
                      <option>O+</option>
                      <option>A-</option>
                      <option>B+</option>
                      <option>AB+</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">Emergency contact</label>
                    <input type="text" placeholder="+1 555-0100" className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-200" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-0.5">Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs outline-none text-slate-200" />
                </div>
              </div>

              <button 
                onClick={() => setCurrentScreen('dashboard')}
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 font-semibold py-2.5 rounded-xl mt-6 text-sm transition-all cursor-pointer"
              >
                Register & Verify KYC
              </button>
            </div>
            
            <p className="text-center text-[10px] text-slate-500 mt-4">
              By registering, you authorize secure cryptographic data hashing of documents.
            </p>
          </div>
        );

      case 'otp-login':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between">
            <div>
              <button onClick={() => setCurrentScreen('login')} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs mt-3">
                <ArrowLeft className="w-4 h-4" /> Cancel
              </button>
              <h2 className="text-2xl font-bold mt-6">Phone Login</h2>
              <p className="text-xs text-slate-400 mt-2">
                Input your phone number. We will transmit a 4-digit verification code.
              </p>

              <div className="mt-8 space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-semibold text-slate-400 mb-1">Mobile Phone Number</label>
                  <div className="flex gap-2">
                    <span className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 flex items-center">+1</span>
                    <input 
                      type="tel" 
                      placeholder="(555) 019-9283"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 px-3.5 text-sm focus:border-blue-500 outline-none text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setCurrentScreen('otp-verify')}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 font-semibold py-3 rounded-xl mt-6 text-sm transition-all cursor-pointer"
              >
                Generate OTP
              </button>
            </div>

            <div className="text-[10px] text-center text-slate-500">
              Powered by Twilio Security Services
            </div>
          </div>
        );

      case 'otp-verify':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between">
            <div>
              <button onClick={() => setCurrentScreen('otp-login')} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-xs mt-3">
                <ArrowLeft className="w-4 h-4" /> Edit Number
              </button>
              <h2 className="text-2xl font-bold mt-6">Verify OTP</h2>
              <p className="text-xs text-slate-400 mt-2">
                We sent a code to your mobile device. Enter it below to unlock your profile.
              </p>

              <div className="flex justify-between gap-3 mt-8">
                {otpCode.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const newOtp = [...otpCode];
                      newOtp[idx] = e.target.value;
                      setOtpCode(newOtp);
                      if (e.target.value && idx < 3) {
                        const nextInput = document.getElementById(`otp-${idx + 1}`);
                        nextInput?.focus();
                      }
                    }}
                    id={`otp-${idx}`}
                    className="w-12 h-14 bg-slate-900 border border-slate-800 rounded-xl text-center text-xl font-bold outline-none focus:border-blue-500 text-white"
                  />
                ))}
              </div>

              <button 
                onClick={() => setCurrentScreen('dashboard')}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-500 font-semibold py-3 rounded-xl mt-8 text-sm transition-all cursor-pointer"
              >
                Confirm Code
              </button>
            </div>

            <button 
              onClick={() => {
                playBuzzer(440, 0.2);
                alert("Resending SMS...");
              }} 
              className="text-xs text-blue-400 font-bold hover:underline"
            >
              Resend code via SMS
            </button>
          </div>
        );

      case 'dashboard':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img 
                  src={currentUser?.avatar} 
                  alt="Avatar" 
                  className="w-9 h-9 rounded-xl border border-blue-500/30 object-cover" 
                />
                <div>
                  <div className="text-[10px] text-slate-400 font-medium">Welcome back,</div>
                  <div className="text-xs font-bold text-slate-100">{currentUser?.name}</div>
                </div>
              </div>

              <button 
                onClick={() => setCurrentScreen('alerts')}
                className="relative bg-slate-850 p-2 rounded-xl border border-slate-800 hover:bg-slate-800"
              >
                <Radio className="w-4 h-4 text-emerald-400" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
              </button>
            </div>

            {/* Dashboard Content */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              
              {/* Emergency SOS Quick Button */}
              <div className="relative overflow-hidden bg-gradient-to-br from-red-950/40 via-slate-900 to-slate-900 border border-red-500/25 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-red-400 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
                      Emergency SOS Channel
                    </span>
                    <h3 className="text-sm font-bold text-slate-200">Incident occurring?</h3>
                    <p className="text-[10px] text-slate-400">Tap and hold to alert local emergency centers.</p>
                  </div>
                  
                  <button 
                    onMouseDown={handleSOSPress}
                    onTouchStart={handleSOSPress}
                    className={`w-16 h-16 rounded-full flex flex-col items-center justify-center text-xs font-extrabold cursor-pointer border ${
                      sosCountdown !== null 
                        ? 'bg-amber-600 border-amber-400 animate-pulse text-white'
                        : 'bg-red-600 border-red-400 hover:bg-red-500 hover:shadow-red-600/30 text-white shadow-lg'
                    } transition-all`}
                  >
                    {sosCountdown !== null ? (
                      <span className="text-xl">{sosCountdown}</span>
                    ) : (
                      <>
                        <ShieldAlert className="w-6 h-6 animate-sos-pulse" />
                        <span className="text-[10px] mt-0.5">SOS</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Score & Risk Levels Info Card */}
              <div className="grid grid-cols-2 gap-3.5">
                
                {/* safety score gauge */}
                <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-3 flex flex-col justify-between items-center text-center">
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Safety Score</span>
                  
                  <div className="relative my-2 w-16 h-16 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="32" cy="32" r="28" className="stroke-slate-800" strokeWidth="4.5" fill="transparent" />
                      <circle 
                        cx="32" 
                        cy="32" 
                        r="28" 
                        className={
                          currentUser?.riskLevel === 'Low' ? 'stroke-emerald-500' :
                          currentUser?.riskLevel === 'Medium' ? 'stroke-yellow-500' : 'stroke-red-500'
                        } 
                        strokeWidth="4.5" 
                        fill="transparent" 
                        strokeDasharray={176} 
                        strokeDashoffset={176 - (176 * (currentUser?.safetyScore || 90)) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-sm font-bold text-slate-100">{currentUser?.safetyScore}%</span>
                  </div>

                  <span className="text-[10px] text-slate-300 font-semibold mt-1">
                    {currentUser?.safetyScore && currentUser.safetyScore > 80 ? 'Area looks peaceful' : 
                     currentUser?.safetyScore && currentUser.safetyScore > 50 ? 'Moderate concerns' : 'Elevated risk level'}
                  </span>
                </div>

                {/* AI Risk predictor widget */}
                <button 
                  onClick={() => setCurrentScreen('risk')}
                  className="bg-slate-900/50 border border-slate-850 rounded-2xl p-3 flex flex-col justify-between text-left hover:border-blue-500/40 transition-all group"
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">AI Risk Level</span>
                    <RefreshCw className="w-3.5 h-3.5 text-blue-400 group-hover:rotate-180 transition-all duration-500" />
                  </div>

                  <div className="my-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      currentUser?.riskLevel === 'Low' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25' :
                      currentUser?.riskLevel === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/25' :
                      'bg-red-500/10 text-red-400 border border-red-500/25'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        currentUser?.riskLevel === 'Low' ? 'bg-emerald-500' :
                        currentUser?.riskLevel === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></span>
                      {currentUser?.riskLevel} Risk
                    </span>
                  </div>

                  <span className="text-[10px] text-blue-400 font-semibold group-hover:underline">
                    View analytics →
                  </span>
                </button>
              </div>

              {/* Location and Weather alerts */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="bg-blue-600/10 p-2 rounded-xl border border-blue-500/20">
                    <MapPin className="w-4 h-4 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-[9px] text-slate-400 uppercase font-bold">Current Location</div>
                    <div className="text-xs text-slate-200 font-bold truncate max-w-[150px]">{currentUser?.location.address}</div>
                  </div>
                </div>
                
                <div className="border-l border-slate-800 pl-3 flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-amber-400" />
                  <div>
                    <div className="text-xs font-bold text-slate-200">26°C</div>
                    <div className="text-[8px] text-slate-400">Thunderstorm alert</div>
                  </div>
                </div>
              </div>

              {/* Actions Grid */}
              <div>
                <span className="block text-[10px] uppercase font-bold text-slate-400 mb-2.5 tracking-wider">Safety Services</span>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => { setCurrentScreen('map'); setRouteSelected(null); }}
                    className="flex flex-col items-center justify-center bg-slate-900/60 border border-slate-850 hover:border-blue-500/30 p-3.5 rounded-xl text-center group cursor-pointer"
                  >
                    <Navigation className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-all" />
                    <span className="text-[10px] font-semibold mt-1.5 text-slate-200">Safe Route</span>
                  </button>

                  <button 
                    onClick={() => setCurrentScreen('wallet')}
                    className="flex flex-col items-center justify-center bg-slate-900/60 border border-slate-850 hover:border-blue-500/30 p-3.5 rounded-xl text-center group cursor-pointer"
                  >
                    <Wallet className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-all" />
                    <span className="text-[10px] font-semibold mt-1.5 text-slate-200">ID Wallet</span>
                  </button>

                  <button 
                    onClick={() => setCurrentScreen('chat')}
                    className="flex flex-col items-center justify-center bg-slate-900/60 border border-slate-850 hover:border-blue-500/30 p-3.5 rounded-xl text-center group cursor-pointer"
                  >
                    <MessageSquare className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-all" />
                    <span className="text-[10px] font-semibold mt-1.5 text-slate-200">AI Assist</span>
                  </button>
                </div>
              </div>

              {/* Nearby list section */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-3">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Assistance Nearby</span>
                  <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/20">Operational</span>
                </div>
                
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs border-b border-slate-850/60 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="font-medium text-slate-200">Police Station (Via Cavour 14)</span>
                    </div>
                    <span className="text-slate-400 text-[10px]">300m • Walk 4m</span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-b border-slate-850/60 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span className="font-medium text-slate-200">San Giovanni Hospital</span>
                    </div>
                    <span className="text-slate-400 text-[10px]">850m • Drive 3m</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                      <span className="font-medium text-slate-200">Embassy Helpline Desk</span>
                    </div>
                    <span className="text-slate-400 text-[10px]">1.2km • Drive 5m</span>
                  </div>
                </div>
              </div>

              {/* Incident report button */}
              <button 
                onClick={() => setCurrentScreen('incident')}
                className="w-full py-3 bg-gradient-to-r from-blue-900/50 to-slate-900 border border-blue-500/20 rounded-xl flex items-center justify-center gap-2 hover:border-blue-500/50 transition-all font-semibold text-xs text-blue-200 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-blue-400" />
                Report Incident to Local Authorities
              </button>
            </div>
          </div>
        );

      case 'sos-triggered':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white p-5 justify-between text-center overflow-y-auto">
            <div className="flex justify-center mt-6">
              <div className="bg-red-500/10 border border-red-500/40 p-5 rounded-full animate-sos-pulse">
                <ShieldAlert className="w-16 h-16 text-red-500" />
              </div>
            </div>

            <div className="my-6 space-y-3">
              <h2 className="text-2xl font-black text-red-500 uppercase tracking-wide">SOS Sent Successfully</h2>
              <p className="text-xs text-slate-400 max-w-[220px] mx-auto">
                Your live GPS coordinates, digital passport, and emergency contact details have been dispatched to crisis hubs.
              </p>
            </div>

            {/* Live broadcast coordinates status log */}
            <div className="bg-slate-900 border border-red-500/20 rounded-xl p-3.5 text-left text-[11px] font-mono space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span>[LOG] Dispatch to Police:</span>
                <span className="text-emerald-400 font-bold">DISPATCHED</span>
              </div>
              <div className="flex justify-between">
                <span>[LOG] Dispatch to Hospital:</span>
                <span className="text-emerald-400 font-bold">STANDBY</span>
              </div>
              <div className="flex justify-between">
                <span>[LOG] SMS to Family:</span>
                <span className="text-emerald-400 font-bold">TRANSMITTED</span>
              </div>
              <div className="flex justify-between">
                <span>[LOG] GPS Broadcast:</span>
                <span className="text-blue-400 animate-pulse font-bold">ACTIVE (41.9028, 12.4964)</span>
              </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => {
                  setSosActive(false);
                  setCurrentScreen('dashboard');
                }}
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer"
              >
                Cancel SOS Alert
              </button>

              <button 
                onClick={() => setCurrentScreen('chat')}
                className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-850 font-semibold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Chat with Response Agent
              </button>
            </div>
          </div>
        );

      case 'map':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs font-extrabold uppercase tracking-wide">Safe Route Planner</span>
              <div className="w-10"></div>
            </div>

            {/* Destination inputs */}
            <div className="bg-slate-900/30 border-b border-slate-850 p-3 space-y-2">
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                <input 
                  type="text" 
                  value={currentUser?.location.address}
                  disabled 
                  className="bg-transparent text-xs w-full outline-none text-slate-400 font-semibold truncate"
                />
              </div>

              <div className="flex items-center gap-2 bg-slate-900 border border-slate-850 focus-within:border-blue-500 rounded-xl px-3 py-1.5">
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                <input 
                  type="text" 
                  placeholder="Where to? (e.g., Trevi Fountain)"
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  className="bg-transparent text-xs w-full outline-none text-slate-200 placeholder-slate-500 font-medium"
                />
              </div>
            </div>

            {/* Custom SVG Map Canvas */}
            <div className="flex-1 bg-slate-900 relative overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 300 300">
                {/* Streets / Routes Grid */}
                <path d="M 30,50 L 270,50 M 30,120 L 270,120 M 30,220 L 270,220 M 60,30 L 60,270 M 150,30 L 150,270 M 240,30 L 240,270" stroke="#334155" strokeWidth="2.5" strokeDasharray="3 3" />
                
                {/* Landmarks */}
                {/* Current Location (Colosseum) */}
                <circle cx="60" cy="220" r="10" fill="#2563eb" fillOpacity="0.2" />
                <circle cx="60" cy="220" r="5" fill="#2563eb" />
                
                {/* Destination (Trevi) */}
                <circle cx="240" cy="50" r="10" fill="#10b981" fillOpacity="0.2" />
                <circle cx="240" cy="50" r="5" fill="#10b981" />
                
                {/* Danger zone / Pickpocket hotspot */}
                {mapLayer === 'crime' && (
                  <>
                    <circle cx="150" cy="120" r="35" fill="#ef4444" fillOpacity="0.35" className="animate-pulse" />
                    <text x="150" y="125" fill="#f87171" fontSize="8" fontWeight="bold" textAnchor="middle">Crime Hotspot</text>
                  </>
                )}

                {/* Nearby services icons overlays */}
                {mapLayer === 'police' && (
                  <>
                    <circle cx="60" cy="120" r="8" fill="#1e3a8a" />
                    <text x="60" y="123" fill="#60a5fa" fontSize="9" fontWeight="bold" textAnchor="middle">👮</text>
                  </>
                )}

                {mapLayer === 'hospitals' && (
                  <>
                    <circle cx="150" cy="220" r="8" fill="#991b1b" />
                    <text x="150" y="223" fill="#f87171" fontSize="9" fontWeight="bold" textAnchor="middle">🏥</text>
                  </>
                )}

                {mapLayer === 'hotels' && (
                  <>
                    <circle cx="240" cy="220" r="8" fill="#065f46" />
                    <text x="240" y="223" fill="#34d399" fontSize="9" fontWeight="bold" textAnchor="middle">🏨</text>
                  </>
                )}

                {/* Routing Lines */}
                {routeSelected === 'fastest' && (
                  <path 
                    d="M 60,220 L 60,120 L 150,120 L 240,120 L 240,50" 
                    fill="none" 
                    stroke="#ef4444" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeDasharray="6 3" 
                  />
                )}
                
                {routeSelected === 'safest' && (
                  <path 
                    d="M 60,220 L 60,220 L 150,220 L 240,220 L 240,50" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeDasharray="6 3"
                  />
                )}

                {/* Map Pins Titles */}
                <text x="75" y="235" fill="#94a3b8" fontSize="8" fontWeight="bold">My GPS Location</text>
                <text x="220" y="38" fill="#94a3b8" fontSize="8" fontWeight="bold">Destination</text>
              </svg>

              {/* Floating Layer Controls */}
              <div className="absolute bottom-4 right-4 bg-slate-950/80 border border-slate-800 p-2 rounded-xl space-y-1.5">
                <button 
                  onClick={() => setMapLayer(mapLayer === 'crime' ? 'normal' : 'crime')}
                  className={`block w-full text-[9px] px-2 py-1 rounded font-bold transition-all ${mapLayer === 'crime' ? 'bg-red-500 text-white' : 'bg-slate-900 text-slate-400 border border-slate-850'}`}
                >
                  🔥 Crime Heatmap
                </button>
                <button 
                  onClick={() => setMapLayer(mapLayer === 'police' ? 'normal' : 'police')}
                  className={`block w-full text-[9px] px-2 py-1 rounded font-bold transition-all ${mapLayer === 'police' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-850'}`}
                >
                  👮 Police
                </button>
                <button 
                  onClick={() => setMapLayer(mapLayer === 'hospitals' ? 'normal' : 'hospitals')}
                  className={`block w-full text-[9px] px-2 py-1 rounded font-bold transition-all ${mapLayer === 'hospitals' ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-850'}`}
                >
                  🏥 Hospitals
                </button>
                <button 
                  onClick={() => setMapLayer(mapLayer === 'hotels' ? 'normal' : 'hotels')}
                  className={`block w-full text-[9px] px-2 py-1 rounded font-bold transition-all ${mapLayer === 'hotels' ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-850'}`}
                >
                  🏨 Hotels
                </button>
              </div>
            </div>

            {/* Bottom Actions Router selector */}
            <div className="bg-slate-900 border-t border-slate-850 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3.5">
                <button 
                  onClick={() => { setRouteSelected('safest'); playVoiceAlert("Routing Safest Path. Avoiding Crime Hotspots."); }}
                  className={`py-3 px-2 rounded-xl text-center border font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                    routeSelected === 'safest' 
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-extrabold'
                      : 'bg-slate-950 border-slate-850 text-slate-300'
                  }`}
                >
                  <span className="bg-emerald-500/10 text-[9px] uppercase px-1.5 py-0.5 rounded font-black text-emerald-400">Recommended</span>
                  🛡️ Safest Route
                  <span className="text-[8px] font-normal text-slate-400">Detours high-risk zone</span>
                </button>

                <button 
                  onClick={() => { setRouteSelected('fastest'); playVoiceAlert("Fastest Route loaded. Exercise warning inside pickpocket hotspot."); }}
                  className={`py-3 px-2 rounded-xl text-center border font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                    routeSelected === 'fastest'
                      ? 'bg-red-500/10 border-red-500 text-red-400 font-extrabold'
                      : 'bg-slate-950 border-slate-850 text-slate-300'
                  }`}
                >
                  <span className="bg-slate-800 text-[9px] uppercase px-1.5 py-0.5 rounded font-black text-slate-400">Hotspot Crossed</span>
                  ⚡ Fastest Route
                  <span className="text-[8px] font-normal text-slate-400">Direct, crosses risk zone</span>
                </button>
              </div>
            </div>
          </div>
        );

      case 'wallet':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs font-extrabold uppercase tracking-wide">Digital Passport Wallet</span>
              <div className="w-10"></div>
            </div>

            {/* Passport Slider Container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {/* Blockchain Status Badge */}
              <div className={`p-3 rounded-2xl flex items-center justify-between gap-3 border ${
                currentUser?.blockchainVerified 
                  ? 'bg-emerald-500/5 border-emerald-500/25 text-emerald-400' 
                  : 'bg-yellow-500/5 border-yellow-500/25 text-yellow-400'
              }`}>
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                  <div>
                    <div className="text-[10px] uppercase font-bold tracking-wider">Blockchain Identity Network</div>
                    <div className="text-[9px] font-mono font-medium truncate max-w-[150px]">
                      {currentUser?.blockchainVerified ? 'POLYGON TX: 0x8df...29ca3' : 'KYC Verification Pending'}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                  {currentUser?.blockchainVerified ? 'Verified' : 'Pending'}
                </span>
              </div>

              {/* Digital Passport Card */}
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-950 to-slate-900 border border-blue-500/30 rounded-2xl p-4 shadow-xl shadow-blue-900/10">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl transform translate-x-8 -translate-y-8"></div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-blue-300 bg-blue-500/20 px-2 py-0.5 rounded">Digital Identity Passport</span>
                    <h3 className="text-lg font-bold text-white mt-1">UNITED STATES OF AMERICA</h3>
                  </div>
                  <Shield className="w-7 h-7 text-blue-400" />
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-mono mb-6">
                  <div>
                    <span className="block text-[8px] text-slate-400 uppercase">Surname / Given Names</span>
                    <span className="text-slate-100 font-semibold">{currentUser?.name.toUpperCase()}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-400 uppercase">Passport Number</span>
                    <span className="text-slate-100 font-semibold">{currentUser?.passportNo}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-400 uppercase">Blood Group</span>
                    <span className="text-red-400 font-extrabold">{currentUser?.bloodGroup}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-400 uppercase">Emergency Call</span>
                    <span className="text-slate-100 font-semibold">{currentUser?.emergencyContact.phone}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <div className="text-[9px] text-slate-400 font-mono">
                    HASH: 9A8D...4F82
                  </div>
                  <div className="bg-white p-1 rounded">
                    {/* Mock QR mini code */}
                    <div className="w-7 h-7 bg-slate-950 flex items-center justify-center text-[7px] font-black font-mono text-emerald-400 p-0.5 leading-none">
                      QR ID
                    </div>
                  </div>
                </div>
              </div>

              {/* Medical Information Cards Folder */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-2xl p-4 space-y-3.5">
                <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
                  <HeartPulse className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">Certified Medical Dossier</span>
                </div>
                
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-500">Known Allergies</span>
                    <span className="text-slate-200 font-semibold">{currentUser?.medicalInfo}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-500">Travel Visa Status</span>
                    <span className="text-emerald-400 font-semibold">Schengen Tourist Visa • Active ({currentUser?.visaStatus})</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-500">Medical Insurer</span>
                    <span className="text-slate-200 font-semibold">Allianz Global Travel Safe Policy #AZ-8374902</span>
                  </div>
                </div>
              </div>

              {/* QR Code trigger */}
              <button 
                onClick={() => { playBuzzer(700, 0.1); alert("Simulating local scanner sync..."); }}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 cursor-pointer"
              >
                Scan Passport QR at Airport Checkpoint
              </button>
            </div>
          </div>
        );

      case 'risk':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs font-extrabold uppercase tracking-wide">AI Risk Analyzer</span>
              <div className="w-10"></div>
            </div>

            {/* Inputs sliders */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-4 space-y-3">
                <h3 className="text-xs font-extrabold text-blue-400 uppercase tracking-wide">Live Risk Parameter Simulator</h3>
                <p className="text-[10px] text-slate-400">
                  Drag the sliders to test how local safety and crime dynamics update tourist safety metrics.
                </p>

                {/* Slider 1 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Crowd Density</span>
                    <span className="text-slate-400">{simulatedRiskParams.crowdDensity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={simulatedRiskParams.crowdDensity}
                    onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, crowdDensity: parseInt(e.target.value) }))}
                    className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Slider 2 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Historical Crime Rate</span>
                    <span className="text-slate-400">{simulatedRiskParams.crimeHistory}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={simulatedRiskParams.crimeHistory}
                    onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, crimeHistory: parseInt(e.target.value) }))}
                    className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-red-500"
                  />
                </div>

                {/* Slider 3 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Weather Severity</span>
                    <span className="text-slate-400">{simulatedRiskParams.weatherSeverity}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={simulatedRiskParams.weatherSeverity}
                    onChange={(e) => setSimulatedRiskParams(prev => ({ ...prev, weatherSeverity: parseInt(e.target.value) }))}
                    className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                  />
                </div>

                {/* Time selector */}
                <div className="space-y-1">
                  <span className="block text-xs font-semibold text-slate-300 mb-1">Time of Day</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['Morning', 'Afternoon', 'Evening', 'Night'].map((time) => (
                      <button
                        key={time}
                        onClick={() => setSimulatedRiskParams(prev => ({ ...prev, timeOfDay: time }))}
                        className={`text-[9px] py-1.5 rounded font-bold border transition-all ${
                          simulatedRiskParams.timeOfDay === time 
                            ? 'bg-blue-600 border-blue-500 text-white' 
                            : 'bg-slate-950 border-slate-850 text-slate-400'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dynamic Risk Gauge Result */}
              <div className="bg-slate-900/30 border border-slate-850 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Computed Risk Result</div>
                  <h4 className="text-xl font-bold text-slate-100 mt-0.5">
                    {currentUser?.riskLevel} Risk Level
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[130px]">
                    Current safety score is {currentUser?.safetyScore}/100.
                  </p>
                </div>
                
                <div className={`p-4 rounded-full border ${
                  currentUser?.riskLevel === 'Low' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 animate-pulse' :
                  currentUser?.riskLevel === 'Medium' ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 animate-pulse' :
                  'bg-red-500/10 border-red-500/30 text-red-400 animate-vibrate'
                }`}>
                  <ShieldAlert className="w-8 h-8" />
                </div>
              </div>
            </div>
          </div>
        );

      case 'chat':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              
              <div className="flex flex-col items-center">
                <span className="text-xs font-extrabold uppercase tracking-wide">AI Travel Assistant</span>
                <span className="text-[8px] text-emerald-400 font-semibold">Online • Local AI Engine</span>
              </div>
              
              <select 
                value={chatbotLanguage}
                onChange={(e) => {
                  setChatbotLanguage(e.target.value);
                  playVoiceAlert("Language switched to " + e.target.value);
                }}
                className="bg-slate-850 border border-slate-800 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-300 outline-none"
              >
                <option>English</option>
                <option>Spanish</option>
                <option>Hindi</option>
                <option>Marathi</option>
                <option>German</option>
                <option>French</option>
              </select>
            </div>

            {/* Chat list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {chatMessages.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                >
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-slate-900 border border-slate-850 text-slate-200 rounded-bl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[8px] text-slate-500 mt-1 font-semibold">{msg.time}</span>
                </div>
              ))}
            </div>

            {/* Query recommendations */}
            <div className="bg-slate-950 px-4 py-2 border-t border-slate-850/40 flex gap-1.5 overflow-x-auto whitespace-nowrap">
              {['👮 Nearest Police?', '🏥 Need Hospital?', '🛡️ Safe Area?', '🇮🇹 Help in Italian'].map((rec, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const cleanText = rec.slice(2).trim();
                    setChatInput(cleanText);
                  }}
                  className="bg-slate-900 hover:bg-slate-850 border border-slate-850 text-[10px] font-bold text-slate-300 px-3 py-1.5 rounded-full cursor-pointer transition-all"
                >
                  {rec}
                </button>
              ))}
            </div>

            {/* Input form */}
            <div className="bg-slate-900 border-t border-slate-850 p-3 flex gap-2">
              <input 
                type="text" 
                placeholder="Ask travel security questions..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 outline-none rounded-xl py-2 px-3 text-xs text-slate-200"
              />
              <button 
                onClick={handleSendChat}
                className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-xl transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        );

      case 'incident':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs font-extrabold uppercase tracking-wide">Incident Report Center</span>
              <div className="w-10"></div>
            </div>

            <form onSubmit={handleIncidentSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {incidentSubmitted ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12 animate-fade-in">
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-full text-emerald-400">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-100">Report Hashed & Dispatched</h3>
                  <p className="text-xs text-slate-400 max-w-[200px]">
                    Attached active GPS {currentUser?.location.lat}, {currentUser?.location.lng}. Alerting responders.
                  </p>
                </div>
              ) : (
                <>
                  <div className="bg-slate-900/50 border border-slate-850 rounded-2xl p-3.5 space-y-3">
                    <span className="block text-[9px] uppercase font-bold text-slate-500">Incident Category</span>
                    <div className="grid grid-cols-2 gap-2">
                      {['Theft', 'Accident', 'Harassment', 'Medical Emergency', 'Natural Disaster'].map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => {
                            setIncidentCategory(cat as any);
                            loadMockImage(cat);
                          }}
                          className={`py-2 px-2.5 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer ${
                            incidentCategory === cat 
                              ? 'bg-blue-600 border-blue-500 text-white' 
                              : 'bg-slate-950 border-slate-850 text-slate-400'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-500">Incident Details</label>
                    <textarea 
                      rows={3}
                      placeholder="Describe what occurred, who was involved, and direction of suspect movement..."
                      value={incidentDesc}
                      onChange={(e) => setIncidentDesc(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-3 text-xs outline-none focus:border-blue-500 text-slate-200"
                    />
                  </div>

                  {/* Attachment simulation */}
                  <div className="space-y-1.5">
                    <label className="block text-[9px] uppercase font-bold text-slate-500">Media Attachments</label>
                    
                    {incidentImage ? (
                      <div className="relative rounded-xl border border-slate-850 overflow-hidden bg-slate-900">
                        <img src={incidentImage} alt="Attachment" className="w-full h-32 object-cover" />
                        <button 
                          type="button"
                          onClick={() => setIncidentImage(null)}
                          className="absolute top-2 right-2 bg-slate-950/80 p-1.5 rounded-full hover:bg-slate-900 text-red-400"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3.5">
                        <button 
                          type="button"
                          onClick={() => loadMockImage(incidentCategory)}
                          className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-800 hover:border-slate-600 bg-slate-900/30 py-5 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                        >
                          <ImageIcon className="w-5 h-5 text-blue-400" />
                          <span className="text-[10px] font-semibold">Simulate Photo</span>
                        </button>
                        
                        <button 
                          type="button"
                          onClick={() => { playBuzzer(440, 0.1); alert("Simulated video recording started..."); }}
                          className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-800 hover:border-slate-600 bg-slate-900/30 py-5 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                        >
                          <Video className="w-5 h-5 text-emerald-400" />
                          <span className="text-[10px] font-semibold">Simulate Video</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Auto GPS attachment log */}
                  <div className="bg-slate-900 border border-slate-850 p-3 rounded-xl flex items-center justify-between text-[10px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      GeoTag Attached: {currentUser?.location.lat.toFixed(4)}, {currentUser?.location.lng.toFixed(4)}
                    </span>
                    <span className="text-slate-500 font-mono">Just Now</span>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 py-3 rounded-xl font-bold text-xs hover:from-blue-500 hover:to-blue-600 transition-all cursor-pointer shadow-lg shadow-blue-500/10"
                  >
                    Submit Encrypted Incident Report
                  </button>
                </>
              )}
            </form>
          </div>
        );

      case 'alerts':
        return (
          <div className="h-full flex flex-col bg-slate-950 text-white">
            {/* Header */}
            <div className="bg-slate-900/60 border-b border-slate-850 px-4 py-3 flex items-center justify-between">
              <button onClick={() => setCurrentScreen('dashboard')} className="flex items-center gap-1 text-slate-400 hover:text-white text-xs font-semibold">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <span className="text-xs font-extrabold uppercase tracking-wide">Live Alerts & Advisories</span>
              <div className="w-10"></div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {alerts.map((al, idx) => (
                <div 
                  key={al.id || idx}
                  className={`border rounded-2xl p-3.5 space-y-1.5 animate-fade-in ${
                    al.severity === 'Critical' 
                      ? 'bg-red-500/5 border-red-500/30' 
                      : al.severity === 'Warning' 
                      ? 'bg-yellow-500/5 border-yellow-500/30' 
                      : 'bg-blue-500/5 border-blue-500/30'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className={`text-[8px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded ${
                      al.severity === 'Critical' ? 'bg-red-500/20 text-red-400' :
                      al.severity === 'Warning' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {al.type} Alert
                    </span>
                    <span className="text-[8px] text-slate-500 font-mono">{al.time}</span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-200">{al.title}</h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{al.message}</p>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return <div>Screen not found</div>;
    }
  };

  return (
    <div className="flex flex-col xl:flex-row items-center gap-6 select-none bg-slate-900/40 p-4 xl:p-6 rounded-3xl border border-slate-800 glass-card">
      
      {/* Sensor / Zone Control Hub */}
      <div className="w-full xl:w-56 space-y-4">
        <div className="border-b border-slate-800 pb-2">
          <h4 className="text-sm font-bold text-blue-400 flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            Device Controller
          </h4>
          <span className="text-[10px] text-slate-400">Simulate hardware state events</span>
        </div>

        {/* Zone Simulator Buttons */}
        <div className="space-y-2">
          <label className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider">Geofence Sensor Zone</label>
          <div className="flex flex-col gap-1.5">
            <button 
              onClick={() => setSimulatedZone('Safe')}
              className={`py-2 px-3 text-xs font-bold rounded-xl border text-left transition-all ${
                simulatedZone === 'Safe' 
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-extrabold'
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
              }`}
            >
              🟢 Safe Zone
              <span className="block text-[8px] font-normal text-slate-400 mt-0.5">"You are Safe" message</span>
            </button>

            <button 
              onClick={() => setSimulatedZone('Warning')}
              className={`py-2 px-3 text-xs font-bold rounded-xl border text-left transition-all ${
                simulatedZone === 'Warning' 
                  ? 'bg-yellow-500/10 border-yellow-500 text-yellow-400 font-extrabold'
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
              }`}
            >
              🟡 Warning Zone
              <span className="block text-[8px] font-normal text-slate-400 mt-0.5">"Caution: Stay Alert" buzzer</span>
            </button>

            <button 
              onClick={() => setSimulatedZone('Danger')}
              className={`py-2 px-3 text-xs font-bold rounded-xl border text-left transition-all ${
                simulatedZone === 'Danger' 
                  ? 'bg-red-500/10 border-red-500 text-red-400 font-extrabold'
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
              }`}
            >
              🔴 Danger Zone
              <span className="block text-[8px] font-normal text-slate-400 mt-0.5">High Risk Area buzzer + vibration</span>
            </button>
          </div>
        </div>

        {/* Quick info logs */}
        <div className="bg-slate-950 rounded-xl p-3 border border-slate-850 font-mono text-[9px] space-y-1 text-slate-400">
          <div className="text-[10px] text-blue-400 font-bold mb-1">[HW Logs]</div>
          <div>SPEECH_SYNTH: READY</div>
          <div>VIB_MOTOR: {simulatedZone === 'Danger' ? 'VIBRATING' : 'IDLE'}</div>
          <div>BATTERY: 84% (DISCHARGING)</div>
          <div>IP_NET: 192.168.4.15</div>
        </div>
      </div>

      {/* Mock Physical Phone Framework Wrapper */}
      <div 
        className={`w-[320px] h-[640px] rounded-[48px] bg-slate-950 border-[10px] border-slate-800 p-2 shadow-2xl relative overflow-hidden transition-all duration-300 ${
          simulatedZone === 'Danger' ? 'animate-vibrate border-red-950 shadow-red-950/20' : 
          simulatedZone === 'Warning' ? 'border-yellow-950 shadow-yellow-950/10' : 'border-slate-850'
        }`}
      >
        {/* Dynamic Glowing alert aura overlay */}
        {simulatedZone === 'Danger' && (
          <div className="absolute inset-0 bg-red-500/5 pointer-events-none animate-pulse border-4 border-red-500/35 rounded-[38px] z-50"></div>
        )}
        {simulatedZone === 'Warning' && (
          <div className="absolute inset-0 bg-yellow-500/5 pointer-events-none border-4 border-yellow-500/20 rounded-[38px] z-50"></div>
        )}

        {/* Top Speaker Notch */}
        <div className="absolute top-2.5 left-1/2 transform -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-full z-50 flex items-center justify-between px-3">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-800"></div>
          <div className="w-10 h-1 bg-slate-850 rounded-full"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-blue-500/40"></div>
        </div>

        {/* Hardware Side controls visuals */}
        <div className="absolute -left-[13px] top-24 w-1 h-14 bg-slate-800 rounded-r border-r border-slate-700"></div>
        <div className="absolute -left-[13px] top-40 w-1 h-10 bg-slate-800 rounded-r border-r border-slate-700"></div>
        <div className="absolute -left-[13px] top-52 w-1 h-10 bg-slate-800 rounded-r border-r border-slate-700"></div>

        {/* Main Screen Layout */}
        <div className="w-full h-full rounded-[38px] overflow-hidden flex flex-col bg-slate-950 select-none relative pt-4">
          
          {/* Status Bar */}
          <div className="h-5 px-5 flex justify-between items-center text-[10px] font-semibold text-slate-400 z-40 bg-slate-950">
            <span>22:06</span>
            <div className="flex items-center gap-1">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5 text-emerald-400" />
            </div>
          </div>

          {/* Dynamic Router screen container */}
          <div className="flex-1 overflow-hidden relative">
            {renderScreen()}
          </div>

          {/* Virtual iOS Home Indicator Bar */}
          <div className="h-4 w-full bg-slate-950 flex items-center justify-center z-40">
            <button 
              onClick={() => {
                if (currentScreen !== 'splash' && currentScreen !== 'login') {
                  setCurrentScreen('dashboard');
                }
              }}
              className="w-24 h-1 bg-slate-800 rounded-full hover:bg-slate-600 transition-all"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
