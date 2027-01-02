import { useState } from 'react';
import writingPrompts from '../data/writing_prompts.json';
import phraseTransitions from '../data/phrase_transitions.json';
import phraseSensory from '../data/phrase_sensory.json';
import writingChecklist from '../data/writing_checklist.json';
import transitionBank from '../data/transition_bank.json';
import { copyText } from '../lib/speech';
import { requestAiGrade, type AiGradeResult } from '../lib/cloud';
import type { AppState, WritingPrompt } from '../types';

interface WritingViewProps {
  state: AppState;
  onSaveDraft: (promptId: string, text: string) => void;
  onToggleChecklist: (key: string) => void;
  onAwardXp: (xp: number, title: string, score: string) => void;
  onToast: (msg: string) => void;
}

export function WritingView({
  state,
  onSaveDraft,
  onToggleChecklist,
  onAwardXp,
  onToast,
}: WritingViewProps) {
  const prompts = writingPrompts as WritingPrompt[];
  const [promptId, setPromptId] = useState(prompts[0].id);
  const [showSample, setShowSample] = useState(false);
  const [aiResult, setAiResult] = useState<AiGradeResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const cur = prompts.find((p) => p.id === promptId) || prompts[0];
  const text = state.drafts[cur.id] || '';
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
  const avgLen = sentences ? Math.round(words / sentences) : 0;
  const lower = text.toLowerCase();
  const transitionsUsed = (transitionBank as string[]).filter((t) => lower.includes(t)).length;

  const insertPhrase = (phrase: string) => {
    const sep = text && !/\s$/.test(text) ? ' ' : '';
    onSaveDraft(cur.id, text + sep + phrase + ' ');
  };

  const handleAiGrade = async () => {
    if (words < 20) {
      onToast('Hãy viết ít nhất 20 từ trước khi chấm bằng AI.');
      return;
    }
    if (!state.cloud.aiUrl) {
      onToast('Chưa cấu hình Cloudflare Worker URL trong mục Cài đặt.');
      return;
    }
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await requestAiGrade(state.cloud.aiUrl, {
        promptTitle: cur.title,
        instruction: cur.desc,
        text,
        targetWords: 150,
      });
      setAiResult(res);
      onAwardXp(15, `Chấm AI: ${cur.title}`, res.band || `${res.score ?? '—'}/10`);
    } catch (e) {
      onToast('Lỗi chấm AI: ' + (e instanceof Error ? e.message : 'Không kết nối được Worker'));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Xưởng viết (Tả & Kể)</h1>
          <p className="page-desc">Luyện viết đoạn văn có hướng dẫn, thống kê trực tiếp và chấm AI qua Cloudflare Worker.</p>
        </div>
      </div>

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="field">
            <label>Chọn đề viết ({prompts.length} đề)</label>
            <select
              className="select"
              value={promptId}
              onChange={(e) => {
                setPromptId(e.target.value);
                setShowSample(false);
                setAiResult(null);
              }}
            >
              {prompts.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <p style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 0 }}>{cur.desc}</p>

          <textarea
            className="textarea"
            rows={10}
            placeholder="Bắt đầu viết đoạn văn tiếng Anh của bạn..."
            value={text}
            onChange={(e) => onSaveDraft(cur.id, e.target.value)}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '10px 0 12px' }}>
            <span className="pill">{words} từ</span>
            <span className="pill">{sentences} câu</span>
            <span className="pill">TB {avgLen} từ/câu</span>
            <span className="pill pill-primary">{transitionsUsed} từ nối</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className="btn btn-primary" type="button" disabled={aiLoading} onClick={handleAiGrade}>
              {aiLoading ? 'Đang chấm...' : 'Chấm bài bằng AI'}
            </button>
            <button className="btn" type="button" onClick={() => setShowSample(!showSample)}>
              {showSample ? 'Ẩn bài mẫu' : 'Xem bài mẫu'}
            </button>
            <button className="btn" type="button" onClick={async () => { if (await copyText(text)) onToast('Đã sao chép bài viết'); }}>
              Sao chép
            </button>
            <button className="btn btn-danger" type="button" onClick={() => onSaveDraft(cur.id, '')}>
              Xoá nội dung
            </button>
          </div>

          {showSample && (
            <div className="passage-box" style={{ marginTop: 14 }}>
              <strong>Bài mẫu tham khảo:</strong>
              <p style={{ margin: '6px 0 0' }}>{cur.model}</p>
            </div>
          )}

          {aiResult && (
            <div className="ai-score-card" style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong>Kết quả chấm AI</strong>
                {aiResult.band && <span className="pill pill-primary">{aiResult.band}</span>}
              </div>
              {aiResult.summary && <p style={{ margin: '0 0 8px', fontSize: 13.5 }}>{aiResult.summary}</p>}
              {aiResult.strengths?.length ? (
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  <strong>Điểm mạnh:</strong> {aiResult.strengths.join('; ')}
                </div>
              ) : null}
              {aiResult.improvements?.length ? (
                <div style={{ fontSize: 13, marginBottom: 6 }}>
                  <strong>Cần cải thiện:</strong> {aiResult.improvements.join('; ')}
                </div>
              ) : null}
              {aiResult.corrected && (
                <div style={{ fontSize: 13 }}>
                  <strong>Gợi ý sửa:</strong>
                  <p style={{ margin: '4px 0 0', fontStyle: 'italic' }}>{aiResult.corrected}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid" style={{ gap: 14 }}>
          <div className="card">
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Từ nối (chạm để chèn)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(phraseTransitions as string[]).map((p) => (
                <button key={p} className="phrase-chip" type="button" onClick={() => insertPhrase(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Tính từ gợi hình (chạm để chèn)</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(phraseSensory as string[]).map((p) => (
                <button key={p} className="phrase-chip" type="button" onClick={() => insertPhrase(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 style={{ margin: '0 0 10px', fontSize: 15 }}>Checklist tự chấm (10 mục)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13.5 }}>
              {(writingChecklist as string[]).map((item, i) => {
                const k = `${cur.id}_${i}`;
                return (
                  <label key={k} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(state.checklist[k])}
                      onChange={() => onToggleChecklist(k)}
                    />
                    <span>{item}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
