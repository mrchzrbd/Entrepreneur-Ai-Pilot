'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  LayoutDashboard, Upload, Lightbulb, Target, Zap,
  Clock, MessageSquare, GitFork, FileText, Settings,
  ChevronRight,
} from 'lucide-react';

const nav = [
  { href: '/',           icon: LayoutDashboard, label: 'Dashboard',     always: true  },
  { href: '/input',      icon: Upload,          label: 'Input Data',    always: true  },
  { href: '/insights',   icon: Lightbulb,       label: 'Insights',      always: false },
  { href: '/priorities', icon: Target,          label: 'Priorities',    always: false },
  { href: '/actions',    icon: Zap,             label: 'Actions',       always: false },
  { href: '/decision',   icon: GitFork,         label: 'Decision AI',   always: false },
  { href: '/report',     icon: FileText,        label: 'Report',        always: false },
  { href: '/chat',       icon: MessageSquare,   label: 'AI Chat',       always: false },
  { href: '/history',    icon: Clock,           label: 'History',       always: true  },
  { href: '/settings',   icon: Settings,        label: 'Settings',      always: true  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { currentResults, history, businessName } = useApp();

  return (
    <aside style={{
      width: '224px', minHeight: '100vh',
      background: 'rgba(7,9,15,0.97)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 40,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '10px', flexShrink: 0,
            background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
          }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <div>
            <div className="font-display" style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>Copilot</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>AI for Entrepreneurs</div>
          </div>
        </div>
        {/* Business name */}
        <div style={{
          padding: '8px 10px', borderRadius: '8px',
          background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px', fontWeight: 600, letterSpacing: '0.5px' }}>BUSINESS</div>
          <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{businessName}</div>
        </div>
      </div>

      {/* Nav sections */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '2px', overflowY: 'auto' }}>
        <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', padding: '8px 8px 4px' }}>MAIN</div>
        {nav.slice(0, 2).map(item => <NavItem key={item.href} item={item} pathname={pathname} active={!!(currentResults)} history={history} />)}

        <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', padding: '12px 8px 4px' }}>ANALYSIS</div>
        {nav.slice(2, 8).map(item => <NavItem key={item.href} item={item} pathname={pathname} active={!!(currentResults)} history={history} />)}

        <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', padding: '12px 8px 4px' }}>OTHER</div>
        {nav.slice(8).map(item => <NavItem key={item.href} item={item} pathname={pathname} active={!!(currentResults)} history={history} />)}
      </nav>

      {/* Bottom status */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <div style={{
          padding: '10px 12px', borderRadius: '10px',
          background: currentResults ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.02)',
          border: `1px solid ${currentResults ? 'rgba(16,185,129,0.18)' : 'var(--border)'}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: currentResults ? 'var(--accent-green)' : 'var(--text-muted)', flexShrink: 0, boxShadow: currentResults ? '0 0 6px var(--accent-green)' : 'none' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: currentResults ? 'var(--accent-green)' : 'var(--text-muted)' }}>
              {currentResults ? 'Analysis Active' : 'No Analysis Yet'}
            </span>
          </div>
          {currentResults && (
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', paddingLeft: '14px' }}>
              {currentResults.insights?.length} insights · {currentResults.priorities?.length} priorities
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function NavItem({ item, pathname, active, history }: {
  item: typeof nav[0];
  pathname: string;
  active: boolean;
  history: unknown[];
}) {
  const isActive = pathname === item.href;
  const isLocked = !item.always && !active;

  return (
    <Link
      href={isLocked ? '#' : item.href}
      style={{
        display: 'flex', alignItems: 'center', gap: '9px',
        padding: '9px 10px', borderRadius: '9px', textDecoration: 'none',
        background: isActive ? 'rgba(59,130,246,0.12)' : 'transparent',
        border: `1px solid ${isActive ? 'rgba(59,130,246,0.25)' : 'transparent'}`,
        color: isActive ? 'var(--accent-blue-bright)' : isLocked ? 'var(--text-disabled)' : 'var(--text-secondary)',
        fontSize: '13px', fontWeight: isActive ? 600 : 400,
        cursor: isLocked ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s ease',
        position: 'relative',
      }}
      onMouseEnter={e => { if (!isLocked && !isActive) { (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.04)'; (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)'; } }}
      onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'; (e.currentTarget as HTMLAnchorElement).style.color = isLocked ? 'var(--text-disabled)' : 'var(--text-secondary)'; } }}
      onClick={e => { if (isLocked) e.preventDefault(); }}
    >
      <item.icon size={15} />
      <span style={{ flex: 1 }}>{item.label}</span>
      {item.href === '/history' && (history as unknown[]).length > 0 && (
        <span className="badge badge-blue" style={{ fontSize: '10px', padding: '1px 6px' }}>{(history as unknown[]).length}</span>
      )}
      {isActive && <ChevronRight size={12} style={{ flexShrink: 0 }} />}
      {isLocked && <span style={{ fontSize: '10px', color: 'var(--text-disabled)' }}>🔒</span>}
    </Link>
  );
}
