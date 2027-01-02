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
  Settings,
  Flame,
  Cloud,
  User,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { ThemeMode, ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onPrefetch?: (view: ViewId) => void;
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

interface NavItem {
  id: ViewId;
  label: string;
  icon: typeof LayoutDashboard;
  badgeKey?: 'vocab' | 'dict';
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Học tập',
    items: [
      { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
      { id: 'quiz', label: 'Luyện đề', icon: CheckSquare },
      { id: 'vocab', label: 'Flashcards', icon: Layers, badgeKey: 'vocab' },
      { id: 'writing', label: 'Xưởng viết', icon: PenTool },
      { id: 'listening', label: 'Nghe & Nói', icon: Headphones },
    ],
  },
  {
    title: 'Tra cứu',
    items: [
      { id: 'reference', label: 'Ngữ pháp', icon: BookOpen },
      { id: 'dictionary', label: 'Từ điển', icon: Library, badgeKey: 'dict' },
    ],
  },
  {
    title: 'Tài khoản',
    items: [
      { id: 'profile', label: 'Hồ sơ', icon: User },
    ],
  },
];

export function Sidebar({
  activeView,
  onNavigate,
  onPrefetch,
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
        <div className="brand-text">
          <div className="brand-title">EngStudio</div>
          <div className="brand-sub">Luyện tiếng Anh toàn diện</div>
        </div>
      </div>

      <nav className="nav-list" aria-label="Điều hướng chính">
        {NAV_GROUPS.map((group) => (
          <div className="nav-group" key={group.title}>
            <div className="nav-section-label">{group.title}</div>
            {group.items.map(({ id, label, icon: Icon, badgeKey }) => (
              <button
                key={id}
                className={`nav-btn ${activeView === id ? 'active' : ''}`}
                type="button"
                aria-current={activeView === id ? 'page' : undefined}
                onClick={() => onNavigate(id)}
                onMouseEnter={() => onPrefetch?.(id)}
                onFocus={() => onPrefetch?.(id)}
              >
                <Icon size={18} strokeWidth={1.9} />
                <span className="nav-label">{label}</span>
                {badgeKey === 'vocab' && <span className="nav-badge">{vocabCount}</span>}
                {badgeKey === 'dict' && <span className="nav-badge">1.045</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="goal-card">
          <div className="goal-label">
            <span>Mục tiêu hôm nay</span>
            <span className="goal-xp">
              {xpToday}/{dailyGoal} XP
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="streak-row">
            <span className="streak-pill">
              <Flame size={13} aria-hidden="true" />
              <span>Chuỗi {streak} ngày</span>
            </span>
            <span className="goal-pct">{pct}%</span>
          </div>
        </div>

        <div className="sidebar-actions-row">
          <button
            className="sidebar-action-btn"
            type="button"
            onClick={onToggleTheme}
            aria-label="Chuyển đổi giao diện sáng - tối"
            title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
          </button>
          <button
            className="sidebar-action-btn"
            type="button"
            onClick={onOpenSettings}
            aria-label="Mở cài đặt"
          >
            <Settings size={15} />
            <span>Cài đặt</span>
          </button>
        </div>

        <button className="cloud-btn" type="button" onClick={onOpenCloud}>
          <span className="cloud-btn-main">
            <span className={`status-dot ${cloudEmail ? 'online' : cloudConfigured ? 'ready' : ''}`} />
            <span className="cloud-btn-text">{cloudEmail || 'Đăng nhập / Đồng bộ'}</span>
          </span>
          <Cloud size={14} style={{ flexShrink: 0, color: 'var(--text-subtle)' }} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
