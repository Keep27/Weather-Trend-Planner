import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function App() {
  const [city, setCity] = useState('Lusaka');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { handleSearch(); }, []);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
      const geoData = await geoRes.json();
      if (!geoData.results) return;
      
      const { latitude, longitude, name } = geoData.results[0];
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,precipitation_probability_max&current_weather=true&timezone=auto`);
      const data = await res.json();

      setWeather({
        name,
        currentTemp: Math.round(data.current_weather.temperature),
        daily: data.daily.time.map((t, i) => ({
          label: new Date(t).toLocaleDateString('en-US', { weekday: 'short' }),
          max: Math.round(data.daily.temperature_2m_max[i]),
          rain: data.daily.precipitation_probability_max[i]
        }))
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const getInsight = () => {
    if (!weather) return null;
    const hotDay = weather.daily.find(d => d.max > 35);
    const rainDay = weather.daily.find(d => d.rain > 60);
    if (hotDay) return { type: 'danger', icon: '🔥', msg: `Heat Warning: ${hotDay.label} (${hotDay.max}°C)` };
    if (rainDay) return { type: 'warning', icon: '🌧️', msg: `Rain Alert: ${rainDay.rain}% on ${rainDay.label}` };
    return { type: 'success', icon: '✨', msg: "Clear skies ahead. Perfect for outdoor plans." };
  };

  const insight = getInsight();

  // STYLES OBJECT
  const s = {
    card: { background: 'var(--glass)', backdropFilter: 'blur(16px)', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.4)', padding: '30px', boxShadow: '0 10px 40px rgba(0,0,0,0.04)', marginBottom: '24px' },
    title: { fontSize: '0.85rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-soft)', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '12px', marginBottom: '20px', display: 'block' },
    input: { background: '#f1f5f9', border: 'none', borderRadius: '12px', padding: '12px 18px', fontSize: '1rem', width: '100%', outline: 'none', transition: 'all 0.2s' }
  };

  return (
    <div style={{ maxWidth: '850px', margin: '40px auto', padding: '0 20px' }}>
      
      {/* 1. SEARCH SECTION (Mockup Requirement) */}
      <div style={s.card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontWeight: '700', color: 'var(--text-dark)' }}>City:</span>
          <input 
            style={s.input} 
            value={city} 
            onChange={e => setCity(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="Search city..."
          />
          <button 
            onClick={handleSearch}
            style={{ background: 'var(--accent)', color: '#fff', border: 'none', padding: '12px 25px', borderRadius: '12px', fontWeight: '600', cursor: 'pointer' }}
          >
            {loading ? '...' : 'Search'}
          </button>
        </div>
      </div>

      {weather && (
        <>
          {/* 2. CURRENT WEATHER (Mockup Requirement) */}
          <div style={s.card}>
            <span style={s.title}>{weather.name} — Current</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ fontSize: '5rem', fontWeight: '900', color: 'var(--text-dark)', letterSpacing: '-3px' }}>
                {weather.currentTemp}°
              </div>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{weather.currentTemp > 22 ? 'Sunny' : 'Cloudy'}</div>
                <div style={{ color: 'var(--text-soft)' }}>Feels like {weather.currentTemp - 1}°C</div>
              </div>
            </div>
          </div>

          {/* 3. TEMPERATURE TREND (Mockup Requirement) */}
          <div style={s.card}>
            <span style={s.title}>Temperature Trend (Next 7 Days)</span>
            <div style={{ height: '300px', marginTop: '20px' }}>
              <Line 
                data={{
                  labels: weather.daily.map(d => d.label),
                  datasets: [{
                    data: weather.daily.map(d => d.max),
                    borderColor: 'var(--accent)',
                    borderWidth: 4,
                    pointRadius: 0, // Clean look, points only show on hover
                    pointHitRadius: 20,
                    tension: 0.4,
                    fill: true,
                    backgroundColor: (context) => {
                      const ctx = context.chart.ctx;
                      const gradient = ctx.createLinearGradient(0, 0, 0, 300);
                      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.2)');
                      gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
                      return gradient;
                    },
                  }]
                }} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { grid: { display: false }, ticks: { color: 'var(--text-soft)', font: { weight: '600' } } },
                    y: { grid: { color: 'rgba(0,0,0,0.03)' }, ticks: { color: 'var(--text-soft)' }, border: { display: false } }
                  }
                }} 
              />
            </div>
          </div>

          {/* 4. INSIGHT SECTION (Mockup Requirement) */}
          <div style={{ ...s.card, background: insight.type === 'danger' ? '#fff1f2' : insight.type === 'warning' ? '#fffbeb' : '#f0fdf4' }}>
            <span style={{ ...s.title, color: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(0,0,0,0.1)' }}>Smart Insight</span>
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
              <span style={{ fontSize: '2rem' }}>{insight.icon}</span>
              <p style={{ fontSize: '1.1rem', fontWeight: '600', color: 'rgba(0,0,0,0.7)', margin: 0 }}>{insight.msg}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;