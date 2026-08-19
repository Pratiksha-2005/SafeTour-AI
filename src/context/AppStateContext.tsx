import React, { createContext, useContext, useState, useEffect } from 'react';

// Interfaces for our state model
export interface Tourist {
  id: string;
  name: string;
  avatar: string;
  location: { lat: number; lng: number; address: string };
  safetyScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  activeStatus: 'Active' | 'Offline';
  phone: string;
  email: string;
  passportNo: string;
  visaStatus: 'Verified' | 'Pending' | 'None';
  blockchainVerified: boolean;
  bloodGroup: string;
  emergencyContact: { name: string; relation: string; phone: string };
  medicalInfo: string;
  allergies: string;
  medicalConditions: string;
  insurancePolicy: string;
  lastSeen: string;
  nationality: string;
}

export interface IncidentReport {
  id: string;
  category: 'Theft' | 'Accident' | 'Harassment' | 'Medical Emergency' | 'Natural Disaster' | 'Lost Passport';
  description: string;
  image?: string;
  video?: string;
  voice?: string;
  gps: { lat: number; lng: number; address: string };
  timestamp: string;
  status: 'Pending' | 'Dispatched' | 'Resolved';
  touristName: string;
}

export interface SOSRequest {
  id: string;
  touristId: string;
  touristName: string;
  touristPhoto: string;
  location: { lat: number; lng: number; address: string };
  medicalDetails: string;
  emergencyContact: string;
  status: 'Received' | 'Accepted' | 'Dispatched' | 'In Progress' | 'Resolved';
  timestamp: string;
  assignedOfficer?: string;
  timeline: Array<{ stage: string; time: string; note: string }>;
}

export interface AlertNotification {
  id: string;
  type: 'Weather' | 'Crime' | 'Emergency' | 'Travel Advisory' | 'Missing Person';
  title: string;
  message: string;
  time: string;
  severity: 'Info' | 'Warning' | 'Critical';
}

export interface TravelTimelineItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  status: 'completed' | 'upcoming' | 'current';
}

export interface Authority {
  id: string;
  name: string;
  avatar: string;
  role: string;
  badgeNumber: string;
  zone: string;
  status: 'Active' | 'Inactive';
}

export interface RiskZone {
  id: string;
  name: string;
  riskLevel: 'Safe' | 'Caution' | 'Danger';
  coordinates: { lat: number; lng: number };
  radius: number; // in meters
  description: string;
}

export interface AuditLog {
  id: string;
  action: string;
  category: 'Login' | 'User' | 'RiskZone' | 'Incident' | 'Admin' | 'Blockchain';
  actor: string;
  timestamp: string;
  details: string;
}

export interface SystemApiStatus {
  maps: 'Online' | 'Offline';
  weather: 'Online' | 'Offline';
  ai: 'Online' | 'Offline';
  blockchain: 'Online' | 'Offline';
  database: 'Online' | 'Offline';
  mapsLatency: number;
  weatherLatency: number;
  aiLatency: number;
  blockchainLatency: number;
  databaseLatency: number;
}

interface AppState {
  tourists: Tourist[];
  setTourists: React.Dispatch<React.SetStateAction<Tourist[]>>;
  incidents: IncidentReport[];
  setIncidents: React.Dispatch<React.SetStateAction<IncidentReport[]>>;
  sosRequests: SOSRequest[];
  setSosRequests: React.Dispatch<React.SetStateAction<SOSRequest[]>>;
  alerts: AlertNotification[];
  timelineItems: TravelTimelineItem[];
  
  // Admin entities
  authorities: Authority[];
  setAuthorities: React.Dispatch<React.SetStateAction<Authority[]>>;
  riskZones: RiskZone[];
  setRiskZones: React.Dispatch<React.SetStateAction<RiskZone[]>>;
  auditLogs: AuditLog[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  systemApiStatus: SystemApiStatus;
  setSystemApiStatus: React.Dispatch<React.SetStateAction<SystemApiStatus>>;
  
  // Simulated Tourist App Context
  currentUser: Tourist | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<Tourist | null>>;
  simulatedZone: 'Safe' | 'Warning' | 'Danger';
  setSimulatedZone: (zone: 'Safe' | 'Warning' | 'Danger') => void;
  
  // Safety Modes
  safetyModes: {
    womenSafety: boolean;
    seniorSafety: boolean;
    childSafety: boolean;
  };
  toggleSafetyMode: (mode: 'womenSafety' | 'seniorSafety' | 'childSafety') => void;

  // Simulated AI Risk Parameters
  simulatedRiskParams: {
    crowdDensity: number; // 0 to 100
    crimeHistory: number; // 0 to 100
    weatherSeverity: number; // 0 to 100
    timeOfDay: string; // "Morning" | "Afternoon" | "Evening" | "Night"
    trafficDensity: number; // 0 to 100
    locationName: string;
  };
  setSimulatedRiskParams: React.Dispatch<React.SetStateAction<{
    crowdDensity: number;
    crimeHistory: number;
    weatherSeverity: number;
    timeOfDay: string;
    trafficDensity: number;
    locationName: string;
  }>>;
  
  // App functions
  triggerSOS: (medicalDetails: string, emergencyContact: string) => void;
  cancelSOS: (id: string) => void;
  updateSOSStatus: (id: string, status: SOSRequest['status'], officer?: string, note?: string) => void;
  reportIncident: (incident: Omit<IncidentReport, 'id' | 'timestamp' | 'status' | 'touristName' | 'gps'>) => void;
  resolveIncident: (id: string) => void;
  dispatchIncident: (id: string) => void;
  verifyTouristIdentity: (touristId: string) => void;
  
  // Admin functions
  addRiskZone: (zone: Omit<RiskZone, 'id'>) => void;
  editRiskZone: (id: string, zone: Partial<RiskZone>) => void;
  removeRiskZone: (id: string) => void;
  toggleUserStatus: (id: string, role: 'tourist' | 'authority') => void;
  changeUserRole: (id: string, currentRole: 'tourist' | 'authority', newRole: string) => void;
  addAuditLog: (action: string, category: AuditLog['category'], actor: string, details: string) => void;
  
  // System preferences
  themeMode: 'Professional' | 'Modern' | 'Minimal' | 'Glassmorphic';
  setThemeMode: (theme: 'Professional' | 'Modern' | 'Minimal' | 'Glassmorphic') => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  appLanguage: string;
  setAppLanguage: (lang: string) => void;
}

const AppStateContext = createContext<AppState | undefined>(undefined);


// Initial Seed Data
const initialTourists: Tourist[] = [
  {
    id: 'T001',
    name: 'Sarah Connor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    location: { lat: 41.9028, lng: 12.4964, address: 'Colosseum, Rome, Italy' },
    safetyScore: 94,
    riskLevel: 'Low',
    activeStatus: 'Active',
    phone: '+1 555-0199',
    email: 'sarah.c@gmail.com',
    passportNo: 'US94837582',
    visaStatus: 'Verified',
    blockchainVerified: true,
    bloodGroup: 'O+',
    emergencyContact: { name: 'John Connor', relation: 'Son', phone: '+1 555-0100' },
    medicalInfo: 'Penicillin allergy',
    allergies: 'Penicillin, Shellfish',
    medicalConditions: 'Asthma (Mild)',
    insurancePolicy: 'Allianz Global #AZ-99234',
    lastSeen: 'Just now',
    nationality: 'United States'
  },
  {
    id: 'T002',
    name: 'David Miller',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    location: { lat: 41.8986, lng: 12.4769, address: 'Pantheon, Rome, Italy' },
    safetyScore: 78,
    riskLevel: 'Medium',
    activeStatus: 'Active',
    phone: '+44 7700 900077',
    email: 'david.miller@gmail.com',
    passportNo: 'UK5582910',
    visaStatus: 'Verified',
    blockchainVerified: true,
    bloodGroup: 'A-',
    emergencyContact: { name: 'Emma Miller', relation: 'Spouse', phone: '+44 7700 900088' },
    medicalInfo: 'Carries inhaler',
    allergies: 'None',
    medicalConditions: 'Asthma',
    insurancePolicy: 'AXA Travel #AX-22941',
    lastSeen: '5 mins ago',
    nationality: 'United Kingdom'
  },
  {
    id: 'T003',
    name: 'Yuki Tanaka',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    location: { lat: 41.9009, lng: 12.4833, address: 'Trevi Fountain, Rome, Italy' },
    safetyScore: 42,
    riskLevel: 'High',
    activeStatus: 'Active',
    phone: '+81 90-8888-7777',
    email: 'y.tanaka@yahoo.co.jp',
    passportNo: 'JP8274092',
    visaStatus: 'Pending',
    blockchainVerified: false,
    bloodGroup: 'B+',
    emergencyContact: { name: 'Kenji Tanaka', relation: 'Father', phone: '+81 90-8888-6666' },
    medicalInfo: 'None',
    allergies: 'Peanuts',
    medicalConditions: 'None',
    insurancePolicy: 'Tokio Marine #TM-39485',
    lastSeen: '12 mins ago',
    nationality: 'Japan'
  },
  {
    id: 'T004',
    name: 'Carlos Ruiz',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    location: { lat: 41.9056, lng: 12.4823, address: 'Spanish Steps, Rome, Italy' },
    safetyScore: 88,
    riskLevel: 'Low',
    activeStatus: 'Offline',
    phone: '+34 612 345 678',
    email: 'carlos.ruiz@es.org',
    passportNo: 'ES1928374',
    visaStatus: 'Verified',
    blockchainVerified: true,
    bloodGroup: 'AB+',
    emergencyContact: { name: 'Maria Ruiz', relation: 'Mother', phone: '+34-612-999-999' },
    medicalInfo: 'Diabetic type 2',
    allergies: 'Lactose',
    medicalConditions: 'Type-2 Diabetes',
    insurancePolicy: 'Mapfre Travel #MF-44820',
    lastSeen: '1 hour ago',
    nationality: 'Spain'
  }
];

const initialAlerts: AlertNotification[] = [
  {
    id: 'A001',
    type: 'Weather',
    title: 'Severe Thunderstorm Alert',
    message: 'Storm cells approaching central Rome area. High risk of lightning and localized flooding in subway tunnels.',
    time: '5 mins ago',
    severity: 'Critical'
  },
  {
    id: 'A002',
    type: 'Crime',
    title: 'Pickpocket Risk: Trevi Fountain Area',
    message: 'Active syndicate targeting foreign tourist bags in crowded plazas. Keep personal devices secured.',
    time: '30 mins ago',
    severity: 'Warning'
  },
  {
    id: 'A003',
    type: 'Travel Advisory',
    title: 'Transit Strike Scheduled',
    message: 'Metro A & B lines operating at 30% capacity due to national union labor strike.',
    time: '2 hours ago',
    severity: 'Info'
  }
];

const initialTimeline: TravelTimelineItem[] = [
  { id: 'TL1', title: 'Arrival at Rome Fiumicino Airport', date: 'Aug 02', time: '10:15 AM', location: 'Terminal 3', status: 'completed' },
  { id: 'TL2', title: 'Hotel Check-in', date: 'Aug 02', time: '12:30 PM', location: 'Hotel Nazionale Rome', status: 'completed' },
  { id: 'TL3', title: 'Colosseum Guided Tour', date: 'Aug 02', time: '03:00 PM', location: 'Piazza del Colosseo', status: 'current' },
  { id: 'TL4', title: 'Trevi Fountain Evening Stroll', date: 'Aug 03', time: '08:00 PM', location: 'Piazza di Trevi', status: 'upcoming' },
  { id: 'TL5', title: 'Vatican Museums Visit', date: 'Aug 04', time: '09:30 AM', location: 'Vatican City', status: 'upcoming' }
];

const initialAuthorities: Authority[] = [
  {
    id: 'A001',
    name: 'Officer Marcus',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    role: 'Police Officer',
    badgeNumber: 'PD-8829',
    zone: 'Trevi Fountain',
    status: 'Active'
  },
  {
    id: 'A002',
    name: 'Officer Davis',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    role: 'Police Officer',
    badgeNumber: 'PD-1102',
    zone: 'Colosseum Area',
    status: 'Active'
  },
  {
    id: 'A003',
    name: 'Officer Chen',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    role: 'Response Dispatcher',
    badgeNumber: 'PD-4491',
    zone: 'Command Center',
    status: 'Active'
  },
  {
    id: 'A004',
    name: 'Officer Lopez',
    avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150',
    role: 'Response Dispatcher',
    badgeNumber: 'PD-3058',
    zone: 'Command Center',
    status: 'Inactive'
  }
];

const initialRiskZones: RiskZone[] = [
  {
    id: 'Z001',
    name: 'Trevi Fountain Hotspot',
    riskLevel: 'Caution',
    coordinates: { lat: 41.9009, lng: 12.4833 },
    radius: 200,
    description: 'Active pickpocket syndicate targeting tourists.'
  },
  {
    id: 'Z002',
    name: 'Colosseum Security Zone',
    riskLevel: 'Safe',
    coordinates: { lat: 41.8902, lng: 12.4922 },
    radius: 300,
    description: 'High presence of police patrol. Secure.'
  },
  {
    id: 'Z003',
    name: 'Spanish Steps Corridor',
    riskLevel: 'Caution',
    coordinates: { lat: 41.9056, lng: 12.4823 },
    radius: 150,
    description: 'Moderate pickpocket incidents reported in peak hours.'
  },
  {
    id: 'Z004',
    name: 'Esquilino Alleyways',
    riskLevel: 'Danger',
    coordinates: { lat: 41.8955, lng: 12.5050 },
    radius: 250,
    description: 'Dark alleys, multiple violent harassment incidents logged.'
  },
  {
    id: 'Z005',
    name: 'Vatican Plaza',
    riskLevel: 'Safe',
    coordinates: { lat: 41.9022, lng: 12.4539 },
    radius: 250,
    description: 'Strict government security check. Very safe.'
  }
];

const initialAuditLogs: AuditLog[] = [
  {
    id: 'LOG101',
    action: 'System Init',
    category: 'Admin',
    actor: 'System Daemon',
    timestamp: new Date(Date.now() - 36000000).toISOString(),
    details: 'SafeTour AI platforms engine initialization completed. Node active.'
  },
  {
    id: 'LOG102',
    action: 'Admin Login',
    category: 'Login',
    actor: 'admin@safetour.ai',
    timestamp: new Date(Date.now() - 30000000).toISOString(),
    details: 'Successful login. Role: SYSTEM_ADMINISTRATOR. Source IP: 192.168.1.45.'
  },
  {
    id: 'LOG103',
    action: 'Zone Warning Adjusted',
    category: 'RiskZone',
    actor: 'admin@safetour.ai',
    timestamp: new Date(Date.now() - 25000000).toISOString(),
    details: 'Esquilino Alleyways danger boundaries updated, geofence trigger radius scaled to 250m.'
  },
  {
    id: 'LOG104',
    action: 'Identity Checked',
    category: 'Blockchain',
    actor: 'Officer Marcus',
    timestamp: new Date(Date.now() - 15000000).toISOString(),
    details: 'Verified Sarah Connor passport US94837582 and stored crypt hash on Polygon block #192,845.'
  },
  {
    id: 'LOG105',
    action: 'Incident Dispatched',
    category: 'Incident',
    actor: 'Officer Chen',
    timestamp: new Date(Date.now() - 5000000).toISOString(),
    details: 'Dispatched emergency squad PD-8829 to Spanish Steps for report INC001.'
  }
];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {

  const [tourists, setTourists] = useState<Tourist[]>(initialTourists);
  const [alerts, setAlerts] = useState<AlertNotification[]>(initialAlerts);
  const [timelineItems] = useState<TravelTimelineItem[]>(initialTimeline);
  
  // Default Mobile User is Sarah Connor (T001)
  const [currentUser, setCurrentUser] = useState<Tourist | null>(initialTourists[0]);
  const [simulatedZone, setSimulatedZone] = useState<'Safe' | 'Warning' | 'Danger'>('Safe');
  const [themeMode, setThemeMode] = useState<'Professional' | 'Modern' | 'Minimal' | 'Glassmorphic'>('Glassmorphic');
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [appLanguage, setAppLanguage] = useState<string>('English');

  // Admin states
  const [authorities, setAuthorities] = useState<Authority[]>(initialAuthorities);
  const [riskZones, setRiskZones] = useState<RiskZone[]>(initialRiskZones);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [systemApiStatus, setSystemApiStatus] = useState<SystemApiStatus>({
    maps: 'Online',
    weather: 'Online',
    ai: 'Online',
    blockchain: 'Online',
    database: 'Online',
    mapsLatency: 42,
    weatherLatency: 124,
    aiLatency: 88,
    blockchainLatency: 156,
    databaseLatency: 12
  });

  // Safety Modes state
  const [safetyModes, setSafetyModes] = useState({
    womenSafety: false,
    seniorSafety: false,
    childSafety: false
  });
  
  // Dynamic AI Risk Parameters in Mobile App Simulator
  const [simulatedRiskParams, setSimulatedRiskParams] = useState({
    crowdDensity: 30,
    crimeHistory: 10,
    weatherSeverity: 10,
    timeOfDay: 'Afternoon',
    trafficDensity: 20,
    locationName: 'Colosseum Area, Rome'
  });

  const [incidents, setIncidents] = useState<IncidentReport[]>([
    {
      id: 'INC001',
      category: 'Theft',
      description: 'Handbag snatched containing physical passport, visa papers, and cash near Spanish Steps.',
      gps: { lat: 41.9056, lng: 12.4823, address: 'Spanish Steps, Rome, Italy' },
      timestamp: '2026-08-02T19:42:00Z',
      status: 'Dispatched',
      touristName: 'David Miller'
    },
    {
      id: 'INC002',
      category: 'Lost Passport',
      description: 'Lost wallet with digital identity cards at Trevi metro terminal. Requesting emergency travel pass.',
      gps: { lat: 41.9009, lng: 12.4833, address: 'Trevi Metro Station, Rome, Italy' },
      timestamp: '2026-08-02T20:10:00Z',
      status: 'Pending',
      touristName: 'Yuki Tanaka'
    }
  ]);

  const [sosRequests, setSosRequests] = useState<SOSRequest[]>([
    {
      id: 'SOS101',
      touristId: 'T003',
      touristName: 'Yuki Tanaka',
      touristPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      location: { lat: 41.9009, lng: 12.4833, address: 'Trevi Fountain Area, Rome' },
      medicalDetails: 'Peanuts allergy. Carrying asthma inhaler.',
      emergencyContact: 'Kenji Tanaka (Father): +81 90-8888-6666',
      status: 'In Progress',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      assignedOfficer: 'Officer Marcus',
      timeline: [
        { stage: 'Received', time: '22:10', note: 'SOS broadcast detected' },
        { stage: 'Accepted', time: '22:11', note: 'Officer Marcus assigned' },
        { stage: 'Dispatched', time: '22:12', note: 'First responder unit dispatched to Trevi' }
      ]
    }
  ]);

  const toggleSafetyMode = (mode: 'womenSafety' | 'seniorSafety' | 'childSafety') => {
    setSafetyModes(prev => ({
      ...prev,
      [mode]: !prev[mode]
    }));
  };

  // Calculate dynamic safety score for currentUser based on simulated zones & AI risk parameters
  useEffect(() => {
    if (!currentUser) return;
    
    let baseScore = 100;
    
    // Impact of geofence zones
    if (simulatedZone === 'Warning') baseScore -= 18;
    if (simulatedZone === 'Danger') baseScore -= 52;
    
    // Impact of AI Risk parameters
    baseScore -= (simulatedRiskParams.crowdDensity * 0.15);
    baseScore -= (simulatedRiskParams.crimeHistory * 0.25);
    baseScore -= (simulatedRiskParams.weatherSeverity * 0.15);
    baseScore -= (simulatedRiskParams.trafficDensity * 0.10);
    
    if (simulatedRiskParams.timeOfDay === 'Night') baseScore -= 12;
    if (simulatedRiskParams.timeOfDay === 'Evening') baseScore -= 5;

    // Safety Modes slight boost in caution
    if (safetyModes.womenSafety) baseScore = Math.max(10, baseScore - 3); 
    
    const finalScore = Math.max(10, Math.min(100, Math.round(baseScore)));
    
    let computedRisk: 'Low' | 'Medium' | 'High' = 'Low';
    if (finalScore < 50) computedRisk = 'High';
    else if (finalScore < 78) computedRisk = 'Medium';

    // Update currentUser state and main tourists list
    setCurrentUser(prev => {
      if (!prev) return null;
      return { ...prev, safetyScore: finalScore, riskLevel: computedRisk };
    });

    setTourists(prev => 
      prev.map(t => t.id === currentUser.id ? { ...t, safetyScore: finalScore, riskLevel: computedRisk } : t)
    );
  }, [simulatedZone, simulatedRiskParams, currentUser?.id, safetyModes]);

  // Synchronize tourist zones on map
  useEffect(() => {
    if (!currentUser) return;
    let address = 'Colosseum, Rome, Italy';
    let lat = 41.9028;
    let lng = 12.4964;
    
    if (simulatedZone === 'Warning') {
      address = 'Via di San Giovanni in Laterano (High Pickpocket Warning Zone)';
      lat = 41.8902;
      lng = 12.4984;
    } else if (simulatedZone === 'Danger') {
      address = 'Esquilino Dark Alleyways (High Crime Danger Zone)';
      lat = 41.8955;
      lng = 12.5050;
    }
    
    setCurrentUser(prev => {
      if (!prev) return null;
      return { ...prev, location: { lat, lng, address } };
    });
    
    setTourists(prev => 
      prev.map(t => t.id === currentUser.id ? { ...t, location: { lat, lng, address } } : t)
    );
  }, [simulatedZone, currentUser?.id]);

  const triggerSOS = (medicalDetails: string, emergencyContact: string) => {
    if (!currentUser) return;
    
    const newSOS: SOSRequest = {
      id: `SOS${Math.floor(100 + Math.random() * 900)}`,
      touristId: currentUser.id,
      touristName: currentUser.name,
      touristPhoto: currentUser.avatar,
      location: currentUser.location,
      medicalDetails: medicalDetails || currentUser.medicalInfo || 'Penicillin allergy',
      emergencyContact: emergencyContact || `${currentUser.emergencyContact.name} (${currentUser.emergencyContact.relation}): ${currentUser.emergencyContact.phone}`,
      status: 'Received',
      timestamp: new Date().toISOString(),
      timeline: [
        { stage: 'Received', time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), note: 'Emergency SOS Signal Received on-chain.' }
      ]
    };
    
    setSosRequests(prev => [newSOS, ...prev]);

    // Update alerts list with critical SOS incident
    const sosAlert: AlertNotification = {
      id: `A${Math.floor(100 + Math.random() * 900)}`,
      type: 'Emergency',
      title: `SOS ACTIVATED: ${currentUser.name}`,
      message: `Emergency SOS triggered at ${currentUser.location.address}. Medical condition: ${newSOS.medicalDetails}`,
      time: 'Just now',
      severity: 'Critical'
    };
    setAlerts(prev => [sosAlert, ...prev]);
  };

  const cancelSOS = (id: string) => {
    setSosRequests(prev => prev.filter(s => s.id !== id));
  };

  const updateSOSStatus = (id: string, status: SOSRequest['status'], officer?: string, note?: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setSosRequests(prev =>
      prev.map(s => {
        if (s.id === id) {
          const updatedTimeline = [...s.timeline, { stage: status, time: timeStr, note: note || `SOS status shifted to ${status}.` }];
          return {
            ...s,
            status,
            assignedOfficer: officer || s.assignedOfficer || 'Officer Davis',
            timeline: updatedTimeline
          };
        }
        return s;
      })
    );

    // If currentUser triggered this SOS, let them see response notes in the app alert logs
    const statusAlert: AlertNotification = {
      id: `A${Math.floor(100 + Math.random() * 900)}`,
      type: 'Emergency',
      title: `SOS Alert Status: ${status}`,
      message: note || `Crisis responders shifted status to ${status}. Assigned Responder: ${officer || 'Officer Davis'}`,
      time: 'Just now',
      severity: 'Info'
    };
    setAlerts(prev => [statusAlert, ...prev]);
  };

  const reportIncident = (incident: Omit<IncidentReport, 'id' | 'timestamp' | 'status' | 'touristName' | 'gps'>) => {
    if (!currentUser) return;

    const newIncident: IncidentReport = {
      ...incident,
      id: `INC${Math.floor(100 + Math.random() * 900)}`,
      gps: currentUser.location,
      timestamp: new Date().toISOString(),
      status: 'Pending',
      touristName: currentUser.name
    };

    setIncidents(prev => [newIncident, ...prev]);
    
    // Add warning alert
    const incidentAlert: AlertNotification = {
      id: `A${Math.floor(100 + Math.random() * 900)}`,
      type: 'Crime',
      title: `Incident: ${incident.category}`,
      message: `${currentUser.name} reported: ${incident.description}`,
      time: 'Just now',
      severity: 'Warning'
    };
    setAlerts(prev => [incidentAlert, ...prev]);
  };

  const dispatchIncident = (id: string) => {
    setIncidents(prev =>
      prev.map(i => i.id === id ? { ...i, status: 'Dispatched' } : i)
    );
  };

  const resolveIncident = (id: string) => {
    setIncidents(prev =>
      prev.map(i => i.id === id ? { ...i, status: 'Resolved' } : i)
    );
  };

  const verifyTouristIdentity = (touristId: string) => {
    setTourists(prev =>
      prev.map(t => {
        if (t.id === touristId) {
          return { ...t, visaStatus: 'Verified', blockchainVerified: true };
        }
        return t;
      })
    );
    
    if (currentUser?.id === touristId) {
      setCurrentUser(prev => {
        if (!prev) return null;
        return { ...prev, visaStatus: 'Verified', blockchainVerified: true };
      });
    }

    // Add notification alert
    const blockAlert: AlertNotification = {
      id: `A${Math.floor(100 + Math.random() * 900)}`,
      type: 'Travel Advisory',
      title: `KYC Authenticated: ID verified`,
      message: `Blockchain Passport verification successful on Polygon Network. Gas Fee: 0.0034 MATIC.`,
      time: 'Just now',
      severity: 'Info'
    };
    setAlerts(prev => [blockAlert, ...prev]);
  };

  // Admin Actions Implementation
  const addAuditLog = (action: string, category: AuditLog['category'], actor: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG${Math.floor(100 + Math.random() * 900)}`,
      action,
      category,
      actor,
      timestamp: new Date().toISOString(),
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const addRiskZone = (zone: Omit<RiskZone, 'id'>) => {
    const newZone: RiskZone = {
      ...zone,
      id: `Z${Math.floor(100 + Math.random() * 900)}`
    };
    setRiskZones(prev => [...prev, newZone]);
    addAuditLog('Zone Created', 'RiskZone', 'admin@safetour.ai', `Created zone "${zone.name}" with risk: ${zone.riskLevel}`);
  };

  const editRiskZone = (id: string, updatedFields: Partial<RiskZone>) => {
    setRiskZones(prev => prev.map(z => z.id === id ? { ...z, ...updatedFields } : z));
    const target = riskZones.find(z => z.id === id);
    addAuditLog('Zone Updated', 'RiskZone', 'admin@safetour.ai', `Updated fields for zone "${target?.name || id}": ${Object.keys(updatedFields).join(', ')}`);
  };

  const removeRiskZone = (id: string) => {
    const target = riskZones.find(z => z.id === id);
    setRiskZones(prev => prev.filter(z => z.id !== id));
    addAuditLog('Zone Deleted', 'RiskZone', 'admin@safetour.ai', `Removed zone "${target?.name || id}"`);
  };

  const toggleUserStatus = (id: string, role: 'tourist' | 'authority') => {
    if (role === 'tourist') {
      setTourists(prev => prev.map(t => {
        if (t.id === id) {
          const newStatus = t.activeStatus === 'Active' ? 'Offline' : 'Active';
          addAuditLog('User Status Toggle', 'User', 'admin@safetour.ai', `Set tourist "${t.name}" active status to ${newStatus}`);
          return { ...t, activeStatus: newStatus };
        }
        return t;
      }));
    } else {
      setAuthorities(prev => prev.map(a => {
        if (a.id === id) {
          const newStatus = a.status === 'Active' ? 'Inactive' : 'Active';
          addAuditLog('User Status Toggle', 'User', 'admin@safetour.ai', `Set authority "${a.name}" active status to ${newStatus}`);
          return { ...a, status: newStatus };
        }
        return a;
      }));
    }
  };

  const changeUserRole = (id: string, currentRole: 'tourist' | 'authority', newRole: string) => {
    if (currentRole === 'authority') {
      setAuthorities(prev => prev.map(a => {
        if (a.id === id) {
          addAuditLog('User Role Updated', 'User', 'admin@safetour.ai', `Changed authority "${a.name}" role to "${newRole}"`);
          return { ...a, role: newRole };
        }
        return a;
      }));
    }
  };

  return (
    <AppStateContext.Provider value={{
      tourists,
      setTourists,
      incidents,
      setIncidents,
      sosRequests,
      setSosRequests,
      alerts,
      timelineItems,
      authorities,
      setAuthorities,
      riskZones,
      setRiskZones,
      auditLogs,
      setAuditLogs,
      systemApiStatus,
      setSystemApiStatus,
      currentUser,
      setCurrentUser,
      simulatedZone,
      setSimulatedZone,
      safetyModes,
      toggleSafetyMode,
      simulatedRiskParams,
      setSimulatedRiskParams,
      triggerSOS,
      cancelSOS,
      updateSOSStatus,
      reportIncident,
      resolveIncident,
      dispatchIncident,
      verifyTouristIdentity,
      addRiskZone,
      editRiskZone,
      removeRiskZone,
      toggleUserStatus,
      changeUserRole,
      addAuditLog,
      themeMode,
      setThemeMode,
      darkMode,
      setDarkMode,
      appLanguage,
      setAppLanguage
    }}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};
