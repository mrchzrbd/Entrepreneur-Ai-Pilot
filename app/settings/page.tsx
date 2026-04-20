'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Settings, Save, Trash2, RefreshCw, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const { businessName, setBusinessName, history, clearHistory, setCurrentResults, setCurrentInput } = useApp();
  const [name, setName] = useState(businessName);
  const [saved, setSaved] = useState(false);

  function saveSettings() {
    setBusinessName(name);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function resetAll() {
    if (confirm('Reset all data? This clears history and current analysis.')) {
      clearHistory();
      setCurrentResults(null);
      setCurrentInput('');
    }
  }

  return (
    <div style={{ padding: '40px', maxWidth: '640px' }}>
      <div className="animate-fadeInUp" style={{ marginBottom: '32px' }}>
        <h1 className="font-display" style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Settings size={26} /> Settings
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Customize your Copilot experience.</p>
      </div>

      {/* Business Name */}
      <div className="glass animate-fadeInUp delay-1" style={{ padding: '24px', marginBottom: '16px' }}>
        <h2 className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Business Name</h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>Displayed on your dashboard and reports.</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input value={name} onChange={e => setName(e.target.value)} className="input-dark" placeholder="My Business" style={{ flex: 1 }} />
          <button className="btn-primary" onClick={saveSettings} style={{ whiteSpace: 'nowrap' }}>
            {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save</>}
          </button>
        </div>
      </div>

      {/* History */}
      <div className="glass animate-fadeInUp delay-2" style={{ padding: '24px', marginBottom: '16px' }}>
        <h2 className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Analysis History</h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>{history.length} analyses stored locally in your browser.</p>
        <button className="btn-danger" onClick={() => { if (confirm('Clear all history?')) clearHistory(); }}>
          <Trash2 size={14} /> Clear History
        </button>
      </div>

      {/* Reset */}
      <div className="glass animate-fadeInUp delay-3" style={{ padding: '24px', borderLeft: '3px solid var(--accent-red)' }}>
        <h2 className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>Reset Everything</h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>Clears current analysis, history, and all session data.</p>
        <button className="btn-danger" onClick={resetAll}>
          <RefreshCw size={14} /> Reset All Data
        </button>
      </div>

      {/* About */}
      <div className="glass animate-fadeInUp delay-4" style={{ padding: '20px 24px', marginTop: '16px', textAlign: 'center' }}>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>AI Entrepreneur Copilot · Powered by Groq (Llama 3.3) · Digital Entrepreneurship 2025</p>
      </div>
    </div>
  );
}
