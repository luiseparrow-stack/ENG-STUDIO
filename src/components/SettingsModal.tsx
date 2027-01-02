import { useEffect, useRef, useState } from 'react';
import {
  X,
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Eye,
  EyeOff,
  Sliders,
  Cloud,
  Database,
} from 'lucide-react';
import type { AppState, ThemeMode } from '../types';

interface SettingsModalProps {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  onSave: (dailyGoal: number, sbUrl: string, sbKey: string, aiUrl: string) => void;
  onImport: (data: Partial<AppState>) => void;
  onReset: () => void;
  onToast: (msg: string) => void;
}

const GOAL_PRESETS = [30, 50, 100, 150];

export function SettingsModal({
  open,
  state,
  onClose,
  onSetTheme,
  onSave,
  onImport,
  onReset,
  onToast,
}: SettingsModalProps) {
  const [dailyGoal, setDailyGoal] = useState(state.dailyGoal);
  const [sbUrl, setSbUrl] = useState(state.cloud.sbUrl);
  const [sbKey, setSbKey] = useState(state.cloud.sbKey);
  const [aiUrl, setAiUrl] = useState(state.cloud.aiUrl);
  const [showKey, setShowKey] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDailyGoal(state.dailyGoal);
      setSbUrl(state.cloud.sbUrl);
      setSbKey(state.cloud.sbKey);
      setAiUrl(state.cloud.aiUrl);
      setShowKey(false);
    }
  }, [open, state]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `engstudio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Đã xuất tệp sao lưu JSON');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImport(parsed);
        onClose();
      } catch {
        onToast('Tệp JSON không hợp lệ');
      }
    };
    reader.readAsText(f);
    e.target.value = '';
  };

  return (
    <div className="modal-backdrop open" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-box settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 id="settings-title">Cài đặt & Dữ liệu</h3>
            <p className="modal-sub">Tùy chỉnh giao diện, mục tiêu XP và đồng bộ Cloud.</p>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <section className="settings-section">
            <div className="settings-section-head">
              <Sliders size={15} aria-hidden="true" />
              <span>Giao diện & Mục tiêu</span>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-label">Chế độ màu</div>
                <div className="settings-hint">Áp dụng tức thì cho toàn bộ ứng dụng.</div>
              </div>
              <div className="seg-tabs theme-seg" role="group" aria-label="Chọn giao diện">
                <button
                  type="button"
                  className={`seg-tab ${state.theme === 'light' ? 'active' : ''}`}
                  onClick={() => onSetTheme('light')}
                >
                  <Sun size={14} /> Sáng
                </button>
                <button
                  type="button"
                  className={`seg-tab ${state.theme === 'dark' ? 'active' : ''}`}
                  onClick={() => onSetTheme('dark')}
                >
                  <Moon size={14} /> Tối
                </button>
              </div>
            </div>

            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="cfg-goal">Mục tiêu XP mỗi ngày</label>
              <div className="goal-input-row">
                <input
                  id="cfg-goal"
                  className="input"
                  type="number"
                  min={10}
                  max={500}
                  step={5}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Math.max(10, Math.min(500, Number(e.target.value) || 50)))}
                />
                <div className="goal-presets" role="group" aria-label="Mức XP gợi ý">
                  {GOAL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`chip-btn ${dailyGoal === preset ? 'active' : ''}`}
                      onClick={() => setDailyGoal(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-head">
              <Cloud size={15} aria-hidden="true" />
              <span>Kết nối Backend (tùy chọn)</span>
            </div>

            <div className="settings-grid">
              <div className="field">
                <label htmlFor="cfg-sb-url">Supabase Project URL</label>
                <input
                  id="cfg-sb-url"
                  className="input"
                  placeholder="https://xxxx.supabase.co"
                  value={sbUrl}
                  onChange={(e) => setSbUrl(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cfg-sb-key">Supabase Anon Public Key</label>
                <div className="input-with-action">
                  <input
                    id="cfg-sb-key"
                    className="input"
                    type={showKey ? 'text' : 'password'}
                    placeholder="sb_publishable_..."
                    value={sbKey}
                    onChange={(e) => setSbKey(e.target.value)}
                  />
                  <button
                    type="button"
                    className="input-action-btn"
                    onClick={() => setShowKey((s) => !s)}
                    aria-label={showKey ? 'Ẩn khóa' : 'Hiện khóa'}
                  >
                    {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div className="field">
                <label htmlFor="cfg-ai-url">Cloudflare Worker URL (Chấm AI)</label>
                <input
                  id="cfg-ai-url"
                  className="input"
                  placeholder="https://eng-studio-ai.workers.dev"
                  value={aiUrl}
                  onChange={(e) => setAiUrl(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-head">
              <Database size={15} aria-hidden="true" />
              <span>Sao lưu & Quản lý dữ liệu</span>
            </div>

            <div className="data-actions-grid">
              <button className="btn btn-sm" type="button" onClick={handleExport}>
                <Download size={14} /> Xuất JSON
              </button>
              <button className="btn btn-sm" type="button" onClick={() => fileRef.current?.click()}>
                <Upload size={14} /> Nhập JSON
              </button>
              <button
                className="btn btn-sm btn-danger"
                type="button"
                onClick={() => {
                  if (window.confirm('Đặt lại toàn bộ dữ liệu cục bộ?')) {
                    onReset();
                    onClose();
                  }
                }}
              >
                <RotateCcw size={14} /> Đặt lại
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
          </section>
        </div>

        <div className="modal-foot">
          <button className="btn" type="button" onClick={onClose}>
            Huỷ
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              onSave(dailyGoal, sbUrl.trim(), sbKey.trim(), aiUrl.trim());
              onClose();
            }}
          >
            Lưu cài đặt
          </button>
        </div>
      </div>
    </div>
  );
}
