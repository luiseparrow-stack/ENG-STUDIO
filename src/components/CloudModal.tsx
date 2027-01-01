import { useState } from 'react';
import { X } from 'lucide-react';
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
    <div className="modal-backdrop open" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0 }}>Đăng nhập & Đồng bộ Cloud (Supabase)</h3>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </div>

        {!sbClient ? (
          <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            <p>Bạn chưa điền Supabase Project URL và Anon Public Key.</p>
            <button className="btn btn-primary" type="button" onClick={onGoSettings}>
              Mở Cài đặt
            </button>
          </div>
        ) : user ? (
          <div>
            <p style={{ fontSize: 14, marginTop: 0 }}>
              Đang đăng nhập: <strong>{user.email}</strong>
            </p>
            {lastSync && (
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Đồng bộ gần nhất: {lastSync}
              </p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <button className="btn btn-primary" type="button" onClick={onPush}>
                Đẩy lên Cloud
              </button>
              <button className="btn" type="button" onClick={onPull}>
                Tải từ Cloud
              </button>
              <button className="btn btn-danger" type="button" onClick={onSignOut}>
                Đăng xuất
              </button>
            </div>
          </div>
        ) : (
          <div>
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
            <button className="btn btn-primary" type="button" disabled={busy} onClick={sendMagicLink}>
              Gửi liên kết đăng nhập
            </button>
            {msg && (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 10 }}>{msg}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
