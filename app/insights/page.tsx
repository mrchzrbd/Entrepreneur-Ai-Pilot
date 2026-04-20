'use client';

import { useApp } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';
import { Lightbulb, Radio, TrendingUp, ChevronRight } from 'lucide-react';

const COLORS = ['#3B82F6','#8B5CF6','#10B981','#F59E0B','#EF4444','#EC4899','#06B6D4'];
const catColor: Record<string,string> = { Operations:'#3B82F6', Revenue:'#10B981', Customer:'#F59E0B', Market:'#8B5CF6', Risk:'#EF4444' };

const ChartTip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: Record<string,unknown>; value?: number; name?: string; color?: string }> }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:'10px', padding:'10px 14px', fontSize:'12px' }}>
      <p style={{ color:'var(--text-primary)', fontWeight:600, marginBottom:'4px' }}>{payload[0].payload.fullName as string || payload[0].payload.name as string || payload[0].name}</p>
      {payload.map((p,i) => <p key={i} style={{ color: p.color || 'var(--accent-blue)' }}>{p.name}: {p.value}</p>)}
    </div>
  );
};

export default function InsightsPage() {
  const { currentResults } = useApp();
  const router = useRouter();

  if (!currentResults) return (
    <div style={{ padding:'40px', textAlign:'center' }}>
      <p style={{ color:'var(--text-muted)', marginBottom:'16px' }}>No analysis yet.</p>
      <button className="btn-primary" onClick={() => router.push('/input')}><ChevronRight size={14} /> Go to Input</button>
    </div>
  );

  const barData = currentResults.insights.map((ins, i) => ({
    name: ins.title.length > 16 ? ins.title.slice(0,16)+'…' : ins.title,
    fullName: ins.title,
    mentions: parseInt(ins.frequency.match(/\d+/)?.[0] || String(5 - i)),
    category: ins.category || 'Other',
  }));

  const pieData = currentResults.priorities.map((p, i) => ({
    name: p.item.length > 22 ? p.item.slice(0,22)+'…' : p.item,
    value: currentResults.priorities.length - p.rank + 1,
    color: COLORS[i % COLORS.length],
  }));

  const sentimentData = currentResults.sentiment?.map(s => ({ name: s.period, score: s.score, note: s.note })) || [];

  const metricsData = currentResults.keyMetrics || [];

  return (
    <div style={{ padding:'40px', maxWidth:'1060px' }}>
      <div className="animate-fadeInUp" style={{ marginBottom:'28px' }}>
        <h1 className="font-display" style={{ fontSize:'30px', fontWeight:800, color:'var(--text-primary)', letterSpacing:'-1px', marginBottom:'6px' }}>Insights</h1>
        <p style={{ fontSize:'14px', color:'var(--text-secondary)' }}>Patterns and signals extracted from your data — with full visualizations.</p>
      </div>

      {/* Top Signal */}
      <div className="glass glow-border animate-fadeInUp delay-1" style={{ padding:'22px 26px', marginBottom:'20px' }}>
        <div style={{ display:'flex', alignItems:'flex-start', gap:'14px' }}>
          <div style={{ width:'42px', height:'42px', borderRadius:'12px', background:'linear-gradient(135deg,#3B82F6,#8B5CF6)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Radio size={20} color="white" />
          </div>
          <div style={{ flex:1 }}>
            <p style={{ fontSize:'10px', fontWeight:700, letterSpacing:'2px', color:'var(--accent-blue)', marginBottom:'6px' }}>TOP SIGNAL</p>
            <p className="font-display" style={{ fontSize:'18px', fontWeight:700, color:'var(--text-primary)', lineHeight:1.4, marginBottom:'10px' }}>{currentResults.topSignal}</p>
            {currentResults.topThemes && (
              <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                {currentResults.topThemes.map((t,i) => <span key={i} className="badge badge-blue">{t}</span>)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      {metricsData.length > 0 && (
        <div className="animate-fadeInUp delay-2" style={{ display:'grid', gridTemplateColumns:`repeat(${Math.min(metricsData.length,5)},1fr)`, gap:'12px', marginBottom:'20px' }}>
          {metricsData.map((m,i) => (
            <div key={i} className="glass" style={{ padding:'16px 18px' }}>
              <p style={{ fontSize:'11px', color:'var(--text-muted)', marginBottom:'6px', fontWeight:600, letterSpacing:'0.5px' }}>{m.label.toUpperCase()}</p>
              <p className="font-display" style={{ fontSize:'20px', fontWeight:800, color: m.trend==='up' ? 'var(--accent-green)' : m.trend==='down' ? 'var(--accent-red)' : 'var(--text-primary)', marginBottom:'2px' }}>{m.value}</p>
              <p style={{ fontSize:'11px', color: m.trend==='up' ? 'var(--accent-green)' : m.trend==='down' ? 'var(--accent-red)' : 'var(--text-muted)' }}>
                {m.trend==='up' ? '↑ Positive' : m.trend==='down' ? '↓ Needs attention' : '→ Stable'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Charts row */}
      <div className="animate-fadeInUp delay-3" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'20px' }}>
        <div className="glass" style={{ padding:'22px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'18px' }}>
            <TrendingUp size={15} color="var(--accent-blue)" />
            <span className="font-display" style={{ fontSize:'14px', fontWeight:700, color:'var(--text-primary)' }}>Insight Frequency</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top:0, right:0, left:-28, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="mentions" radius={[6,6,0,0]}>
                {barData.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass" style={{ padding:'22px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'18px' }}>
            <Lightbulb size={15} color="var(--accent-amber)" />
            <span className="font-display" style={{ fontSize:'14px', fontWeight:700, color:'var(--text-primary)' }}>Priority Distribution</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            <ResponsiveContainer width="50%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={44} outerRadius={72} dataKey="value" paddingAngle={4}>
                  {pieData.map((entry,i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'7px' }}>
              {pieData.map((item,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                  <div style={{ width:'8px', height:'8px', borderRadius:'2px', background:item.color, flexShrink:0 }} />
                  <span style={{ fontSize:'11px', color:'var(--text-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sentiment chart */}
      {sentimentData.length > 1 && (
        <div className="glass animate-fadeInUp delay-4" style={{ padding:'22px', marginBottom:'20px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'18px' }}>
            <span className="font-display" style={{ fontSize:'14px', fontWeight:700, color:'var(--text-primary)' }}>Sentiment Over Time</span>
            <span className="badge badge-muted" style={{ marginLeft:'auto' }}>0 = negative · 100 = positive</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={sentimentData} margin={{ top:0, right:0, left:-28, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Line type="monotone" dataKey="score" stroke="var(--accent-blue)" strokeWidth={2} dot={{ fill:'var(--accent-blue)', r:4 }} activeDot={{ r:6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Insight cards */}
      <div className="animate-fadeInUp delay-5" style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
        <h2 className="font-display" style={{ fontSize:'15px', fontWeight:700, color:'var(--text-primary)', marginBottom:'4px' }}>All Insights</h2>
        {currentResults.insights.map((ins,i) => (
          <div key={i} className="glass" style={{ padding:'18px 22px', display:'flex', gap:'14px', alignItems:'flex-start' }}>
            <div style={{ width:'34px', height:'34px', borderRadius:'9px', background:`${COLORS[i%COLORS.length]}18`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <span className="font-display" style={{ fontSize:'15px', fontWeight:800, color:COLORS[i%COLORS.length] }}>{i+1}</span>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'4px', flexWrap:'wrap' }}>
                <p style={{ fontSize:'14px', fontWeight:600, color:'var(--text-primary)' }}>{ins.title}</p>
                {ins.category && <span className="badge badge-muted" style={{ fontSize:'10px', color: catColor[ins.category] || 'var(--text-muted)', borderColor: catColor[ins.category] ? `${catColor[ins.category]}30` : 'var(--border)' }}>{ins.category}</span>}
              </div>
              <p style={{ fontSize:'13px', color:'var(--text-secondary)', lineHeight:1.7, marginBottom:'8px' }}>{ins.detail}</p>
              <span style={{ fontSize:'11px', fontWeight:600, color:COLORS[i%COLORS.length], background:`${COLORS[i%COLORS.length]}14`, padding:'2px 8px', borderRadius:'10px' }}>{ins.frequency}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
