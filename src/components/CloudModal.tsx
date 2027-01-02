import { useEffect, useState } from 'react';
import { X, Cloud, UploadCloud, DownloadCloud, LogOut } from 'lucide-react';
import type { SupabaseClient, User } from '@supabase/supabase-js';

interface CloudModalProps {
  open: boolean;
  onClose: () => void;
  sbClient: SupabaseClient | null;
  user: User | null;
  lastSync: string;
  onPush: () => Promise<void>;
  onPull: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onGoSettings: () => void;
}

export function CloudModal({
  open,
  onClose,
  sbClient,
  user,
  lastSync,
  onPush,
  onPull,
  onSignOut,
  onGoSettings,
}: CloudModalProps) {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sendMagicLink = async () => {
    if (!email.trim()) {
      setMsg('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!sbClient) {
      setMsg('Chưa cấu hình Supabase. Hãy mở Cài đặt trước.');
      return;
    }
    setBusy(true);
    setMsg('Đang gửi liên kết đăng nhập...');
    try {
      const { error } = await sbClient.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      setMsg('Đã gửi Magic Link! Hãy kiểm tra hộp thư của bạn.');
    } catch (e) {
      setMsg('Lỗi: ' + (e instanceof Error ? e.message : 'Không thể gửi email'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop open" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="cloud-title">
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 id="cloud-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Cloud size={18} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>Đồng bộ Cloud (Supabase)</span>
            </h3>
            <p className="modal-sub">Lưu tiến độ học tập an toàn trên nhiều thiết bị.</p>
          </div>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {!sbClient ? (
            <div className="settings-section" style={{ textAlign: 'center', padding: '20px 16px' }}>
              <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-muted)' }}>
                Bạn chưa điền Supabase Project URL và Anon Public Key.
              </p>
              <button className="btn btn-primary" type="button" onClick={onGoSettings}>
                Mở Cài đặt
              </button>
            </div>
          ) : user ? (
            <div className="settings-section">
              <div style={{ fontSize: 14 }}>
                Đang đăng nhập: <strong>{user.email}</strong>
              </div>
              {lastSync && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  Đồng bộ gần nhất: {lastSync}
                </div>
              )}
              <div className="data-actions-grid" style={{ marginTop: 14 }}>
                <button className="btn btn-primary btn-sm" type="button" onClick={onPush}>
                  <UploadCloud size={14} /> Đẩy lên Cloud
                </button>
                <button className="btn btn-sm" type="button" onClick={onPull}>
                  <DownloadCloud size={14} /> Tải về
                </button>
                <button className="btn btn-danger btn-sm" type="button" onClick={onSignOut}>
                  <LogOut size={14} /> Đăng xuất
                </button>
              </div>
            </div>
          ) : (
            <div className="settings-section">
              <div className="field">
                <label htmlFor="cloud-email">Email nhận Magic Link</label>
                <input
                  id="cloud-email"
                  className="input"
                  type="email"
                  placeholder="ban@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div style={{ marginTop: 12 }}>
                <button className="btn btn-primary" type="button" disabled={busy} onClick={sendMagicLink}>
                  Gửi liên kết đăng nhập
                </button>
              </div>
              {msg && (
                <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '10px 0 0' }}>{msg}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
