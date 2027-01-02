import { memo, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bookmark,
  CheckCircle2,
  Cloud,
  Flame,
  Layers,
  Save,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { todayStr } from '../lib/storage';
import type { AppState, SkillKey, UserProfile } from '../types';

interface ProfileViewProps {
  state: AppState;
  cloudEmail: string | null;
  cloudConfigured: boolean;
  onSaveProfile: (profile: UserProfile) => void;
  onOpenCloud: () => void;
  onOpenSettings: () => void;
}

const AVATAR_COLORS = [
  { name: 'Xanh rừng', bg: '#2D5A4C', darkBg: '#4E947B' },
  { name: 'Xanh slate', bg: '#3B596F', darkBg: '#648CA8' },
  { name: 'Cam đất', bg: '#A96843', darkBg: '#C9845B' },
  { name: 'Rêu dịu', bg: '#4E6B50', darkBg: '#6E9470' },
  { name: 'Mận nhạt', bg: '#6E4B5E', darkBg: '#996D85' },
  { name: 'Vàng hổ phách', bg: '#8A621A', darkBg: '#B8892E' },
];

const TARGET_LEVELS: UserProfile['targetLevel'][] = ['A2-B1', 'B1-B2', 'B2-C1', 'C1-C2'];

const SKILL_META: { key: SkillKey; label: string }[] = [
  { key: 'grammar', label: 'Ngữ pháp' },
  { key: 'vocab', label: 'Từ vựng' },
  { key: 'structure', label: 'Cấu trúc câu' },
  { key: 'reading', label: 'Đọc hiểu' },
  { key: 'dictation', label: 'Nghe chép' },
];

const DAY_LABELS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'ES';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const ProfileView = memo(function ProfileView({
  state,
  cloudEmail,
  cloudConfigured,
  onSaveProfile,
  onOpenCloud,
  onOpenSettings,
}: ProfileViewProps) {
  const savedProfile: UserProfile = state.profile || {
    displayName: 'Học viên EngStudio',
    bio: '',
    targetLevel: 'B1-B2',
    examGoal: 'Giao tiếp & đọc hiểu tự nhiên',
    avatarHue: 0,
    joinedAt: Date.now(),
  };

  const [displayName, setDisplayName] = useState(savedProfile.displayName);
  const [bio, setBio] = useState(savedProfile.bio);
  const [targetLevel, setTargetLevel] = useState<UserProfile['targetLevel']>(savedProfile.targetLevel);
  const [examGoal, setExamGoal] = useState(savedProfile.examGoal);
  const [avatarHue, setAvatarHue] = useState(savedProfile.avatarHue);

  useEffect(() => {
    setDisplayName(savedProfile.displayName);
    setBio(savedProfile.bio);
    setTargetLevel(savedProfile.targetLevel);
    setExamGoal(savedProfile.examGoal);
    setAvatarHue(savedProfile.avatarHue);
  }, [
    savedProfile.displayName,
    savedProfile.bio,
    savedProfile.targetLevel,
    savedProfile.examGoal,
    savedProfile.avatarHue,
  ]);

  const metrics = useMemo(() => {
    const totalXp = Object.values(state.xpByDay).reduce((sum, v) => sum + (v || 0), 0);
    const activeDays = Object.values(state.xpByDay).filter((v) => (v || 0) > 0).length;
    const totalQ = (['grammar', 'vocab', 'structure', 'reading'] as SkillKey[]).reduce(
      (sum, k) => sum + (state.stats[k]?.total || 0),
      0
    );
    const okQ = (['grammar', 'vocab', 'structure', 'reading'] as SkillKey[]).reduce(
      (sum, k) => sum + (state.stats[k]?.ok || 0),
      0
    );
    const accuracy = totalQ ? Math.round((okQ / totalQ) * 100) : 0;
    const masteredVocab = state.vocab.filter((v) => (v.interval || 0) >= 3).length;
    const draftCount = Object.values(state.drafts).filter((d) => d && d.trim().length > 0).length;
    const levelNum = Math.floor(totalXp / 200) + 1;
    const levelXp = totalXp % 200;

    // Last 7 days XP
    const week: { key: string; label: string; xp: number; isToday: boolean }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = todayStr(d);
      week.push({
        key,
        label: i === 0 ? 'Nay' : DAY_LABELS[d.getDay()],
        xp: state.xpByDay[key] || 0,
        isToday: i === 0,
      });
    }
    const maxWeekXp = Math.max(state.dailyGoal, ...week.map((w) => w.xp), 10);

    return {
      totalXp,
      activeDays,
      totalQ,
      accuracy,
      masteredVocab,
      draftCount,
      levelNum,
      levelXp,
      week,
      maxWeekXp,
    };
  }, [state]);

  const milestones = useMemo(
    () => [
      { id: 'start', title: 'Bước đầu tiên', desc: 'Tích lũy ít nhất 10 XP', done: metrics.totalXp >= 10 },
      { id: 'xp100', title: 'Chăm chỉ 100 XP', desc: 'Đạt tổng 100 XP học tập', done: metrics.totalXp >= 100 },
      { id: 'streak3', title: 'Giữ nhịp 3 ngày', desc: 'Chuỗi học đạt 3 ngày liên tiếp', done: state.streak >= 3 },
      { id: 'vocab10', title: 'Kho từ vững chắc', desc: 'Thuộc ít nhất 10 thẻ từ vựng', done: metrics.masteredVocab >= 10 },
      { id: 'write1', title: 'Cây bút đầu tiên', desc: 'Lưu ít nhất 1 bản nháp viết', done: metrics.draftCount >= 1 },
      { id: 'dict5', title: 'Thủ thư cá nhân', desc: 'Đánh dấu 5 mục trong Từ điển', done: state.dictBookmarks.length >= 5 },
    ],
    [metrics.totalXp, metrics.masteredVocab, metrics.draftCount, state.streak, state.dictBookmarks.length]
  );

  const selectedColor = AVATAR_COLORS[avatarHue % AVATAR_COLORS.length] || AVATAR_COLORS[0];
  const avatarBg = state.theme === 'dark' ? selectedColor.darkBg : selectedColor.bg;
  const isDirty =
    displayName !== savedProfile.displayName ||
    bio !== savedProfile.bio ||
    targetLevel !== savedProfile.targetLevel ||
    examGoal !== savedProfile.examGoal ||
    avatarHue !== savedProfile.avatarHue;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      displayName: displayName.trim() || 'Học viên EngStudio',
      bio: bio.trim(),
      targetLevel,
      examGoal: examGoal.trim(),
      avatarHue,
      joinedAt: savedProfile.joinedAt || Date.now(),
    });
  };

  return (
    <section className="profile-view">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hồ sơ tài khoản</h1>
          <p className="page-desc">
            Quản lý thông tin cá nhân, mục tiêu học tập, tiến độ 7 ngày và trạng thái đồng bộ.
          </p>
        </div>
        <div className="btn-group">
          <button className="btn btn-sm" type="button" onClick={onOpenSettings}>
            <Settings size={15} /> Cài đặt
          </button>
          <button className="btn btn-primary btn-sm" type="button" onClick={onOpenCloud}>
            <Cloud size={15} /> {cloudEmail ? 'Đồng bộ Cloud' : 'Đăng nhập Cloud'}
          </button>
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="card profile-hero">
        <div className="profile-hero-left">
          <div className="avatar-circle" style={{ background: avatarBg }} aria-hidden="true">
            {getInitials(displayName)}
          </div>
          <div className="profile-identity">
            <div className="profile-name-row">
              <h2>{savedProfile.displayName}</h2>
              <span className="pill pill-primary">Cấp {metrics.levelNum}</span>
              <span className="pill pill-accent">Mục tiêu {savedProfile.targetLevel}</span>
            </div>
            <p className="profile-meta">
              {cloudEmail ? (
                <>Tài khoản Cloud: <strong>{cloudEmail}</strong></>
              ) : cloudConfigured ? (
                <>Chưa đăng nhập Cloud (đã cấu hình Supabase)</>
              ) : (
                <>Chế độ lưu cục bộ (Offline-first trên trình duyệt này)</>
              )}
            </p>
            <div className="profile-level-bar">
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min(100, Math.round((metrics.levelXp / 200) * 100))}%` }}
                />
              </div>
              <span className="profile-level-text">{metrics.levelXp}/200 XP tới Cấp {metrics.levelNum + 1}</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-4" style={{ marginTop: 16 }}>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{metrics.totalXp}</div>
              <div className="stat-label">Tổng XP tích lũy</div>
            </div>
            <span className="icon-badge ib-primary"><Sparkles size={18} /></span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{state.streak}</div>
              <div className="stat-label">Chuỗi ngày ({metrics.activeDays} ngày học)</div>
            </div>
            <span className="icon-badge ib-accent"><Flame size={18} /></span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{metrics.totalQ ? `${metrics.accuracy}%` : '—'}</div>
              <div className="stat-label">{metrics.totalQ} câu trắc nghiệm</div>
            </div>
            <span className="icon-badge ib-secondary"><Target size={18} /></span>
          </div>
        </div>
        <div className="card card-stat">
          <div className="stat-card-top">
            <div>
              <div className="stat-num">{metrics.masteredVocab}</div>
              <div className="stat-label">Từ đã thuộc · {state.dictBookmarks.length} đã lưu</div>
            </div>
            <span className="icon-badge ib-success"><Layers size={18} /></span>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        {/* Editable Profile Form */}
        <form className="card" onSubmit={handleSave}>
          <div className="card-title" style={{ marginBottom: 14 }}>
            <Bookmark size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
            <span>Thông tin hồ sơ</span>
          </div>

          <div className="field">
            <label>Màu ảnh đại diện</label>
            <div className="avatar-swatches" role="group" aria-label="Chọn màu đại diện">
              {AVATAR_COLORS.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  className={`swatch-btn ${avatarHue === idx ? 'active' : ''}`}
                  style={{ background: state.theme === 'dark' ? c.darkBg : c.bg }}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => setAvatarHue(idx)}
                />
              ))}
            </div>
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="pf-name">Tên hiển thị</label>
            <input
              id="pf-name"
              className="input"
              maxLength={40}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Ví dụ: Minh Anh"
            />
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <label>Trình độ mục tiêu</label>
            <div className="goal-presets">
              {TARGET_LEVELS.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className={`chip-btn ${targetLevel === lv ? 'active' : ''}`}
                  onClick={() => setTargetLevel(lv)}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="pf-goal">Mục tiêu cá nhân / kỳ thi</label>
            <input
              id="pf-goal"
              className="input"
              maxLength={80}
              value={examGoal}
              onChange={(e) => setExamGoal(e.target.value)}
              placeholder="Ví dụ: IELTS 6.5, TNTHPT 2027, giao tiếp công việc..."
            />
          </div>

          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="pf-bio">Ghi chú / động lực học</label>
            <textarea
              id="pf-bio"
              className="textarea"
              rows={2}
              style={{ minHeight: 74 }}
              maxLength={180}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Mỗi ngày 20 phút luyện đều để tự tin nói & viết tiếng Anh."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 10 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {isDirty ? 'Có thay đổi chưa lưu' : 'Đã lưu vào máy & sẵn sàng đồng bộ'}
            </span>
            <button className="btn btn-primary btn-sm" type="submit" disabled={!isDirty}>
              <Save size={14} /> Lưu hồ sơ
            </button>
          </div>
        </form>

        {/* Right column: 7-day chart + skills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>
              <TrendingUp size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
              <span>Hoạt động 7 ngày gần nhất</span>
            </div>
            <div className="xp-week-chart" role="img" aria-label="Biểu đồ XP 7 ngày gần nhất">
              {metrics.week.map((d) => {
                const hPct = d.xp ? Math.max(10, Math.round((d.xp / metrics.maxWeekXp) * 100)) : 4;
                const hitGoal = d.xp >= state.dailyGoal;
                return (
                  <div className="xp-day-col" key={d.key} title={`${d.key}: ${d.xp} XP`}>
                    <span className="xp-day-val">{d.xp > 0 ? d.xp : ''}</span>
                    <div className="xp-day-track">
                      <div
                        className={`xp-day-bar ${hitGoal ? 'goal-hit' : ''} ${d.isToday ? 'today' : ''}`}
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className={`xp-day-label ${d.isToday ? 'today' : ''}`}>{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: 12 }}>Tiến độ theo kỹ năng</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {SKILL_META.map(({ key, label }) => {
                const st = state.stats[key] || { ok: 0, total: 0 };
                const pct = st.total ? Math.round((st.ok / st.total) * 100) : 0;
                return (
                  <div className="bar-row" key={key} style={{ marginBottom: 0 }}>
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
      </div>

      {/* Milestones */}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>
          <Award size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
          <span>Cột mốc học tập ({milestones.filter((m) => m.done).length}/{milestones.length})</span>
        </div>
        <div className="milestone-grid">
          {milestones.map((m) => (
            <div key={m.id} className={`milestone-card ${m.done ? 'done' : ''}`}>
              <span className="milestone-icon" aria-hidden="true">
                <CheckCircle2 size={18} />
              </span>
              <div>
                <div className="milestone-title">{m.title}</div>
                <div className="milestone-desc">{m.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
