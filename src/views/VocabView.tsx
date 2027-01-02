import { useEffect, useState } from 'react';
import { Volume2, Trash2 } from 'lucide-react';
import deckLabels from '../data/deck_labels.json';
import { speakText } from '../lib/speech';
import type { DeckKey, VocabItem } from '../types';

interface VocabViewProps {
  vocab: VocabItem[];
  onRate: (id: string, days: number) => void;
  onAdd: (item: VocabItem) => void;
  onDelete: (id: string) => void;
  onToast: (msg: string) => void;
}

export function VocabView({ vocab, onRate, onAdd, onDelete, onToast }: VocabViewProps) {
  const [deck, setDeck] = useState<'all' | 'due' | DeckKey>('all');
  const [mode, setMode] = useState<'card' | 'table'>('card');
  const [search, setSearch] = useState('');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [word, setWord] = useState('');
  const [ipa, setIpa] = useState('');
  const [vi, setVi] = useState('');
  const [en, setEn] = useState('');
  const [ex, setEx] = useState('');
  const [newDeck, setNewDeck] = useState<DeckKey>('daily');

  const now = Date.now();
  const list = vocab.filter((v) => {
    if (deck === 'due' && (v.due || 0) > now) return false;
    if (deck !== 'all' && deck !== 'due' && v.deck !== deck) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        v.word.toLowerCase().includes(q) ||
        (v.vi || '').toLowerCase().includes(q) ||
        (v.en || '').toLowerCase().includes(q) ||
        (v.ex || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const cur = list.length ? list[idx % list.length] : null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode !== 'card' || !cur) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, cur]);

  const handleAdd = () => {
    if (!word.trim() || !vi.trim()) {
      onToast('Vui lòng nhập từ vựng và nghĩa tiếng Việt.');
      return;
    }
    onAdd({
      id: 'v_' + Date.now(),
      word: word.trim(),
      ipa: ipa.trim(),
      vi: vi.trim(),
      en: en.trim(),
      ex: ex.trim(),
      deck: newDeck,
      due: 0,
      interval: 0,
      reps: 0,
    });
    setWord('');
    setIpa('');
    setVi('');
    setEn('');
    setEx('');
    setShowAdd(false);
    onToast('Đã thêm thẻ từ vựng mới!');
  };

  return (
    <section>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1 className="page-title">Từ vựng & Flashcards (SRS)</h1>
          <p className="page-desc">Lặp lại ngắt quãng với {vocab.length} thẻ từ vựng.</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-sm" type="button" onClick={() => setMode(mode === 'card' ? 'table' : 'card')}>
            {mode === 'card' ? 'Xem dạng bảng' : 'Xem dạng thẻ'}
          </button>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => setShowAdd(!showAdd)}>
            + Thêm từ mới
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="grid grid-2">
            <div className="field">
              <label>Từ / cụm từ</label>
              <input className="input" value={word} onChange={(e) => setWord(e.target.value)} />
            </div>
            <div className="field">
              <label>Bộ thẻ</label>
              <select className="select" value={newDeck} onChange={(e) => setNewDeck(e.target.value as DeckKey)}>
                {Object.entries(deckLabels as Record<string, string>).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Phiên âm IPA · Từ loại</label>
              <input className="input" placeholder="/ˈvɪv.ɪd/ · adj" value={ipa} onChange={(e) => setIpa(e.target.value)} />
            </div>
            <div className="field">
              <label>Nghĩa tiếng Việt</label>
              <input className="input" value={vi} onChange={(e) => setVi(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label>Định nghĩa tiếng Anh (tùy chọn)</label>
            <input className="input" value={en} onChange={(e) => setEn(e.target.value)} />
          </div>
          <div className="field">
            <label>Câu ví dụ</label>
            <input className="input" value={ex} onChange={(e) => setEx(e.target.value)} />
          </div>
          <button className="btn btn-primary" type="button" onClick={handleAdd}>
            Lưu thẻ
          </button>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
        {([
          ['all', 'Tất cả'],
          ['due', 'Cần ôn hôm nay'],
          ['descriptive', 'Tả & Kể'],
          ['academic', 'Học thuật'],
          ['daily', 'Giao tiếp'],
          ['phrasal', 'Phrasal Verbs'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            className={`chip ${deck === k ? 'active' : ''}`}
            type="button"
            onClick={() => {
              setDeck(k);
              setIdx(0);
              setFlipped(false);
            }}
          >
            {label}
          </button>
        ))}
        {mode === 'table' && (
          <input
            className="input"
            style={{ maxWidth: 260, marginLeft: 'auto' }}
            placeholder="Tìm từ hoặc nghĩa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        )}
      </div>

      {mode === 'card' ? (
        cur ? (
          <div className="card" style={{ maxWidth: 680, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 10 }}>
              Thẻ {(idx % list.length) + 1} / {list.length} · Nhấn thẻ hoặc phím Space để lật
            </div>
            <div
              className="flashcard-stage"
              onClick={() => setFlipped(!flipped)}
            >
              <div className={`flashcard ${flipped ? 'flipped' : ''}`}>
                <div className="fc-face">
                  <span className="pill" style={{ marginBottom: 10 }}>
                    {(deckLabels as Record<string, string>)[cur.deck] || cur.deck}
                  </span>
                  <div style={{ fontSize: 28, fontWeight: 700 }}>{cur.word}</div>
                  {cur.ipa && <div style={{ color: 'var(--text-muted)', marginTop: 6 }}>{cur.ipa}</div>}
                </div>
                <div className="fc-face fc-back">
                  <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 6 }}>{cur.vi}</div>
                  {cur.en && (
                    <div style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 8 }}>{cur.en}</div>
                  )}
                  {cur.ex && (
                    <div style={{ fontSize: 14, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      “{cur.ex}”
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 14 }}>
              <button className="btn btn-sm" type="button" onClick={() => speakText(cur.word, 1)}>
                <Volume2 size={14} /> 1.0x
              </button>
              <button className="btn btn-sm" type="button" onClick={() => speakText(cur.word, 0.75)}>
                0.75x
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              <button className="btn btn-danger btn-sm" type="button" onClick={() => { onRate(cur.id, 0); setFlipped(false); setIdx((i) => i + 1); }}>
                Quên (Ngay)
              </button>
              <button className="btn btn-sm" type="button" onClick={() => { onRate(cur.id, 1); setFlipped(false); setIdx((i) => i + 1); }}>
                Khó (1 ngày)
              </button>
              <button className="btn btn-secondary btn-sm" type="button" onClick={() => { onRate(cur.id, 3); setFlipped(false); setIdx((i) => i + 1); }}>
                Tốt (3 ngày)
              </button>
              <button className="btn btn-primary btn-sm" type="button" onClick={() => { onRate(cur.id, 7); setFlipped(false); setIdx((i) => i + 1); }}>
                Dễ (7 ngày)
              </button>
            </div>
          </div>
        ) : (
          <div className="card">Không có thẻ nào cần ôn trong bộ lọc này!</div>
        )
      ) : (
        <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
          <table className="ref-table">
            <thead>
              <tr>
                <th>Từ / Cụm từ</th>
                <th>Nghĩa tiếng Việt</th>
                <th>Bộ thẻ</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.word}</strong>
                    {v.ipa && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.ipa}</div>}
                  </td>
                  <td>
                    {v.vi}
                    {v.ex && <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>{v.ex}</div>}
                  </td>
                  <td>
                    <span className="pill">{(deckLabels as Record<string, string>)[v.deck] || v.deck}</span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button className="btn btn-sm" type="button" onClick={() => speakText(v.word, 0.9)}>
                      <Volume2 size={14} />
                    </button>{' '}
                    <button className="btn btn-sm btn-danger" type="button" onClick={() => onDelete(v.id)} aria-label="Xoá">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
