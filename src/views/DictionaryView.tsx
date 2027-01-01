import { useMemo, useState } from 'react';
import { Volume2, Bookmark, Plus } from 'lucide-react';
import dictPv from '../data/dict_pv.json';
import dictCol from '../data/dict_col.json';
import dictDomains from '../data/dict_domains.json';
import { speakText } from '../lib/speech';
import type { DeckKey, DictColItem, DictPvItem } from '../types';

interface DictionaryViewProps {
  bookmarks: string[];
  onToggleBookmark: (key: string) => void;
  onAddToVocab: (word: string, meaning: string, example: string, deck: DeckKey) => void;
}

const PAGE_SIZE = 40;

export function DictionaryView({ bookmarks, onToggleBookmark, onAddToVocab }: DictionaryViewProps) {
  const [tab, setTab] = useState<'pv' | 'col' | 'saved'>('pv');
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('all');
  const [domain, setDomain] = useState('all');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const pvItems = dictPv.items as DictPvItem[];
  const colItems = dictCol.items as DictColItem[];
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const filteredPv = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pvItems.filter((it) => {
      if (tab === 'saved' && !bookmarkSet.has(`pv_${it.id}`)) return false;
      if (chapter !== 'all' && String(it.ch) !== chapter) return false;
      if (q && !`${it.v} ${it.m} ${it.e}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [pvItems, query, chapter, tab, bookmarkSet]);

  const filteredCol = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colItems.filter((it) => {
      if (tab === 'saved' && !bookmarkSet.has(`col_${it.id}`)) return false;
      if (domain !== 'all' && it.s.t !== domain) return false;
      if (q && !`${it.g.p} ${it.g.m} ${it.g.e} ${it.s.p} ${it.s.m} ${it.s.e} ${it.s.t}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [colItems, query, domain, tab, bookmarkSet]);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1 className="page-title">Từ điển tích hợp (1.045 mục)</h1>
          <p className="page-desc">
            525 Phrasal Verbs (10 chương) và 520 Collocations (260 cặp General ↔ Specific theo 15 lĩnh vực).
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <button
            className={`dict-tab ${tab === 'pv' ? 'active' : ''}`}
            type="button"
            onClick={() => {
              setTab('pv');
              setLimit(PAGE_SIZE);
            }}
          >
            Phrasal Verbs ({pvItems.length})
          </button>
          <button
            className={`dict-tab ${tab === 'col' ? 'active' : ''}`}
            type="button"
            onClick={() => {
              setTab('col');
              setLimit(PAGE_SIZE);
            }}
          >
            Collocations ({colItems.length * 2})
          </button>
          <button
            className={`dict-tab ${tab === 'saved' ? 'active' : ''}`}
            type="button"
            onClick={() => {
              setTab('saved');
              setLimit(PAGE_SIZE);
            }}
          >
            Đã lưu ({bookmarks.length})
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ flex: '1 1 260px' }}
            placeholder="Tìm cụm từ, nghĩa tiếng Việt, lĩnh vực hoặc ví dụ..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
          />
          {tab === 'pv' && (
            <select className="select" style={{ width: 'auto' }} value={chapter} onChange={(e) => setChapter(e.target.value)}>
              <option value="all">Tất cả chương</option>
              {dictPv.chapters.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.short}
                </option>
              ))}
            </select>
          )}
          {tab === 'col' && (
            <select className="select" style={{ width: 'auto' }} value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="all">Tất cả lĩnh vực</option>
              {(dictDomains as string[]).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {(tab === 'pv' || tab === 'saved') && filteredPv.length > 0 && (
        <div className="grid grid-2" style={{ marginBottom: 14 }}>
          {filteredPv.slice(0, limit).map((it) => {
            const bkKey = `pv_${it.id}`;
            const saved = bookmarkSet.has(bkKey);
            return (
              <div className="card" key={bkKey}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                  <div>
                    <strong style={{ fontSize: 16 }}>{it.v}</strong>
                    <div style={{ fontSize: 13.5, marginTop: 4 }}>{it.m}</div>
                  </div>
                  <span className="pill">Ch.{it.ch}</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', margin: '8px 0 10px' }}>
                  “{it.e}”
                </p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm" type="button" onClick={() => speakText(it.v, 0.95)}>
                    <Volume2 size={14} /> Nghe
                  </button>
                  <button className={`btn btn-sm ${saved ? 'btn-primary' : ''}`} type="button" onClick={() => onToggleBookmark(bkKey)}>
                    <Bookmark size={14} /> {saved ? 'Đã lưu' : 'Lưu'}
                  </button>
                  <button className="btn btn-sm" type="button" onClick={() => onAddToVocab(it.v, it.m, it.e, 'phrasal')}>
                    <Plus size={14} /> Flashcard
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(tab === 'col' || tab === 'saved') && filteredCol.length > 0 && (
        <div className="grid" style={{ gap: 12 }}>
          {filteredCol.slice(0, limit).map((it) => {
            const bkKey = `col_${it.id}`;
            const saved = bookmarkSet.has(bkKey);
            return (
              <div className="card" key={bkKey}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
                  <span className="pill pill-primary">{it.s.t}</span>
                  <button className={`btn btn-sm ${saved ? 'btn-primary' : ''}`} type="button" onClick={() => onToggleBookmark(bkKey)}>
                    <Bookmark size={14} /> {saved ? 'Đã lưu' : 'Lưu cặp'}
                  </button>
                </div>
                <div className="grid grid-2">
                  <div className="col-side">
                    <div style={{ fontSize: 11.5, color: 'var(--text-subtle)', marginBottom: 4 }}>GENERAL</div>
                    <strong>{it.g.p}</strong>
                    <div style={{ fontSize: 13.5, margin: '4px 0' }}>{it.g.m}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 8 }}>
                      “{it.g.e}”
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" type="button" onClick={() => speakText(it.g.p, 0.95)}>
                        <Volume2 size={13} />
                      </button>
                      <button className="btn btn-sm" type="button" onClick={() => onAddToVocab(it.g.p, it.g.m, it.g.e, 'daily')}>
                        <Plus size={13} /> Flashcard
                      </button>
                    </div>
                  </div>
                  <div className="col-side specific">
                    <div style={{ fontSize: 11.5, color: 'var(--primary)', marginBottom: 4 }}>SPECIFIC ({it.s.t})</div>
                    <strong>{it.s.p}</strong>
                    <div style={{ fontSize: 13.5, margin: '4px 0' }}>{it.s.m}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: 8 }}>
                      “{it.s.e}”
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" type="button" onClick={() => speakText(it.s.p, 0.95)}>
                        <Volume2 size={13} />
                      </button>
                      <button
                        className="btn btn-sm"
                        type="button"
                        onClick={() => onAddToVocab(it.s.p, `[${it.s.t}] ${it.s.m}`, it.s.e, 'academic')}
                      >
                        <Plus size={13} /> Flashcard
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'pv' && filteredPv.length > limit && (
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button className="btn" type="button" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Xem thêm ({filteredPv.length - limit} mục còn lại)
          </button>
        </div>
      )}
      {tab === 'col' && filteredCol.length > limit && (
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button className="btn" type="button" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            Xem thêm ({filteredCol.length - limit} cặp còn lại)
          </button>
        </div>
      )}
    </section>
  );
}
