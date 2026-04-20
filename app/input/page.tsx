'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { Upload, FileText, MessageSquare, Sparkles, X, AlertCircle, CheckCircle } from 'lucide-react';

const SAMPLE = `=== BUSINESS DATA — JULY ===
WhatsApp messages:
- Sara: "When is bouncy castle available for Aug 3? Need ASAP"
- Omar: "Delivery was 45 min late last Saturday. Not acceptable."
- Julia: "Do you have foam parties? Competitor near us launched them"
- Marc: "Setup crew left mud everywhere. Fixing before Google review"
- Ines: "Can I get discount booking Aug 3, 10, 17? Run summer camp"
- Youssef: "Tried calling 6 times. Need obstacle course Aug 25, budget €400"
- David: "Best party ever!! Told 4 friends about you"
- Amira: "Something new this season? Want foam party like Instagram"

Bookings July: 22 total | 17 confirmed | 5 cancelled
Cancellations: 2x pricing, 2x found competitor, 1x timing
Revenue: €4,850 | Expenses: €1,200 | Net: €3,650
Most booked: Bouncy castle ×11, Obstacle course ×7
Late deliveries: 4/22 (18%) — route overlap Saturdays
Google rating: 4.1 (was 4.4 six months ago)
Foam machine inquiries: 6 clients this month
Competitor A: launched foam parties, 10-15% cheaper pricing
Pending: Buy foam machine €1,800 | Hire Saturday driver €200/weekend`;

function parseWhatsApp(raw: string): string {
  const lines = raw.split('\n');
  const cleaned = lines
    .map(l => l.replace(/^\[\d{1,2}\/\d{1,2}\/\d{2,4},?\s?\d{1,2}:\d{2}(:\d{2})?\s?(AM|PM)?\]\s?/i, '').replace(/^\d{1,2}\/\d{1,2}\/\d{2,4},\s?\d{1,2}:\d{2}\s?-\s?/i, '').trim())
    .filter(l => l.length > 2 && !l.includes('Messages and calls are end-to-end encrypted') && !l.includes('joined using this group') && l !== '<Media omitted>');
  return cleaned.join('\n');
}

export default function InputPage() {
  const { setCurrentResults, setCurrentInput, setInputSource, setIsAnalyzing, addToHistory, setCheckedActions } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<'text' | 'csv' | 'whatsapp'>('text');
  const [text, setText] = useState('');
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState<string[][]>([]);
  const [csvName, setCsvName] = useState('');
  const [waText, setWaText] = useState('');
  const [waParsed, setWaParsed] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [charCount, setCharCount] = useState(0);

  const onDropCSV = useCallback((files: File[]) => {
    const f = files[0]; if (!f) return;
    setCsvName(f.name);
    Papa.parse(f, {
      complete: r => {
        const rows = r.data as string[][];
        setCsvPreview(rows.slice(0, 7));
        setCsvText(rows.map(r => r.join(', ')).join('\n'));
      },
      skipEmptyLines: true,
    });
  }, []);

  const onDropWA = useCallback((files: File[]) => {
    const f = files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = e => {
      const raw = e.target?.result as string;
      setWaText(raw);
      const parsed = parseWhatsApp(raw);
      setWaParsed(parsed);
    };
    reader.readAsText(f);
  }, []);

  const { getRootProps: getCsvProps, getInputProps: getCsvInputProps, isDragActive: csvDrag } = useDropzone({ onDrop: onDropCSV, accept: { 'text/csv': ['.csv'] }, multiple: false });
  const { getRootProps: getWaProps, getInputProps: getWaInputProps, isDragActive: waDrag } = useDropzone({ onDrop: onDropWA, accept: { 'text/plain': ['.txt'] }, multiple: false });

  const activeData = tab === 'text' ? text : tab === 'csv' ? csvText : waParsed;

  async function handleAnalyze() {
    if (activeData.trim().length < 20) { setError('Please provide more data.'); return; }
    setError(''); setIsLoading(true); setIsAnalyzing(true);
    setCurrentInput(activeData); setInputSource(tab);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: activeData }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed');
      setCurrentResults(json);
      setCheckedActions(new Array(json.actions?.length || 3).fill(false));
      addToHistory({ id: Date.now().toString(), date: new Date().toLocaleString(), inputPreview: activeData.slice(0, 140) + '...', results: json, source: tab, wordCount: activeData.split(' ').length });
      router.push('/insights');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally { setIsLoading(false); setIsAnalyzing(false); }
  }

  const tabBtn = (id: typeof tab, Icon: React.ElementType, label: string) => (
    <button
      onClick={() => setTab(id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px',
        borderRadius: '9px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: tab === id ? 600 : 400,
        background: tab === id ? 'rgba(59,130,246,0.12)' : 'transparent',
        color: tab === id ? 'var(--accent-blue-bright)' : 'var(--text-secondary)',
        transition: 'all 0.15s ease', fontFamily: 'DM Sans, sans-serif',
      }}
    >
      <Icon size={14} />{label}
    </button>
  );

  return (
    <div style={{ padding: '40px', maxWidth: '820px' }}>
      <div className="animate-fadeInUp" style={{ marginBottom: '28px' }}>
        <h1 className="font-display" style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: '6px' }}>Input Data</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Paste text, upload a CSV, or import a WhatsApp export — the AI handles all three.</p>
      </div>

      {/* Tabs */}
      <div className="glass animate-fadeInUp delay-1" style={{ display: 'inline-flex', gap: '4px', padding: '4px', borderRadius: '12px', marginBottom: '20px' }}>
        {tabBtn('text', FileText, 'Text / Notes')}
        {tabBtn('csv', Upload, 'CSV File')}
        {tabBtn('whatsapp', MessageSquare, 'WhatsApp Export')}
      </div>

      {/* TEXT */}
      {tab === 'text' && (
        <div className="animate-fadeInUp">
          <textarea
            value={text}
            onChange={e => { setText(e.target.value); setCharCount(e.target.value.length); }}
            placeholder={"Paste anything here — messages, feedback, bookings, notes, emails...\n\nThe more context, the sharper the insights."}
            className="input-dark"
            style={{ minHeight: '280px', resize: 'vertical', marginBottom: '10px' }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{charCount.toLocaleString()} characters</span>
              <button onClick={() => { setText(SAMPLE); setCharCount(SAMPLE.length); }} style={{ fontSize: '12px', color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', fontFamily: 'DM Sans, sans-serif' }}>
                Load sample data
              </button>
            </div>
            {text && <button onClick={() => { setText(''); setCharCount(0); }} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}><X size={13} /> Clear</button>}
          </div>
        </div>
      )}

      {/* CSV */}
      {tab === 'csv' && (
        <div className="animate-fadeInUp">
          <div {...getCsvProps()} className="glass" style={{ padding: '48px 32px', textAlign: 'center', cursor: 'pointer', border: csvDrag ? '2px dashed var(--accent-blue)' : '2px dashed var(--border)', borderRadius: '16px', background: csvDrag ? 'rgba(59,130,246,0.05)' : 'var(--bg-card)', marginBottom: '16px', transition: 'all 0.2s ease' }}>
            <input {...getCsvInputProps()} />
            <Upload size={28} color={csvDrag ? 'var(--accent-blue)' : 'var(--text-muted)'} style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: '15px', fontWeight: 600, color: csvDrag ? 'var(--accent-blue)' : 'var(--text-primary)', marginBottom: '4px' }}>{csvDrag ? 'Drop it!' : 'Drag & drop your CSV'}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>or click to browse — .csv files accepted</p>
          </div>
          {csvPreview.length > 0 && (
            <div className="glass" style={{ padding: '18px', overflowX: 'auto' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <CheckCircle size={14} color="var(--accent-green)" />
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent-green)' }}>{csvName}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>Showing first {Math.min(csvPreview.length, 6)} rows</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <tbody>
                  {csvPreview.slice(0, 6).map((row, ri) => (
                    <tr key={ri} style={{ borderBottom: '1px solid var(--border)' }}>
                      {row.map((cell, ci) => (
                        <td key={ci} style={{ padding: '6px 10px', color: ri === 0 ? 'var(--accent-blue)' : 'var(--text-secondary)', fontWeight: ri === 0 ? 600 : 400, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* WHATSAPP */}
      {tab === 'whatsapp' && (
        <div className="animate-fadeInUp">
          <div className="glass" style={{ padding: '16px 20px', marginBottom: '16px', borderLeft: '3px solid var(--accent-blue)' }}>
            <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>How to export from WhatsApp:</p>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              Open chat → tap ⋮ menu → More → Export chat → Without media → share the .txt file here
            </p>
          </div>
          <div {...getWaProps()} className="glass" style={{ padding: '40px 32px', textAlign: 'center', cursor: 'pointer', border: waDrag ? '2px dashed var(--accent-green)' : '2px dashed var(--border)', borderRadius: '16px', background: waDrag ? 'rgba(16,185,129,0.05)' : 'var(--bg-card)', marginBottom: '16px', transition: 'all 0.2s ease' }}>
            <input {...getWaInputProps()} />
            <MessageSquare size={28} color={waDrag ? 'var(--accent-green)' : 'var(--text-muted)'} style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: '15px', fontWeight: 600, color: waDrag ? 'var(--accent-green)' : 'var(--text-primary)', marginBottom: '4px' }}>{waDrag ? 'Drop your export!' : 'Drop WhatsApp .txt export'}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Timestamps and metadata are stripped automatically</p>
          </div>
          {waParsed && (
            <div className="glass" style={{ padding: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <CheckCircle size={14} color="var(--accent-green)" />
                <span style={{ fontSize: '12px', color: 'var(--accent-green)', fontWeight: 600 }}>Parsed successfully — {waParsed.split('\n').length} messages extracted</span>
              </div>
              <textarea readOnly value={waParsed} className="input-dark" style={{ minHeight: '120px', fontSize: '12px', resize: 'vertical', opacity: 0.7 }} />
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '9px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', fontSize: '13px', color: 'var(--accent-red)', margin: '14px 0' }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <button className="btn-primary" onClick={handleAnalyze} disabled={isLoading} style={{ marginTop: '20px', padding: '14px 32px', fontSize: '15px' }}>
        {isLoading ? (
          <><div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%' }} className="animate-spin" /> Analyzing...</>
        ) : (
          <><Sparkles size={17} /> Analyze with AI →</>
        )}
      </button>
    </div>
  );
}
