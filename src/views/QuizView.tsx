import { useEffect, useState } from 'react';
import seedQuestions from '../data/seed_questions.json';
import catLabels from '../data/cat_labels.json';
import type { AppState, Question, QuizCategory } from '../types';

interface QuizViewProps {
  state: AppState;
  quickTrigger: number;
  onFinishQuiz: (items: Question[], answers: Record<number, number>, mode: 'practice' | 'exam') => void;
  onAddCustomQuestion: (q: Question) => void;
  onToast: (msg: string) => void;
}

const KEYS = ['A', 'B', 'C', 'D'];

export function QuizView({
  state,
  quickTrigger,
  onFinishQuiz,
  onAddCustomQuestion,
  onToast,
}: QuizViewProps) {
  const [cat, setCat] = useState<string>('all');
  const [level, setLevel] = useState<string>('all');
  const [count, setCount] = useState<number>(10);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');

  const [session, setSession] = useState<{
    items: Question[];
    idx: number;
    answers: Record<number, number>;
    done: boolean;
    mode: 'practice' | 'exam';
  } | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newPrompt, setNewPrompt] = useState('');
  const [newCat, setNewCat] = useState<QuizCategory>('grammar');
  const [newLevel, setNewLevel] = useState('B1-B2');
  const [newOpts, setNewOpts] = useState(['', '', '', '']);
  const [newAns, setNewAns] = useState(0);
  const [newExp, setNewExp] = useState('');

  const allQuestions: Question[] = [...(seedQuestions as Question[]), ...state.customQuestions];

  const startQuiz = (overrideCount?: number, overrideCat?: string) => {
    const useCat = overrideCat ?? cat;
    const useCount = overrideCount ?? count;
    let pool = allQuestions.filter((q) => {
      if (useCat !== 'all' && q.cat !== useCat) return false;
      if (level !== 'all' && q.level !== level) return false;
      return true;
    });
    if (!pool.length) {
      onToast('Không tìm thấy câu hỏi phù hợp bộ lọc.');
      return;
    }
    pool = [...pool].sort(() => Math.random() - 0.5).slice(0, useCount);
    setSession({ items: pool, idx: 0, answers: {}, done: false, mode });
  };

  useEffect(() => {
    if (quickTrigger > 0) startQuiz(5, 'all');
  }, [quickTrigger]);

  const submitAnswer = (optIdx: number) => {
    if (!session || session.done) return;
    if (session.mode === 'practice' && session.answers[session.idx] !== undefined) return;
    setSession({ ...session, answers: { ...session.answers, [session.idx]: optIdx } });
  };

  const nextOrFinish = () => {
    if (!session) return;
    if (session.idx < session.items.length - 1) {
      setSession({ ...session, idx: session.idx + 1 });
    } else {
      onFinishQuiz(session.items, session.answers, session.mode);
      setSession({ ...session, done: true });
    }
  };

  const handleSaveCustom = () => {
    if (!newPrompt.trim() || newOpts.some((o) => !o.trim())) {
      onToast('Vui lòng nhập đầy đủ câu hỏi và 4 đáp án.');
      return;
    }
    onAddCustomQuestion({
      id: 'cq_' + Date.now(),
      cat: newCat,
      level: newLevel,
      prompt: newPrompt.trim(),
      options: newOpts.map((o) => o.trim()),
      answer: newAns,
      exp: newExp.trim(),
    });
    setNewPrompt('');
    setNewOpts(['', '', '', '']);
    setNewExp('');
    setShowAdd(false);
    onToast('Đã thêm câu hỏi riêng!');
  };

  if (session && !session.done) {
    const q = session.items[session.idx];
    const ua = session.answers[session.idx];
    const revealed = session.mode === 'practice' && ua !== undefined;

    return (
      <section>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="pill pill-primary">
                Câu {session.idx + 1} / {session.items.length}
              </span>
              <span className="pill">{(catLabels as Record<string, string>)[q.cat] || q.cat}</span>
              <span className="pill">{q.level}</span>
            </div>
            <button className="btn btn-sm" type="button" onClick={() => setSession(null)}>
              Thoát đề
            </button>
          </div>

          {q.passage && (
            <div className="passage-box" style={{ marginBottom: 14 }}>
              {q.passage}
            </div>
          )}

          <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>{q.prompt}</h3>

          <div className="quiz-options">
            {q.options.map((opt, i) => {
              let cls = 'quiz-option';
              if (revealed) {
                if (i === q.answer) cls += ' correct';
                else if (i === ua) cls += ' wrong';
              } else if (i === ua) {
                cls += ' selected';
              }
              return (
                <button
                  key={i}
                  className={cls}
                  type="button"
                  onClick={() => submitAnswer(i)}
                >
                  <span className="opt-key">{KEYS[i]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {revealed && q.exp && (
            <div
              style={{
                marginTop: 14,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--surface-alt)',
                fontSize: 13.5,
              }}
            >
              <strong>Giải thích:</strong> {q.exp}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button className="btn btn-primary" type="button" onClick={nextOrFinish}>
              {session.idx < session.items.length - 1 ? 'Câu tiếp theo' : 'Nộp bài & Xem kết quả'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (session && session.done) {
    const correct = session.items.filter((q, i) => session.answers[i] === q.answer).length;
    return (
      <section>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0 }}>
                Kết quả: {correct} / {session.items.length} ({Math.round((correct / session.items.length) * 100)}%)
              </h2>
              <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: 13.5 }}>
                Xem lại từng câu và phần giải thích chi tiết bên dưới.
              </p>
            </div>
            <button className="btn btn-primary" type="button" onClick={() => setSession(null)}>
              Tạo đề mới
            </button>
          </div>
          <div className="grid" style={{ gap: 10 }}>
            {session.items.map((q, i) => {
              const ua = session.answers[i];
              const isOk = ua === q.answer;
              return (
                <div key={q.id + i} className={`quiz-review-item ${isOk ? 'ok' : 'bad'}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13.5, marginBottom: 4 }}>
                    <strong>
                      Câu {i + 1}: {q.prompt}
                    </strong>
                    <span className={`pill ${isOk ? 'pill-success' : 'pill-danger'}`}>
                      {isOk ? 'Đúng' : 'Sai'}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Bạn chọn:{' '}
                    <strong>{ua !== undefined ? `${KEYS[ua]}. ${q.options[ua]}` : 'Bỏ trống'}</strong> · Đáp án:{' '}
                    <strong>
                      {KEYS[q.answer]}. {q.options[q.answer]}
                    </strong>
                  </div>
                  {q.exp && <div style={{ fontSize: 13, marginTop: 4 }}>{q.exp}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1 className="page-title">Luyện đề & Trắc nghiệm</h1>
          <p className="page-desc">Ngân hàng {allQuestions.length} câu hỏi có giải thích chi tiết.</p>
        </div>
        <button className="btn" type="button" onClick={() => setShowAdd(!showAdd)}>
          {showAdd ? 'Đóng form' : '+ Thêm câu hỏi riêng'}
        </button>
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15.5 }}>Thêm câu hỏi mới</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Chủ đề</label>
              <select className="select" value={newCat} onChange={(e) => setNewCat(e.target.value as QuizCategory)}>
                {Object.entries(catLabels as Record<string, string>).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Độ khó</label>
              <select className="select" value={newLevel} onChange={(e) => setNewLevel(e.target.value)}>
                <option>A2-B1</option>
                <option>B1-B2</option>
                <option>B2-C1</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>Câu hỏi</label>
            <textarea className="textarea" rows={2} value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)} />
          </div>
          <div className="grid grid-2">
            {KEYS.map((k, i) => (
              <div className="field" key={k}>
                <label>Đáp án {k}</label>
                <input
                  className="input"
                  value={newOpts[i]}
                  onChange={(e) => {
                    const next = [...newOpts];
                    next[i] = e.target.value;
                    setNewOpts(next);
                  }}
                />
              </div>
            ))}
          </div>
          <div className="grid grid-2">
            <div className="field">
              <label>Đáp án đúng</label>
              <select className="select" value={newAns} onChange={(e) => setNewAns(Number(e.target.value))}>
                {KEYS.map((k, i) => (
                  <option key={k} value={i}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Giải thích (tùy chọn)</label>
              <input className="input" value={newExp} onChange={(e) => setNewExp(e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary" type="button" onClick={handleSaveCustom}>
            Lưu câu hỏi
          </button>
        </div>
      )}

      <div className="card">
        <div className="grid grid-2" style={{ marginBottom: 14 }}>
          <div className="field">
            <label>Chủ đề</label>
            <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">Tất cả chủ đề</option>
              <option value="grammar">Ngữ pháp (Thì, Mệnh đề, Từ loại)</option>
              <option value="vocab">Từ vựng & Collocations</option>
              <option value="structure">Cấu trúc câu & Rút gọn</option>
              <option value="reading">Đọc hiểu (Reading)</option>
            </select>
          </div>
          <div className="field">
            <label>Độ khó</label>
            <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="all">Mọi cấp độ</option>
              <option value="A2-B1">A2-B1</option>
              <option value="B1-B2">B1-B2</option>
              <option value="B2-C1">B2-C1</option>
            </select>
          </div>
          <div className="field">
            <label>Số lượng câu</label>
            <select className="select" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[5, 10, 15, 20, 30].map((n) => (
                <option key={n} value={n}>
                  {n} câu
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Chế độ</label>
            <select className="select" value={mode} onChange={(e) => setMode(e.target.value as 'practice' | 'exam')}>
              <option value="practice">Luyện tập (xem giải thích ngay)</option>
              <option value="exam">Thi thử (nộp bài mới chấm)</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => startQuiz()}>
          Bắt đầu làm đề
        </button>
      </div>
    </section>
  );
}
