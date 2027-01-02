import { useEffect, useState } from 'react';
import { Volume2, Square, Mic, Eye, EyeOff } from 'lucide-react';
import dictationItems from '../data/dictation_items.json';
import shadowingPacks from '../data/shadowing_packs.json';
import shadowTips from '../data/shadow_tips.json';
import { getEnglishVoices, normWords, speakText, stopSpeaking, wordMatchRatio } from '../lib/speech';
import type { DictationItem, ShadowingPack } from '../types';

interface ListeningViewProps {
  onFinishDictation: (ok: number, total: number, title: string) => void;
  onToast: (msg: string) => void;
}

export function ListeningView({ onFinishDictation, onToast }: ListeningViewProps) {
  const dictList = dictationItems as DictationItem[];
  const packs = shadowingPacks as ShadowingPack[];
  const tips = shadowTips as Record<string, string>;

  const [tab, setTab] = useState<'dictation' | 'shadowing'>('dictation');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(0.9);
  const [isPlaying, setIsPlaying] = useState(false);

  // Dictation state
  const [level, setLevel] = useState('all');
  const [dIdx, setDIdx] = useState(0);
  const [input, setInput] = useState('');
  const [showAns, setShowAns] = useState(false);
  const [checked, setChecked] = useState<{ word: string; ok: boolean }[] | null>(null);

  // Shadowing state
  const [packId, setPackId] = useState(packs[0].id);
  const [showVi, setShowVi] = useState(true);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [micScores, setMicScores] = useState<Record<number, { text: string; score: number }>>({});

  useEffect(() => {
    const load = () => setVoices(getEnglishVoices());
    load();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = load;
    }
    return () => { stopSpeaking(); setIsPlaying(false); };
  }, []);

  const filteredDict = dictList.filter((d) => level === 'all' || d.level === level);
  const curDict = filteredDict[dIdx % Math.max(1, filteredDict.length)] || dictList[0];
  const curPack = packs.find((p) => p.id === packId) || packs[0];

  const handleCheck = () => {
    const target = normWords(curDict.text);
    const typed = normWords(input);
    const result = target.map((w, i) => ({ word: w, ok: typed[i] === w }));
    const okCount = result.filter((r) => r.ok).length;
    setChecked(result);
    onFinishDictation(okCount, target.length, `Nghe chép: ${curDict.hint}`);
  };

  const playTwice = () => {
    setIsPlaying(true);
    speakText(curDict.text, rate, voiceURI, () => {
      window.setTimeout(() => {
        speakText(curDict.text, Math.max(0.65, rate - 0.1), voiceURI, () => setIsPlaying(false));
      }, 650);
    });
  };

  const showHint = () => {
    const hint = curDict.text
      .split(/\s+/)
      .map((w) => w[0] + '_'.repeat(Math.max(1, w.length - 1)))
      .join(' ');
    onToast(`Gợi ý: ${hint}`);
  };

  const recognizeLine = (lineIdx: number, target: string) => {
    const SR = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SR) {
      onToast('Trình duyệt này chưa hỗ trợ nhận diện giọng nói.');
      return;
    }
    const rec = new SR() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      start: () => void;
    };
    rec.lang = 'en-US';
    rec.interimResults = false;
    setActiveLine(lineIdx);
    rec.onresult = (e) => {
      const spoken = e.results[0][0].transcript;
      const score = wordMatchRatio(target, spoken);
      setMicScores((prev) => ({ ...prev, [lineIdx]: { text: spoken, score } }));
      setActiveLine(null);
    };
    rec.onerror = () => {
      setActiveLine(null);
      onToast('Không nghe rõ giọng nói, hãy thử lại.');
    };
    rec.start();
  };

  return (
    <section>
      <div
        className="hero-banner hero-listening"
        style={{ backgroundImage: "url('/images/hero-listening.jpg')" }}
      >
        <div className="hero-content">
          <div className="hero-eyebrow">Web Speech API • Không cần tải file audio</div>
          <h1 className="page-title">Nghe & Shadowing</h1>
          <p className="page-desc">
            {dictList.length} bài chép chính tả (A2–C2) và {packs.length} đoạn luyện nói đuổi có chấm Micro.
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className={`btn btn-sm ${tab === 'dictation' ? 'btn-primary' : ''}`}
              type="button"
              onClick={() => setTab('dictation')}
            >
              Chép chính tả ({dictList.length})
            </button>
            <button
              className={`btn btn-sm ${tab === 'shadowing' ? 'btn-primary' : ''}`}
              type="button"
              onClick={() => setTab('shadowing')}
            >
              Shadowing ({packs.length})
            </button>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 140 }}
              value={voiceURI}
              onChange={(e) => setVoiceURI(e.target.value)}
            >
              <option value="">Giọng mặc định</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 'auto' }}
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
            >
              {[0.65, 0.75, 0.9, 1.0, 1.15].map((r) => (
                <option key={r} value={r}>
                  {r}x
                </option>
              ))}
            </select>
            <span className={`waveform ${isPlaying ? "playing" : ""}`} aria-hidden="true"><span /><span /><span /><span /><span /></span>
            <button className="btn btn-sm" type="button" onClick={() => { stopSpeaking(); setIsPlaying(false); }}>
              <Square size={13} /> Dừng
            </button>
          </div>
        </div>
      </div>

      {tab === 'dictation' ? (
        <div className="card">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
            {['all', 'A2-B1', 'B1-B2', 'B2-C1', 'C1-C2'].map((lv) => (
              <button
                key={lv}
                className={`chip ${level === lv ? 'active' : ''}`}
                type="button"
                onClick={() => {
                  setLevel(lv);
                  setDIdx(0);
                  setInput('');
                  setChecked(null);
                  setShowAns(false);
                }}
              >
                {lv === 'all' ? 'Tất cả' : lv}
              </button>
            ))}
            <span className="pill" style={{ marginLeft: 'auto' }}>
              Bài {(dIdx % Math.max(1, filteredDict.length)) + 1} / {filteredDict.length} · {curDict.hint}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => { setIsPlaying(true); speakText(curDict.text, rate, voiceURI, () => setIsPlaying(false)); }}>
              <Volume2 size={14} /> Nghe ({rate}x)
            </button>
            <button className="btn btn-sm" type="button" onClick={() => { setIsPlaying(true); speakText(curDict.text, 0.7, voiceURI, () => setIsPlaying(false)); }}>
              Nghe chậm (0.7x)
            </button>
            <button className="btn btn-sm" type="button" onClick={playTwice}>
              Nghe 2 lần
            </button>
            <button className="btn btn-sm" type="button" onClick={showHint}>
              Gợi ý chữ đầu
            </button>
            <button className="btn btn-sm" type="button" onClick={() => setShowAns(!showAns)}>
              {showAns ? 'Ẩn đáp án' : 'Hiện đáp án'}
            </button>
          </div>

          <textarea
            className="textarea"
            rows={3}
            placeholder="Gõ lại chính xác câu bạn nghe được..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" type="button" onClick={handleCheck}>
              Chấm bài
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="btn btn-sm"
                type="button"
                onClick={() => {
                  setDIdx((i) => Math.max(0, i - 1));
                  setInput('');
                  setChecked(null);
                  setShowAns(false);
                }}
              >
                Bài trước
              </button>
              <button
                className="btn btn-sm"
                type="button"
                onClick={() => {
                  setDIdx((i) => i + 1);
                  setInput('');
                  setChecked(null);
                  setShowAns(false);
                }}
              >
                Bài tiếp
              </button>
            </div>
          </div>

          {checked && (
            <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {checked.map((c, i) => (
                <span key={i} className={`pill ${c.ok ? 'pill-success' : 'pill-danger'}`}>
                  {c.word}
                </span>
              ))}
            </div>
          )}

          {showAns && (
            <div className="passage-box" style={{ marginTop: 12 }}>
              <strong>Đáp án:</strong> {curDict.text}
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
            <select
              className="select"
              style={{ maxWidth: 360 }}
              value={packId}
              onChange={(e) => {
                setPackId(e.target.value);
                setMicScores({});
                setActiveLine(null);
              }}
            >
              {packs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <button className="btn btn-sm" type="button" onClick={() => setShowVi(!showVi)}>
              {showVi ? <EyeOff size={14} /> : <Eye size={14} />} {showVi ? 'Ẩn dịch' : 'Hiện dịch'}
            </button>
          </div>

          {tips[curPack.id] && (
            <div className="passage-box" style={{ marginBottom: 14, fontSize: 13.5 }}>
              <strong>Mẹo phát âm / nối âm:</strong> {tips[curPack.id]}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {curPack.lines.map((line, i) => {
              const sc = micScores[i];
              return (
                <div
                  key={i}
                  className={`shadow-line ${activeLine === i ? 'active-line' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 500 }}>{line.en}</div>
                      {showVi && (
                        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                          {line.vi}
                        </div>
                      )}
                      {sc && (
                        <div style={{ fontSize: 12.5, marginTop: 6 }}>
                          <span className={`pill ${sc.score >= 75 ? 'pill-success' : 'pill-danger'}`}>
                            Khớp {sc.score}%
                          </span>{' '}
                          <span style={{ color: 'var(--text-muted)' }}>Bạn đọc: “{sc.text}”</span>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-sm"
                        type="button"
                        onClick={() => {
                          setActiveLine(i);
                          setIsPlaying(true); speakText(line.en, rate, voiceURI, () => { setActiveLine(null); setIsPlaying(false); });
                        }}
                      >
                        <Volume2 size={14} /> Nghe
                      </button>
                      <button
                        className="btn btn-sm btn-secondary"
                        type="button"
                        onClick={() => recognizeLine(i, line.en)}
                      >
                        <Mic size={14} /> Mic
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
