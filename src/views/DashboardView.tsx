import { memo, useMemo, useState } from 'react';
import { Flame, CheckCircle2, Target, Layers, Volume2, Shuffle, CheckSquare, PenTool, Headphones } from 'lucide-react';
import { speakText } from '../lib/speech';
import { todayStr } from '../lib/storage';
import type { AppState, SkillKey, ViewId } from '../types';

interface DashboardViewProps {
  state: AppState;
  onNavigate: (view: ViewId) => void;
  onQuickQuiz: () => void;
  onClearHistory: () => void;
}

const SKILL_META: { key: SkillKey; label: string }[] = [
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'vocab', label: 'Từ vựng' },
  { key: 'structure', label: 'Cấu trúc câu' },
  { key: 'reading', label: 'Đọc hiểu' },
  { key: 'dictation', label: 'Nghe chép' },
];

export const DashboardView = memo(function DashboardView({
  state,
  onNavigate,
  onQuickQuiz,
  onClearHistory,
}: DashboardViewProps) {
  const xpToday = state.xpByDay[todayStr()] || 0;
  const [wotdOffset, setWotdOffset] = useState(0);

  const { totalQ, acc, mastered, wotd } = useMemo(() => {
    const keys: SkillKey[] = ['grammar', 'vocab', 'structure', 'reading'];
    const total = keys.reduce((sum, k) => sum + (state.stats[k]?.total || 0), 0);
    const ok = keys.reduce((sum, k) => sum + (state.stats[k]?.ok || 0), 0);
    const accuracy = total ? `${Math.round((ok / total) * 100)}%` : '—';
    const masteredCount = state.vocab.filter((v) => (v.interval || 0) >= 3).length;
    const dayIdx = (Math.floor(Date.now() / 86400000) + wotdOffset) % Math.max(1, state.vocab.length);
    return {
      totalQ: total,
      acc: accuracy,
      mastered: masteredCount,
      wotd: state.vocab[dayIdx],
    };
  }, [state.stats, state.vocab, wotdOffset]);

  return (
    <section>
      <div
        className="hero-banner"
        style={{ backgroundImage: "url('/images/hero-dashboard.jpg')" }}
      >
        <div className="hero-content">
          <div className="hero-eyebrow">Lộ trình 4 kỹ năng • Offline-first</div>
          <h1 className="page-title">Tổng quan học tập</h1>
          <p className="page-desc">
            Luyện đều đủ 4 trụ cột: Ngữ pháp, Từ vựng, Viết (Tả & Kể) và Nghe – Nói mỗi ngày.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn btn-primary" type="button" onClick={onQuickQuiz}>
              Làm đề nhanh (5 câu)
            </button>
            <button className="btn" type="button" onClick={() => onNavigate('vocab')}>
              Ôn thẻ từ vựng
            </button>
            <button className="btn" type="button" onClick={() => onNavigate('listening')}>
              Nghe & Shadowing
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{xpToday}</div>
              <div className="stat-label">XP hôm nay / {state.dailyGoal}</div>
            </div>
            <span className="icon-badge ib-primary">
              <Flame size={18} />
            </span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{totalQ}</div>
              <div className="stat-label">Câu trắc nghiệm đã làm</div>
            </div>
            <span className="icon-badge ib-secondary">
              <CheckCircle2 size={18} />
            </span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{acc}</div>
              <div className="stat-label">Tỉ lệ chính xác</div>
            </div>
            <span className="icon-badge ib-accent">
              <Target size={18} />
            </span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">
                {mastered}/{state.vocab.length}
              </div>
              <div className="stat-label">Từ vựng đã thuộc</div>
            </div>
            <span className="icon-badge ib-success">
              <Layers size={18} />
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 18 }}>
        {wotd && (
          <div className="card wotd-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="pill pill-primary">Từ vựng hôm nay</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-sm"
                  type="button"
                  onClick={() => setWotdOffset((n) => n + 1)}
                  title="Đổi từ vựng khác"
                  aria-label="Đổi từ vựng khác"
                >
                  <Shuffle size={14} /> Đổi từ
                </button>
                <button
                  className="btn btn-sm"
                  type="button"
                  onClick={() => speakText(wotd.word, 0.9)}
                >
                  <Volume2 size={14} /> Nghe
                </button>
              </div>
            </div>
            <div key={wotd.id} className="wotd-swap"><div className="wotd-word">{wotd.word}</div>
            {wotd.ipa && (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2, marginBottom: 8 }}>
                {wotd.ipa}
              </div>
            )}
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{wotd.vi}</div>
            {wotd.en && (
              <div style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 6 }}>{wotd.en}</div>
            )}
            {wotd.ex && (
              <div style={{ fontSize: 13.5, color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 6 }}>
                “{wotd.ex}”
              </div>
            )}
            </div>
          </div>
        )}

        <div className="card">
          <h3 className="card-title" style={{ margin: '0 0 14px' }}>Độ chính xác theo kỹ năng</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {SKILL_META.map(({ key, label }) => {
              const st = state.stats[key] || { ok: 0, total: 0 };
              const pct = st.total ? Math.round((st.ok / st.total) * 100) : 0;
              return (
                <div className="bar-row" key={key}>
                  <span style={{ fontSize: 13 }}>{label}</span>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span style={{ fontSize: 12.5, textAlign: 'right', color: 'var(--text-muted)' }}>
                    {st.total ? `${pct}%` : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Bắt đầu nhanh</h3>
      <div className="grid grid-3" style={{ marginBottom: 18 }}>
        <button className="card quick-card" type="button" onClick={() => onNavigate('quiz')}>
          <div className="quick-head">
            <span className="icon-badge ib-primary"><CheckSquare size={18} /></span>
            <span className="pill">60 câu hỏi</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 15, marginTop: 10 }}>Luyện đề có giải thích</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Chấm điểm tức thì theo từng chuyên đề hoặc tự thêm câu hỏi riêng.
          </div>
        </button>

        <button className="card quick-card" type="button" onClick={() => onNavigate('writing')}>
          <div className="quick-head">
            <span className="icon-badge ib-accent"><PenTool size={18} /></span>
            <span className="pill">10 đề viết</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 15, marginTop: 10 }}>Xưởng viết & Chấm AI</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            Đếm từ trực tiếp, kho từ nối, checklist 10 mục và chấm AI qua Worker.
          </div>
        </button>

        <button className="card quick-card" type="button" onClick={() => onNavigate('listening')}>
          <div className="quick-head">
            <span className="icon-badge ib-secondary"><Headphones size={18} /></span>
            <span className="pill">A2–C2</span>
          </div>
          <div style={{ fontWeight: 600, fontSize: 15, marginTop: 10 }}>Nghe chép & Shadowing</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
            60 bài chép chính tả (15 bài/mức A2–C2) và 20 bộ luyện nói đuổi có chấm phát âm qua Mic.
          </div>
        </button>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 className="card-title" style={{ margin: 0 }}>Lịch sử luyện tập gần đây</h3>
          {state.history.length > 0 && (
            <button className="btn btn-sm" type="button" onClick={onClearHistory}>
              Xoá lịch sử
            </button>
          )}
        </div>
        {state.history.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13.5 }}>
            Chưa có hoạt động nào. Hãy bắt đầu bằng một đề nhanh 5 câu hoặc ôn thẻ từ vựng!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.history.slice(0, 10).map((h, i) => (
              <div key={i} className="history-row">
                <div>
                  <strong>{h.title}</strong>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {new Date(h.ts).toLocaleString('vi-VN')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="pill">{h.score}</span>
                  <span className="pill pill-primary">+{h.xp} XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});
