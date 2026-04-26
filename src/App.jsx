import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

// Veritabanı Bağlantısı
const supabase = createClient(
  'https://syvznkxuubphxmjiclus.supabase.co', 
  'sb_publishable_Y7d16tf3lYRcxjW77XRNsg_MQ758QwX'
);

// Google Maps Anahtarın
const GOOGLE_MAPS_API_KEY = "AIzaSyB-GlhyMQDGb54BBbvhH1BZSGkbA7JD26g";

export default function App() {
  const [view, setView] = useState('admin');
  const [orders, setOrders] = useState([]);
  const [driversLocation, setDriversLocation] = useState([]);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: ['places']
  });

  useEffect(() => {
    fetchData();
    // Konum izni al ve veritabanına gönder
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        updateMyLocation(pos.coords.latitude, pos.coords.longitude);
      });
    }
    // Canlı veri takibi
    const sub = supabase.channel('master').on('postgres_changes', { event: '*', schema: 'public', table: 'drivers' }, () => fetchData()).subscribe();
    return () => { supabase.removeChannel(sub); };
  }, []);

  const fetchData = async () => {
    const { data } = await supabase.from('drivers').select('*').order('id', { ascending: false });
    if (data) {
      setOrders(data);
      const locations = data.filter(d => d.phone === "CANLI_KONUM").map(d => ({
        id: d.id,
        name: d.full_name,
        lat: parseFloat(d.address.split(',')[0]),
        lng: parseFloat(d.address.split(',')[1])
      }));
      setDriversLocation(locations);
    }
  };

  const updateMyLocation = async (lat, lng) => {
    await supabase.from('drivers').upsert({
      id: 9999, 
      full_name: "🚚 TEST-SOFOR", 
      address: `${lat},${lng}`, 
      phone: "CANLI_KONUM"
    });
  };

  return (
    <div style={{ background: '#020617', minHeight: '100vh', padding: '15px', color: '#fff', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#38bdf8', margin: 0 }}>MASTERCONTROL 🛰️</h2>
        <button 
          onClick={() => setView(view === 'map' ? 'admin' : 'map')}
          style={{ background: '#f59e0b', color: '#000', padding: '10px 20px', borderRadius: '12px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {view === 'map' ? '📋 LİSTE' : '📍 HARİTA'}
        </button>
      </div>

      {view === 'map' ? (
        <div style={{ height: '75vh', width: '100%', borderRadius: '20px', overflow: 'hidden', border: '2px solid #38bdf8' }}>
          {isLoaded ? (
            <GoogleMap
              mapContainerStyle={{ width: '100%', height: '100%' }}
              center={driversLocation[0] || { lat: 52.52, lng: 13.40 }}
              zoom={13}
              options={{ styles: darkMapStyle }}
            >
              {driversLocation.map(loc => (
                <Marker key={loc.id} position={{ lat: loc.lat, lng: loc.lng }} label={{ text: loc.name, color: 'white', fontWeight: 'bold' }} />
              ))}
            </GoogleMap>
          ) : <div>Harita Yükleniyor...</div>}
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {orders.filter(o => o.phone !== "CANLI_KONUM").map(order => (
            <div key={order.id} style={{ background: '#0f172a', padding: '15px', borderRadius: '15px', borderLeft: '6px solid #38bdf8' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 'bold', fontSize: '18px' }}>{order.full_name}</span>
                <button 
                  onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.address)}`)}
                  style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '10px 15px', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  📍 NAVİGASYON
                </button>
              </div>
              <div style={{ color: '#94a3b8', marginTop: '10px' }}>{order.address}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const darkMapStyle = [{"elementType":"geometry","stylers":[{"color":"#242f3e"}]},{"elementType":"labels.text.fill","stylers":[{"color":"#746855"}]},{"featureType":"road","elementType":"geometry","stylers":[{"color":"#38414e"}]}];