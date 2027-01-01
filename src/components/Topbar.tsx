import { Menu, Sun, Moon } from 'lucide-react';
import { BrandMark } from './BrandMark';
import type { ThemeMode } from '../types';

interface TopbarProps {
  xpToday: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMenu: () => void;
}

export function Topbar({ xpToday, theme, onToggleTheme, onOpenMenu }: TopbarProps) {
  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className="icon-btn" type="button" aria-label="Mở menu" onClick={onOpenMenu}>
          <Menu size={20} />
        </button>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <BrandMark size={28} />
          <strong>EngStudio</strong>
        </span>
      </div>
      <div className="topbar-right">
        <button
          className="theme-icon-btn"
          type="button"
          aria-label="Chuyển đổi giao diện sáng - tối"
          title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <span className="pill pill-primary">{xpToday} XP</span>
      </div>
    </header>
  );
}
