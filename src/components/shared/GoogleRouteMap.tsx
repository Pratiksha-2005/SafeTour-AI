import React, { useEffect, useRef, useState } from 'react';
import type { Tourist } from '../../context/AppStateContext';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface GoogleRouteMapProps {
  mode: 'tourist' | 'admin';
  routeType?: 'safest' | 'fastest' | null;
  mapLayer?: 'normal' | 'crime' | 'flood' | 'police' | 'hospitals' | 'services';
  tourists?: Tourist[];
  selectedTouristId?: string | null;
  onSelectTourist?: (id: string) => void;
  destinationSearch?: string;
}

export const GoogleRouteMap: React.FC<GoogleRouteMapProps> = ({
  mode,
  routeType = null,
  mapLayer = 'normal',
  tourists = [],
  selectedTouristId = null,
  onSelectTourist,
  destinationSearch = ''
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  
  // Keep tracks of google map objects to clean up / redraw
  const googleMapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylinesRef = useRef<any[]>([]);
  const circlesRef = useRef<any[]>([]);

  // Load Google Maps API script dynamically
  useEffect(() => {
    if ((window as any).google && (window as any).google.maps) {
      setMapLoaded(true);
      return;
    }

    const scriptId = 'google-maps-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      // We load without a key (which falls back to developers sandbox with watermarks)
      // but lets the map render interactively in browser!
      script.src = 'https://maps.googleapis.com/maps/api/js?v=weekly';
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      script.onerror = () => {
        setLoadError(true);
        console.error('Failed to load Google Maps script.');
      };
      document.head.appendChild(script);
    }
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || !(window as any).google) return;

    try {
      const google = (window as any).google;
      const initialCenter = { lat: 41.8902, lng: 12.4922 }; // Rome Colosseum

      const mapOptions = {
        center: initialCenter,
        zoom: 14,
        styles: [
          { elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
          { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#334155' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
          { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1e293b' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#020617' }] },
        ],
        disableDefaultUI: mode === 'tourist', // cleaner UI for mobile simulator
        zoomControl: true,
      };

      googleMapInstance.current = new google.maps.Map(mapRef.current, mapOptions);
    } catch (e) {
      console.error('Error initializing Google Maps:', e);
      setLoadError(true);
    }
  }, [mapLoaded, mode]);

  // Handle Map updates (Routes, Markers, overlays)
  useEffect(() => {
    if (!googleMapInstance.current || !(window as any).google) return;

    const google = (window as any).google;
    const map = googleMapInstance.current;

    // 1. Clear existing overlays
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
    polylinesRef.current.forEach(p => p.setMap(null));
    polylinesRef.current = [];
    circlesRef.current.forEach(c => c.setMap(null));
    circlesRef.current = [];

    // Coordinates of Rome landmarks
    const coords = {
      colosseum: { lat: 41.8902, lng: 12.4922 },
      trevi: { lat: 41.9009, lng: 12.4833 },
      pantheon: { lat: 41.8986, lng: 12.4769 },
      spanishSteps: { lat: 41.9056, lng: 12.4823 },
      policeStation: { lat: 41.8988, lng: 12.4950 },
      hospital: { lat: 41.8885, lng: 12.5020 },
      hotel: { lat: 41.9030, lng: 12.4980 }
    };

    // 2. Draw Tourists markers
    tourists.forEach(t => {
      let position = coords.colosseum;
      
      // Handle Sarah's simulated zone shifts
      if (t.id === 'T001') {
        position = { lat: t.location.lat, lng: t.location.lng };
      } else if (t.id === 'T002') {
        position = coords.pantheon;
      } else if (t.id === 'T003') {
        position = coords.trevi;
      } else if (t.id === 'T004') {
        position = coords.spanishSteps;
      }

      const isSelected = selectedTouristId === t.id;

      // Custom marker icon based on safety score
      const color = t.riskLevel === 'Low' ? '#10b981' : t.riskLevel === 'Medium' ? '#fbbf24' : '#ef4444';
      
      const pin = new google.maps.Marker({
        position,
        map,
        title: t.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: isSelected ? 10 : 7,
          fillColor: color,
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: isSelected ? 2 : 1
        }
      });

      // Add click listener
      if (onSelectTourist) {
        pin.addListener('click', () => {
          onSelectTourist(t.id);
        });
      }

      markersRef.current.push(pin);
    });

    // 3. Draw routes for tourist maps view
    if (mode === 'tourist' && routeType) {
      let pathCoords: any[] = [];
      let strokeColor = '#10b981';

      if (routeType === 'fastest') {
        // Direct route cut right through the hotspot (Trevi)
        pathCoords = [
          coords.colosseum,
          { lat: 41.8950, lng: 12.4880 }, // hotspot corridor
          coords.trevi
        ];
        strokeColor = '#ef4444';
      } else if (routeType === 'safest') {
        // Safe detour route avoiding the central hotspot
        pathCoords = [
          coords.colosseum,
          { lat: 41.8880, lng: 12.4750 }, // detour west
          { lat: 41.8970, lng: 12.4720 },
          coords.pantheon,
          coords.trevi
        ];
        strokeColor = '#10b981';
      }

      const polyline = new google.maps.Polyline({
        path: pathCoords,
        geodesic: true,
        strokeColor,
        strokeOpacity: 0.8,
        strokeWeight: 5,
        map
      });

      polylinesRef.current.push(polyline);
    }

    // 4. Overlays Layers
    if (mapLayer === 'crime') {
      // Circle overlay representing theft warning hotspot
      const crimeHotspot = new google.maps.Circle({
        strokeColor: '#ef4444',
        strokeOpacity: 0.8,
        strokeWeight: 1,
        fillColor: '#ef4444',
        fillOpacity: 0.35,
        map,
        center: coords.trevi,
        radius: 200 // 200 meters
      });
      circlesRef.current.push(crimeHotspot);
    } else if (mapLayer === 'flood') {
      // Flooded subway overlay
      const floodHotspot = new google.maps.Circle({
        strokeColor: '#3b82f6',
        strokeOpacity: 0.8,
        strokeWeight: 1,
        fillColor: '#3b82f6',
        fillOpacity: 0.3,
        map,
        center: coords.colosseum,
        radius: 150
      });
      circlesRef.current.push(floodHotspot);
    } else if (mapLayer === 'police') {
      const marker = new google.maps.Marker({
        position: coords.policeStation,
        map,
        title: 'Central Police Station',
        label: '👮'
      });
      markersRef.current.push(marker);
    } else if (mapLayer === 'hospitals') {
      const marker = new google.maps.Marker({
        position: coords.hospital,
        map,
        title: 'Emergency ER',
        label: '🏥'
      });
      markersRef.current.push(marker);
    } else if (mapLayer === 'services') {
      const marker = new google.maps.Marker({
        position: coords.hotel,
        map,
        title: 'National Hotel Rome',
        label: '🏨'
      });
      markersRef.current.push(marker);
    }

    // Center map based on destination search query simulation
    if (destinationSearch.toLowerCase().includes('trevi')) {
      map.panTo(coords.trevi);
    } else if (destinationSearch.toLowerCase().includes('pantheon')) {
      map.panTo(coords.pantheon);
    }

  }, [tourists, routeType, mapLayer, selectedTouristId, mapLoaded, destinationSearch, mode]);

  // Clean fallback rendering if loading fails
  if (loadError) {
    return (
      <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-center p-6 text-slate-500 font-mono text-xs border border-slate-800 rounded-3xl">
        <AlertTriangle className="w-10 h-10 text-yellow-500 mb-2 animate-bounce" />
        <p>Google Maps Sandbox Fallback active.</p>
        <p className="text-[10px] mt-1 text-slate-600">Please check internet access or verify details.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full min-h-[300px] bg-slate-900 rounded-3xl overflow-hidden" />
      {!mapLoaded && (
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-xs font-mono text-slate-400">
          <RefreshCw className="w-5 h-5 text-blue-500 animate-spin mr-2" />
          Loading Google Maps Engine...
        </div>
      )}
    </div>
  );
};
