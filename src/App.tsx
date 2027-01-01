import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { ToastContainer } from './components/ToastContainer';
import { SettingsModal } from './components/SettingsModal';
import { CloudModal } from './components/CloudModal';
import { DashboardView } from './views/DashboardView';
import {
  addXpToState,
  createDefaultState,
  loadState,
  recordStat,
  saveState,
  todayStr,
} from './lib/storage';
import {
  buildSupabaseClient,
  getCurrentUser,
  pullProgressFromCloud,
  pushProgressToCloud,
} from './lib/cloud';
import type { AppState, DeckKey, Question, ToastMessage, ViewId, VocabItem } from './types';

const QuizView = lazy(() => import('./views/QuizView').then((m) => ({ default: m.QuizView })));
const VocabView = lazy(() => import('./views/VocabView').then((m) => ({ default: m.VocabView })));
const WritingView = lazy(() => import('./views/WritingView').then((m) => ({ default: m.WritingView })));
const ListeningView = lazy(() => import('./views/ListeningView').then((m) => ({ default: m.ListeningView })));
const ReferenceView = lazy(() => import('./views/ReferenceView').then((m) => ({ default: m.ReferenceView })));
const DictionaryView = lazy(() => import('./views/DictionaryView').then((m) => ({ default: m.DictionaryView })));

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cloudOpen, setCloudOpen] = useState(false);
  const [quickQuizTrigger, setQuickQuizTrigger] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [user, setUser] = useState<User | null>(null);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const isDark = state.theme === 'dark';
    if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#121815' : '#2D5A4C');
  }, [state.theme]);

  const sbClient: SupabaseClient | null = useMemo(
    () => buildSupabaseClient(state.cloud),
    [state.cloud.sbUrl, state.cloud.sbKey]
  );

  useEffect(() => {
    let active = true;
    if (!sbClient) {
      setUser(null);
      return;
    }
    getCurrentUser(sbClient).then((u) => {
      if (active) setUser(u);
    });
    const { data: sub } = sbClient.auth.onAuthStateChange((_ev, session) => {
      if (active) setUser(session?.user || null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [sbClient]);

  const xpToday = state.xpByDay[todayStr()] || 0;

  const navigate = (v: ViewId) => {
    setActiveView(v);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setState((prev) => {
      const next = prev.theme === 'dark' ? 'light' : 'dark';
      toast(next === 'dark' ? 'Đã bật giao diện tối' : 'Đã bật giao diện sáng');
      return { ...prev, theme: next };
    });
  };

  const handleFinishQuiz = (items: Question[], answers: Record<number, number>, mode: 'practice' | 'exam') => {
    const correct = items.filter((q, i) => answers[i] === q.answer).length;
    const xp = correct * 5 + (mode === 'exam' ? 10 : 5);
    setState((prev) => {
      let next = prev;
      items.forEach((q, i) => {
        next = recordStat(next, q.cat, answers[i] === q.answer ? 1 : 0, 1);
      });
      next = addXpToState(next, xp);
      next = {
        ...next,
        history: [
          {
            ts: Date.now(),
            type: 'quiz',
            title: mode === 'exam' ? 'Thi thử trắc nghiệm' : 'Luyện đề trắc nghiệm',
            score: `${correct}/${items.length}`,
            xp,
          },
          ...next.history,
        ].slice(0, 50),
      };
      return next;
    });
    toast(`Hoàn thành đề! +${xp} XP`);
  };

  const handleRateVocab = (id: string, days: number) => {
    setState((prev) => {
      const vocab = prev.vocab.map((v) =>
        v.id === id
          ? { ...v, interval: days, due: Date.now() + days * 86400000, reps: (v.reps || 0) + 1 }
          : v
      );
      return addXpToState({ ...prev, vocab }, 2);
    });
  };

  const handleAddToVocab = (word: string, vi: string, ex: string, deck: DeckKey) => {
    setState((prev) => {
      if (prev.vocab.some((v) => v.word.toLowerCase() === word.toLowerCase())) {
        toast('Từ này đã có trong Flashcards.');
        return prev;
      }
      toast(`Đã thêm "${word}" vào Flashcards!`);
      return {
        ...prev,
        vocab: [
          {
            id: 'v_' + Date.now(),
            word,
            vi,
            ex,
            deck,
            due: 0,
            interval: 0,
            reps: 0,
          },
          ...prev.vocab,
        ],
      };
    });
  };

  const handlePush = async () => {
    if (!sbClient || !user) return;
    try {
      await pushProgressToCloud(sbClient, user, state);
      setState((prev) => ({
        ...prev,
        cloud: { ...prev.cloud, lastSync: new Date().toLocaleString('vi-VN') },
      }));
      toast('Đã đẩy dữ liệu lên Supabase Cloud!');
    } catch (e) {
      toast('Lỗi đồng bộ: ' + (e instanceof Error ? e.message : 'Thất bại'));
    }
  };

  const handlePull = async () => {
    if (!sbClient || !user) return;
    try {
      const remote = await pullProgressFromCloud(sbClient, user);
      if (!remote) {
        toast('Chưa có dữ liệu trên Cloud.');
        return;
      }
      setState((prev) => ({
        ...prev,
        ...remote,
        cloud: { ...prev.cloud, lastSync: new Date().toLocaleString('vi-VN') },
      }));
      toast('Đã tải tiến độ từ Cloud!');
    } catch (e) {
      toast('Lỗi tải dữ liệu: ' + (e instanceof Error ? e.message : 'Thất bại'));
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        open={sidebarOpen}
        xpToday={xpToday}
        dailyGoal={state.dailyGoal}
        streak={state.streak}
        vocabCount={state.vocab.length}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenCloud={() => setCloudOpen(true)}
        cloudEmail={user?.email || null}
        cloudConfigured={Boolean(sbClient)}
      />

      {sidebarOpen && <div className="drawer-backdrop open" onClick={() => setSidebarOpen(false)} />}

      <div className="main-wrap">
        <Topbar
          xpToday={xpToday}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="container">
          <Suspense fallback={<div className="card">Đang tải phân hệ...</div>}>
            {activeView === 'dashboard' && (
              <DashboardView
                state={state}
                onNavigate={navigate}
                onQuickQuiz={() => {
                  navigate('quiz');
                  setQuickQuizTrigger((n) => n + 1);
                }}
                onClearHistory={() => {
                  setState((prev) => ({ ...prev, history: [] }));
                  toast('Đã xoá lịch sử luyện tập');
                }}
              />
            )}

            {activeView === 'quiz' && (
              <QuizView
                state={state}
                quickTrigger={quickQuizTrigger}
                onFinishQuiz={handleFinishQuiz}
                onAddCustomQuestion={(q) =>
                  setState((prev) => ({ ...prev, customQuestions: [...prev.customQuestions, q] }))
                }
                onToast={toast}
              />
            )}

            {activeView === 'vocab' && (
              <VocabView
                vocab={state.vocab}
                onRate={handleRateVocab}
                onAdd={(item: VocabItem) => setState((prev) => ({ ...prev, vocab: [item, ...prev.vocab] }))}
                onDelete={(id) =>
                  setState((prev) => ({ ...prev, vocab: prev.vocab.filter((v) => v.id !== id) }))
                }
                onToast={toast}
              />
            )}

            {activeView === 'writing' && (
              <WritingView
                state={state}
                onSaveDraft={(pid, text) =>
                  setState((prev) => ({ ...prev, drafts: { ...prev.drafts, [pid]: text } }))
                }
                onToggleChecklist={(k) =>
                  setState((prev) => ({
                    ...prev,
                    checklist: { ...prev.checklist, [k]: !prev.checklist[k] },
                  }))
                }
                onAwardXp={(xp, title, score) =>
                  setState((prev) => {
                    const next = addXpToState(prev, xp);
                    return {
                      ...next,
                      history: [{ ts: Date.now(), type: 'writing', title, score, xp }, ...next.history].slice(0, 50),
                    };
                  })
                }
                onToast={toast}
              />
            )}

            {activeView === 'listening' && (
              <ListeningView
                onFinishDictation={(ok, total, title) =>
                  setState((prev) => {
                    let next = recordStat(prev, 'dictation', ok, total);
                    const xp = ok >= Math.ceil(total * 0.7) ? 10 : 4;
                    next = addXpToState(next, xp);
                    return {
                      ...next,
                      history: [
                        { ts: Date.now(), type: 'dictation', title, score: `${ok}/${total}`, xp },
                        ...next.history,
                      ].slice(0, 50),
                    };
                  })
                }
                onToast={toast}
              />
            )}

            {activeView === 'reference' && <ReferenceView onToast={toast} />}

            {activeView === 'dictionary' && (
              <DictionaryView
                bookmarks={state.dictBookmarks}
                onToggleBookmark={(key) =>
                  setState((prev) => {
                    const exists = prev.dictBookmarks.includes(key);
                    return {
                      ...prev,
                      dictBookmarks: exists
                        ? prev.dictBookmarks.filter((k) => k !== key)
                        : [...prev.dictBookmarks, key],
                    };
                  })
                }
                onAddToVocab={handleAddToVocab}
              />
            )}
          </Suspense>
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onSave={(dailyGoal, sbUrl, sbKey, aiUrl) => {
          setState((prev) => ({
            ...prev,
            dailyGoal,
            cloud: { ...prev.cloud, sbUrl, sbKey, aiUrl },
          }));
          toast('Đã lưu cài đặt');
        }}
        onImport={(data) => {
          setState((prev) => ({ ...prev, ...data }));
          toast('Đã nhập dữ liệu JSON');
        }}
        onReset={() => {
          setState(createDefaultState());
          toast('Đã đặt lại dữ liệu cục bộ');
        }}
        onToast={toast}
      />

      <CloudModal
        open={cloudOpen}
        onClose={() => setCloudOpen(false)}
        sbClient={sbClient}
        user={user}
        lastSync={state.cloud.lastSync}
        onPush={handlePush}
        onPull={handlePull}
        onSignOut={async () => {
          if (sbClient) await sbClient.auth.signOut();
          setUser(null);
          toast('Đã đăng xuất');
        }}
        onGoSettings={() => {
          setCloudOpen(false);
          setSettingsOpen(true);
        }}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}
