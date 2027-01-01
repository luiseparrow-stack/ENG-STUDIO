import {
  LayoutDashboard,
  CheckSquare,
  Layers,
  PenTool,
  Headphones,
  BookOpen,
  Library,
  Sun,
  Moon,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { ThemeMode, ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  open: boolean;
  xpToday: number;
  dailyGoal: number;
  streak: number;
  vocabCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenCloud: () => void;
  cloudEmail: string | null;
  cloudConfigured: boolean;
}

const NAV_ITEMS: { id: ViewId; label: string; icon: typeof LayoutDashboard; badgeKey?: 'vocab' | 'dict' }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'quiz', label: 'Luyện đề', icon: CheckSquare },
  { id: 'vocab', label: 'Flashcards', icon: Layers, badgeKey: 'vocab' },
  { id: 'writing', label: 'Xưởng viết', icon: PenTool },
  { id: 'listening', label: 'Nghe & Nói', icon: Headphones },
  { id: 'reference', label: 'Ngữ pháp', icon: BookOpen },
  { id: 'dictionary', label: 'Từ điển', icon: Library, badgeKey: 'dict' },
];

export function Sidebar({
  activeView,
  onNavigate,
  open,
  xpToday,
  dailyGoal,
  streak,
  vocabCount,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenCloud,
  cloudEmail,
  cloudConfigured,
}: SidebarProps) {
  const pct = Math.min(100, Math.round((xpToday / Math.max(1, dailyGoal)) * 100));

  return (
    <aside className={`sidebar ${open ? 'open' : ''}`} id="sidebar">
      <div className="brand">
        <BrandMark size={36} />
        <div>
          <div className="brand-title">EngStudio</div>
          <div className="brand-sub">Rèn luyện tiếng Anh toàn diện</div>
        </div>
      </div>

      <nav className="nav-list" aria-label="Điều hướng chính">
        {NAV_ITEMS.map(({ id, label, icon: Icon, badgeKey }) => (
          <button
            key={id}
            className={`nav-btn ${activeView === id ? 'active' : ''}`}
            type="button"
            onClick={() => onNavigate(id)}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span style={{ flex: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>{label}</span>
            {badgeKey === 'vocab' && <span className="nav-badge">{vocabCount}</span>}
            {badgeKey === 'dict' && <span className="nav-badge">1.045</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="goal-label">
          <span>Mục tiêu hôm nay</span>
          <span>
            {xpToday} / {dailyGoal} XP
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="streak-row">
          <span>Chuỗi: {streak} ngày</span>
          <button
            className="btn btn-sm"
            type="button"
            style={{ padding: '3px 8px', fontSize: 12 }}
            onClick={onOpenSettings}
          >
            Cài đặt
          </button>
        </div>
        <button
          className="theme-toggle-btn"
          type="button"
          onClick={onToggleTheme}
          aria-label="Chuyển đổi giao diện sáng - tối"
        >
          <span className="theme-toggle-icon" aria-hidden="true">
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </span>
          <span>{theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
        </button>
        <button className="cloud-btn" type="button" onClick={onOpenCloud}>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            <span className={`status-dot ${cloudEmail ? 'online' : cloudConfigured ? 'ready' : ''}`} />
            <span>{cloudEmail || 'Đăng nhập / Đồng bộ'}</span>
          </span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Cloud</span>
        </button>
      </div>
    </aside>
  );
}
