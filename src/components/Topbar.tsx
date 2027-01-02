import { Menu, Sun, Moon, Settings } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { ThemeMode, ViewId } from '../types';

interface TopbarProps {
  activeView: ViewId;
  xpToday: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenMenu: () => void;
}

const VIEW_LABELS: Record<ViewId, string> = {
  dashboard: 'Tổng quan',
  quiz: 'Luyện đề',
  vocab: 'Flashcards',
  writing: 'Xưởng viết',
  listening: 'Nghe & Nói',
  reference: 'Ngữ pháp',
  dictionary: 'Từ điển',
  profile: 'Hồ sơ',
};

export function Topbar({
  activeView,
  xpToday,
  theme,
  onToggleTheme,
  onOpenSettings,
  onOpenMenu,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn" type="button" aria-label="Mở menu" onClick={onOpenMenu}>
          <Menu size={20} />
        </button>
        <div className="topbar-brand">
          <BrandMark size={28} />
          <div className="topbar-title-wrap">
            <strong>EngStudio</strong>
            <span className="topbar-subtitle">{VIEW_LABELS[activeView]}</span>
          </div>
        </div>
      </div>
      <div className="topbar-right">
        <button
          className="theme-icon-btn"
          type="button"
          aria-label="Mở cài đặt"
          title="Cài đặt"
          onClick={onOpenSettings}
        >
          <Settings size={16} />
        </button>
        <button
          className="theme-icon-btn"
          type="button"
          aria-label="Chuyển đổi giao diện sáng - tối"
          title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <span className="pill pill-primary topbar-xp">{xpToday} XP</span>
      </div>
    </header>
  );
}
