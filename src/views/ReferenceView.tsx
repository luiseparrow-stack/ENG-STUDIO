import { useState } from 'react';
import { Volume2, Copy, X } from 'lucide-react';
import refData from '../data/ref_data.json';
import { copyText, speakText } from '../lib/speech';

const TABS: { key: keyof typeof refData; label: string; headers: string[] }[] = [
  { key: 'tenses', label: '12 Thì cốt lõi', headers: ['Tên thì (Anh – Việt)', 'Công thức', 'Cách dùng & chức năng', 'Dấu hiệu nhận biết', 'Ví dụ', 'Ghi chú'] },
  { key: 'relative', label: 'Mệnh đề quan hệ', headers: ['Loại / Đại từ', 'Công thức / Quy tắc', 'Ví dụ', 'Ghi chú'] },
  { key: 'conditionals', label: 'Câu điều kiện', headers: ['Loại', 'Công thức', 'Ví dụ', 'Cách dùng'] },
  { key: 'reported_passive', label: 'Tường thuật & Bị động', headers: ['Chủ điểm', 'Quy tắc / Công thức', 'Ví dụ', 'Ghi chú'] },
  { key: 'pos', label: 'Từ loại & Trật tự câu', headers: ['Loại / Vị trí', 'Dấu hiệu / Hậu tố', 'Ví dụ', 'Ghi chú'] },
  { key: 'contractions', label: 'Rút gọn & Từ để hỏi', headers: ['Dạng', 'Công thức / Đầy đủ', 'Ví dụ', 'Ghi chú'] },
  { key: 'irregular', label: 'Động từ bất quy tắc', headers: ['V1 (Nguyên mẫu)', 'V2 (Quá khứ)', 'V3 (Quá khứ phân từ)', 'Nghĩa'] },
  { key: 'structures', label: 'Mẫu câu ăn điểm', headers: ['Chủ đề', 'Mẫu câu', 'Ví dụ', 'Nghĩa / Cách dùng'] },
];

export function ReferenceView({ onToast }: { onToast: (msg: string) => void }) {
  const [activeKey, setActiveKey] = useState<keyof typeof refData>('tenses');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const meta = TABS.find((t) => t.key === activeKey) || TABS[0];
  const rawRows = refData[activeKey] as string[][];
  const rows = query.trim()
    ? rawRows.filter((r) => r.some((cell) => cell.toLowerCase().includes(query.toLowerCase())))
    : rawRows;

  return (
    <section>
      <div className="ref-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 className="page-title" style={{ margin: 0 }}>
              Kho tra cứu ngữ pháp Studio
            </h1>
            <p className="page-desc" style={{ margin: '6px 0 0' }}>
              8 chuyên đề cốt lõi với tên Anh–Việt, công thức, cách dùng và ví dụ có thể nghe hoặc chép nhanh.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`ref-view-btn ${viewMode === 'table' ? 'active' : ''}`}
              type="button"
              onClick={() => setViewMode('table')}
            >
              Bảng
            </button>
            <button
              className={`ref-view-btn ${viewMode === 'card' ? 'active' : ''}`}
              type="button"
              onClick={() => setViewMode('card')}
            >
              Dạng thẻ
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 420 }}>
            <input
              className="input"
              placeholder="Tìm thì, công thức, từ khóa, ví dụ..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                aria-label="Xoá tìm kiếm"
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 0,
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>
          <span className="pill">
            Hiển thị {rows.length} / {rawRows.length} mục
          </span>
        </div>
      </div>

      <div className="ref-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`ref-tab ${activeKey === t.key ? 'active' : ''}`}
            type="button"
            onClick={() => {
              setActiveKey(t.key);
              setQuery('');
            }}
          >
            <span>{t.label}</span>
            <span className="ref-tab-cnt">{(refData[t.key] as string[][]).length}</span>
          </button>
        ))}
      </div>

      {viewMode === 'table' ? (
        <div className="card" style={{ overflowX: 'auto', padding: 0 }}>
          <table className="ref-table">
            <thead>
              <tr>
                {meta.headers.map((h) => (
                  <th key={h}>{h}</th>
                ))}
                <th style={{ width: 92 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => {
                const speakSample = activeKey === 'irregular' ? `${r[0]}, ${r[1]}, ${r[2]}` : (r[activeKey === 'tenses' ? 4 : 2] || r[0]);
                return (
                  <tr key={idx}>
                    {r.map((cell, ci) => (
                      <td key={ci}>
                        {ci === 1 && activeKey !== 'irregular' && activeKey !== 'structures' ? (
                          <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12.5 }}>{cell}</code>
                        ) : ci === 0 ? (
                          <strong>{cell}</strong>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        className="btn btn-sm"
                        type="button"
                        onClick={() => speakText(speakSample, 0.9)}
                        title="Nghe"
                      >
                        <Volume2 size={14} />
                      </button>{' '}
                      {activeKey !== 'irregular' && (
                        <button
                          className="btn btn-sm"
                          type="button"
                          onClick={async () => {
                            if (await copyText(speakSample)) onToast('Đã sao chép ví dụ');
                          }}
                          title="Chép"
                        >
                          <Copy size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-2">
          {rows.map((r, idx) => {
            const speakSample = activeKey === 'irregular' ? `${r[0]}, ${r[1]}, ${r[2]}` : (r[activeKey === 'tenses' ? 4 : 2] || r[0]);
            return (
              <div className="card" key={idx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
                  <strong>{r[0]}</strong>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm" type="button" onClick={() => speakText(speakSample, 0.9)}>
                      <Volume2 size={14} />
                    </button>
                    {activeKey !== 'irregular' && (
                      <button
                        className="btn btn-sm"
                        type="button"
                        onClick={async () => {
                          if (await copyText(speakSample)) onToast('Đã sao chép ví dụ');
                        }}
                      >
                        <Copy size={14} />
                      </button>
                    )}
                  </div>
                </div>
                {r.slice(1).map((cell, ci) => (
                  <div key={ci} style={{ fontSize: 13.5, marginBottom: 5 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{meta.headers[ci + 1]}: </span>
                    {cell}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
