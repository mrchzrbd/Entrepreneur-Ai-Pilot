'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { GitFork, Sparkles, CheckCircle, XCircle, Clock, AlertTriangle, ChevronRight } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  "Should I buy the foam machine?",
  "Should I hire a second driver for Saturdays?",
  "Should I raise my prices?",
  "Should I respond to the negative review publicly?",
  "Should I offer bundle discounts?",
];

const verdictConfig = {
  yes:         { label: 'Yes — Recommended',     color: 'var(--accent-green)',  bg: 'rgba(16,185,129,0.08)',  icon: CheckCircle   },
  no:          { label: 'No — Not Recommended',  color: 'var(--accent-red)',    bg: 'rgba(239,68,68,0.08)',   icon: XCircle       },
  wait:        { label: 'Wait — Not Yet',         color: 'var(--accent-amber)',  bg: 'rgba(245,158,11,0.08)',  icon: Clock         },
  conditional: { label: 'Conditional — Depends',  color: 'var(--accent-purple)', bg: 'rgba(139,92,246,0.08)', icon: AlertTriangle },
};

export default function DecisionPage() {
  const { currentResults } = useApp();
  const router = useRouter();
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!currentResults) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <GitFork size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>Run an analysis first to unlock Decision AI.</p>
        <button className="btn-primary" onClick={() => router.push('/input')}><ChevronRight size={14} /> Go to Input</button>
      </div>
    );
  }

  async function handleDecision(q: string) {
    if (!q.trim()) return;
    setQuestion(q); setResult(null); setError(''); setIsLoading(true);
    try {
      const res = await fetch('/api/decision', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, context: JSON.stringify(currentResults) }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setResult(json);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally { setIsLoading(false); }
  }

  const verdictRaw = (result as Record<string, unknown> | null)?.verdict;
  const verdictKey: keyof typeof verdictConfig =
    typeof verdictRaw === 'string' && verdictRaw in verdictConfig
      ? (verdictRaw as keyof typeof verdictConfig)
      : 'conditional';

  const verdict = result ? verdictConfig[verdictKey] : null;
  const VerdictIcon = verdict?.icon;
  const confidence =
    typeof (result as Record<string, unknown> | null)?.confidence === 'number'
      ? ((result as Record<string, unknown>).confidence as number)
      : 0;
  const options = Array.isArray((result as Record<string, unknown> | null)?.options)
    ? ((result as Record<string, unknown>).options as Record<string, unknown>[])
    : [];
  const nextStep = typeof (result as Record<string, unknown> | null)?.nextStep === 'string'
    ? ((result as Record<string, unknown>).nextStep as string)
    : null;

  return (
    <div style={{ padding: '40px', maxWidth: '820px' }}>
      <div className="animate-fadeInUp" style={{ marginBottom: '28px' }}>
        <h1 className="font-display" style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1px', marginBottom: '6px' }}>Decision AI</h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Ask a specific business question — get a data-backed recommendation with full reasoning.</p>
      </div>

      {/* Input */}
      <div className="glass animate-fadeInUp delay-1" style={{ padding: '24px', marginBottom: '20px' }}>
        <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '10px' }}>YOUR QUESTION</p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleDecision(question); }}
            placeholder="e.g. Should I buy the foam machine?"
            className="input-dark"
            style={{ flex: 1 }}
          />
          <button className="btn-primary" onClick={() => handleDecision(question)} disabled={isLoading || !question.trim()} style={{ whiteSpace: 'nowrap' }}>
            {isLoading ? <><div style={{ width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid white', borderRadius: '50%' }} className="animate-spin" /> Analyzing</> : <><Sparkles size={15} /> Analyze</>}
          </button>
        </div>

        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.5px', marginTop: '16px', marginBottom: '8px' }}>QUICK QUESTIONS</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {SUGGESTED_QUESTIONS.map((q, i) => (
            <button key={i} onClick={() => handleDecision(q)} style={{ padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-secondary)', fontSize: '12px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s ease' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-accent)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'; }}>
              {q}
            </button>
          ))}
        </div>
      </div>

      {error && <div style={{ padding: '10px 14px', borderRadius: '9px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', fontSize: '13px', color: 'var(--accent-red)', marginBottom: '16px' }}>{error}</div>}

      {/* Result */}
      {result && verdict && VerdictIcon && (
        <div className="animate-fadeInUp">
          {/* Verdict */}
          <div className="glass" style={{ padding: '24px 28px', marginBottom: '16px', background: verdict.bg, border: `1px solid ${verdict.color}30` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <VerdictIcon size={24} color={verdict.color} />
              <div>
                <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px' }}>VERDICT</p>
                <p className="font-display" style={{ fontSize: '20px', fontWeight: 800, color: verdict.color }}>{verdict.label}</p>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Confidence</p>
                <p className="font-display" style={{ fontSize: '28px', fontWeight: 800, color: verdict.color }}>{confidence}%</p>
              </div>
            </div>
            {/* Confidence bar */}
            <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginBottom: '14px' }}>
              <div style={{ height: '100%', width: `${confidence}%`, background: verdict.color, borderRadius: '3px', transition: 'width 1s ease' }} />
            </div>
            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>{result.recommendation as string}</p>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.reasoning as string}</p>
          </div>

          {/* Options */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '16px' }}>
            {options.map((opt, i) => (
              <div key={i} className="glass" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{opt.option as string}</p>
                  <span className={`badge badge-${(opt.riskLevel as string) === 'low' ? 'green' : (opt.riskLevel as string) === 'medium' ? 'amber' : 'red'}`}>
                    {opt.riskLevel as string} risk
                  </span>
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-green)', marginBottom: '6px' }}>PROS</p>
                  {(opt.pros as string[])?.map((pro, pi) => <p key={pi} style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '3px', paddingLeft: '10px', borderLeft: '2px solid rgba(16,185,129,0.3)' }}>+ {pro}</p>)}
                </div>
                <div style={{ marginBottom: '10px' }}>
                  <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-red)', marginBottom: '6px' }}>CONS</p>
                  {(opt.cons as string[])?.map((con, ci) => <p key={ci} style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '3px', paddingLeft: '10px', borderLeft: '2px solid rgba(239,68,68,0.3)' }}>- {con}</p>)}
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>Data: {opt.dataSupport as string}</p>
              </div>
            ))}
          </div>

          {/* Next step */}
          {nextStep && (
            <div className="glass glow-green" style={{ padding: '18px 22px' }}>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-green)', letterSpacing: '1px', marginBottom: '6px' }}>IMMEDIATE NEXT STEP</p>
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{nextStep}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

