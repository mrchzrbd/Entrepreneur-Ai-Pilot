'use client';

import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { Upload, Lightbulb, Target, Zap, Clock, TrendingUp, AlertTriangle, CheckCircle, GitFork, FileText, ArrowRight, Activity } from 'lucide-react';

export default function Dashboard() {
  const { currentResults, history, businessName } = useApp();
  const router = useRouter();
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const stats = [
    { label: 'Analyses Run', value: history.length, icon: Activity, color: 'var(--accent-blue)', bg: 'rgba(59,130,246,0.1)', suffix: '' },
    { label: 'Insights Found', value: currentResults?.insights?.length ?? '—', icon: Lightbulb, color: 'var(--accent-amber)', bg: 'rgba(245,158,11,0.1)', suffix: '' },
    { label: 'High Priority', value: currentResults?.priorities?.filter(p => p.urgency === 'high').length ?? '—', icon: AlertTriangle, color: 'var(--accent-red)', bg: 'rgba(239,68,68,0.1)', suffix: '' },
    { label: 'Risk Flags', value: currentResults?.riskFlags?.length ?? '—', icon: TrendingUp, color: 'var(--accent-purple)', bg: 'rgba(139,92,246,0.1)', suffix: '' },
  ];

  const features = [
    { href: '/input',      icon: Upload,        label: 'Input Data',     desc: 'Text, CSV, or WhatsApp export',      color: '#3B82F6', always: true  },
    { href: '/insights',   icon: Lightbulb,     label: 'Insights',       desc: 'Patterns with charts',               color: '#F59E0B', always: false },
    { href: '/priorities', icon: Target,        label: 'Priorities',     desc: 'Ranked by urgency & effort',         color: '#8B5CF6', always: false },
    { href: '/actions',    icon: Zap,           label: 'Actions',        desc: 'Task tracker with progress',         color: '#10B981', always: false },
    { href: '/decision',   icon: GitFork,       label: 'Decision AI',    desc: 'Get a data-backed recommendation',   color: '#EC4899', always: false },
    { href: '/report',     icon: FileText,      label: 'Weekly Report',  desc: 'Shareable business summary',         color: '#06B6D4', always: false },
    { href: '/chat',       icon: CheckCircle,   label: 'AI Chat',        desc: 'Ask follow-up questions',            color: '#6366F1', always: false },
    { href: '/history',    icon: Clock,         label: 'History',        desc: 'All past analyses',                  color: '#94A3B8', always: true  },
  ];

  return (
    <div style={{ padding: '40px', maxWidth: '1100px' }}>

      {/* Header */}
      <div className="animate-fadeInUp" style={{ marginBottom: '36px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>{greeting} 👋</p>
            <h1 className="font-display" style={{ fontSize: '34px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1.5px', lineHeight: 1.1, marginBottom: '6px' }}>
              {businessName}
            </h1>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              {currentResults
                ? `Latest analysis ready · ${currentResults.insights?.length} insights detected`
                : 'Upload your first dataset to unlock intelligence features'}
            </p>
          </div>
          <button className="btn-primary" onClick={() => router.push('/input')}>
            <Upload size={16} /> New Analysis <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="animate-fadeInUp delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '14px', marginBottom: '28px' }}>
        {stats.map((s, i) => (
          <div key={i} className="glass" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color }}>
                <s.icon size={18} />
              </div>
            </div>
            <div className="stat-number" style={{ color: 'var(--text-primary)', marginBottom: '4px' }}>{s.value}{s.suffix}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Top Signal */}
      {currentResults && (
        <div className="glass glow-border animate-fadeInUp delay-2" style={{ padding: '22px 26px', marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', boxShadow: '0 0 8px var(--accent-blue)', animation: 'pulse-glow 2s infinite' }} />
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '2px', color: 'var(--accent-blue)' }}>LIVE TOP SIGNAL</span>
          </div>
          <p className="font-display" style={{ fontSize: '19px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: '12px' }}>
            {currentResults.topSignal}
          </p>
          {currentResults.topThemes && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {currentResults.topThemes.map((t, i) => (
                <span key={i} className="badge badge-blue">{t}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Risk + Opportunities */}
      {currentResults && (currentResults.riskFlags?.length || currentResults.opportunities?.length) ? (
        <div className="animate-fadeInUp delay-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '28px' }}>
          {currentResults.riskFlags && (
            <div className="glass" style={{ padding: '20px', borderLeft: '3px solid var(--accent-red)' }}>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-red)', letterSpacing: '1px', marginBottom: '12px' }}>⚠ RISK FLAGS</p>
              {currentResults.riskFlags.map((r, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', paddingLeft: '12px', borderLeft: '1px solid rgba(239,68,68,0.2)' }}>{r}</p>
              ))}
            </div>
          )}
          {currentResults.opportunities && (
            <div className="glass" style={{ padding: '20px', borderLeft: '3px solid var(--accent-green)' }}>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-green)', letterSpacing: '1px', marginBottom: '12px' }}>✦ OPPORTUNITIES</p>
              {currentResults.opportunities.map((o, i) => (
                <p key={i} style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', paddingLeft: '12px', borderLeft: '1px solid rgba(16,185,129,0.2)' }}>{o}</p>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* Feature Grid */}
      <div className="animate-fadeInUp delay-4">
        <h2 className="font-display" style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '14px', letterSpacing: '-0.3px' }}>Navigate</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '10px' }}>
          {features.map((f, i) => {
            const locked = !f.always && !currentResults;
            return (
              <div
                key={i}
                onClick={() => !locked && router.push(f.href)}
                className="glass"
                style={{
                  padding: '18px', borderRadius: '14px', cursor: locked ? 'not-allowed' : 'pointer',
                  opacity: locked ? 0.4 : 1, transition: 'all 0.2s ease',
                  borderTop: `2px solid ${locked ? 'var(--border)' : f.color}`,
                }}
                onMouseEnter={e => { if (!locked) { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 28px rgba(0,0,0,0.4)`; }}}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
              >
                <div style={{ color: locked ? 'var(--text-muted)' : f.color, marginBottom: '10px' }}><f.icon size={18} /></div>
                <div className="font-display" style={{ fontSize: '13px', fontWeight: 700, color: locked ? 'var(--text-muted)' : 'var(--text-primary)', marginBottom: '3px' }}>{f.label}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{f.desc}</div>
                {locked && <div style={{ fontSize: '10px', color: 'var(--text-disabled)', marginTop: '6px' }}>Run analysis first</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
