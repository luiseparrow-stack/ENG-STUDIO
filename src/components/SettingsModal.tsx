import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { AppState } from '../types';

interface SettingsModalProps {
  open: boolean;
  state: AppState;
  onClose: () => void;
  onSave: (dailyGoal: number, sbUrl: string, sbKey: string, aiUrl: string) => void;
  onImport: (data: Partial<AppState>) => void;
  onReset: () => void;
  onToast: (msg: string) => void;
}

export function SettingsModal({
  open,
  state,
  onClose,
  onSave,
  onImport,
  onReset,
  onToast,
}: SettingsModalProps) {
  const [dailyGoal, setDailyGoal] = useState(state.dailyGoal);
  const [sbUrl, setSbUrl] = useState(state.cloud.sbUrl);
  const [sbKey, setSbKey] = useState(state.cloud.sbKey);
  const [aiUrl, setAiUrl] = useState(state.cloud.aiUrl);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDailyGoal(state.dailyGoal);
      setSbUrl(state.cloud.sbUrl);
      setSbKey(state.cloud.sbKey);
      setAiUrl(state.cloud.aiUrl);
    }
  }, [open, state]);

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
  };

  return (
    <div className="modal-backdrop open" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0 }}>Cài đặt & Dữ liệu học tập</h3>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="field">
          <label htmlFor="cfg-goal">Mục tiêu XP mỗi ngày</label>
          <input
            id="cfg-goal"
            className="input"
            type="number"
            min={10}
            max={500}
            value={dailyGoal}
            onChange={(e) => setDailyGoal(Number(e.target.value) || 50)}
          />
        </div>

        <h4 style={{ margin: '14px 0 8px', fontSize: 13.5 }}>Kết nối Backend (0 đồng – tùy chọn)</h4>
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
          <input
            id="cfg-sb-key"
            className="input"
            placeholder="sb_publishable_..."
            value={sbKey}
            onChange={(e) => setSbKey(e.target.value)}
          />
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

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid var(--border)',
          }}
        >
          <button className="btn btn-sm" type="button" onClick={handleExport}>
            Xuất dữ liệu (JSON)
          </button>
          <button className="btn btn-sm" type="button" onClick={() => fileRef.current?.click()}>
            Nhập JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleFile}
          />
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
            Đặt lại dữ liệu
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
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
