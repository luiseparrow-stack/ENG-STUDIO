import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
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
  flushStateSave,
  loadState,
  recordStat,
  saveState,
  todayStr,
} from './lib/storage';
import {
  buildSupabaseClientAsync,
  getCurrentUser,
  pullProgressFromCloud,
  pushProgressToCloud,
} from './lib/cloud';
import type { AppState, DeckKey, Question, ThemeMode, ToastMessage, UserProfile, ViewId, VocabItem } from './types';

const loadQuizView = () => import('./views/QuizView');
const loadVocabView = () => import('./views/VocabView');
const loadWritingView = () => import('./views/WritingView');
const loadListeningView = () => import('./views/ListeningView');
const loadReferenceView = () => import('./views/ReferenceView');
const loadDictionaryView = () => import('./views/DictionaryView');
const loadProfileView = () => import('./views/ProfileView');

const VIEW_PREFETCHERS: Partial<Record<ViewId, () => Promise<unknown>>> = {
  quiz: loadQuizView,
  vocab: loadVocabView,
  writing: loadWritingView,
  listening: loadListeningView,
  reference: loadReferenceView,
  dictionary: loadDictionaryView,
  profile: loadProfileView,
};

const QuizView = lazy(() => loadQuizView().then((m) => ({ default: m.QuizView })));
const VocabView = lazy(() => loadVocabView().then((m) => ({ default: m.VocabView })));
const WritingView = lazy(() => loadWritingView().then((m) => ({ default: m.WritingView })));
const ListeningView = lazy(() => loadListeningView().then((m) => ({ default: m.ListeningView })));
const ReferenceView = lazy(() => loadReferenceView().then((m) => ({ default: m.ReferenceView })));
const DictionaryView = lazy(() => loadDictionaryView().then((m) => ({ default: m.DictionaryView })));
const ProfileView = lazy(() => loadProfileView().then((m) => ({ default: m.ProfileView })));

function ViewSkeleton() {
  return (
    <div className="view-skeleton" aria-live="polite" aria-label="Đang tải nội dung">
      <div className="skeleton-line skeleton-title" />
      <div className="skeleton-line skeleton-sub" />
      <div className="skeleton-card" />
    </div>
  );
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cloudOpen, setCloudOpen] = useState(false);
  const [quickQuizTrigger, setQuickQuizTrigger] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [sbClient, setSbClient] = useState<SupabaseClient | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const prefetchedRef = useRef<Set<ViewId>>(new Set());

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  // Debounced persistence + guaranteed flush on tab hide / close
  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHide = () => flushStateSave();
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
      document.removeEventListener('visibilitychange', onHide);
      flushStateSave();
    };
  }, []);

  // Enable smooth theme transitions only after first paint (no initial flash)
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      document.documentElement.classList.add('theme-ready');
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const isDark = state.theme === 'dark';
    if (isDark) document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#111714' : '#2D5A4C');
  }, [state.theme]);

  // Close mobile sidebar drawer on Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  const prefetchView = useCallback((view: ViewId) => {
    if (prefetchedRef.current.has(view)) return;
    const loader = VIEW_PREFETCHERS[view];
    if (!loader) return;
    prefetchedRef.current.add(view);
    loader().catch(() => {
      prefetchedRef.current.delete(view);
    });
  }, []);

  // Gently prefetch other views when the browser is idle so tab switches feel instant
  useEffect(() => {
    const views: ViewId[] = ['quiz', 'vocab', 'writing', 'listening', 'reference', 'profile'];
    const run = () => {
      views.forEach((v) => prefetchView(v));
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (n: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(run, { timeout: 2500 });
      return () => {
        w.cancelIdleCallback?.(id);
      };
    }
    const timer = globalThis.setTimeout(run, 1200);
    return () => globalThis.clearTimeout(timer);
  }, [prefetchView]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    if (!state.cloud.sbUrl || !state.cloud.sbKey) {
      setSbClient(null);
      setUser(null);
      return;
    }

    buildSupabaseClientAsync(state.cloud).then((client) => {
      if (!active) return;
      setSbClient(client);
      if (!client) {
        setUser(null);
        return;
      }
      getCurrentUser(client).then((u) => {
        if (active) setUser(u);
      });
      const { data: sub } = client.auth.onAuthStateChange((_ev, session) => {
        if (active) setUser(session?.user || null);
      });
      unsubscribe = () => sub.subscription.unsubscribe();
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [state.cloud.sbUrl, state.cloud.sbKey]);

  const xpToday = state.xpByDay[todayStr()] || 0;

  const navigate = useCallback((v: ViewId) => {
    setActiveView(v);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setState((prev) => {
        if (prev.theme === next) return prev;
        const updated = { ...prev, theme: next };
        saveState(updated, true);
        return updated;
      });
      toast(next === 'dark' ? 'Đã bật giao diện tối' : 'Đã bật giao diện sáng');
    },
    [toast]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => {
      const next: ThemeMode = prev.theme === 'dark' ? 'light' : 'dark';
      const updated = { ...prev, theme: next };
      saveState(updated, true);
      toast(next === 'dark' ? 'Đã bật giao diện tối' : 'Đã bật giao diện sáng');
      return updated;
    });
  }, [toast]);

  const handleQuickQuiz = useCallback(() => {
    prefetchView('quiz');
    setActiveView('quiz');
    setSidebarOpen(false);
    setQuickQuizTrigger((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [prefetchView]);

  const handleSaveProfile = useCallback(
    (profile: UserProfile) => {
      setState((prev) => {
        const updated = { ...prev, profile };
        saveState(updated, true);
        return updated;
      });
      toast('Đã cập nhật hồ sơ tài khoản!');
    },
    [toast]
  );

  const handleClearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, history: [] }));
    toast('Đã xoá lịch sử luyện tập');
  }, [toast]);

  const handleFinishQuiz = useCallback(
    (items: Question[], answers: Record<number, number>, mode: 'practice' | 'exam') => {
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
    },
    [toast]
  );

  const handleRateVocab = useCallback((id: string, days: number) => {
    setState((prev) => {
      const vocab = prev.vocab.map((v) =>
        v.id === id
          ? { ...v, interval: days, due: Date.now() + days * 86400000, reps: (v.reps || 0) + 1 }
          : v
      );
      return addXpToState({ ...prev, vocab }, 2);
    });
  }, []);

  const handleAddToVocab = useCallback(
    (word: string, vi: string, ex: string, deck: DeckKey) => {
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
    },
    [toast]
  );

  const handlePush = useCallback(async () => {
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
  }, [sbClient, user, state, toast]);

  const handlePull = useCallback(async () => {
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
  }, [sbClient, user, toast]);

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={navigate}
        onPrefetch={prefetchView}
        open={sidebarOpen}
        xpToday={xpToday}
        dailyGoal={state.dailyGoal}
        streak={state.streak}
        vocabCount={state.vocab.length}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => {
          setSidebarOpen(false);
          setSettingsOpen(true);
        }}
        onOpenCloud={() => {
          setSidebarOpen(false);
          setCloudOpen(true);
        }}
        cloudEmail={user?.email || null}
        cloudConfigured={Boolean(sbClient)}
      />

      {sidebarOpen && <div className="drawer-backdrop open" onClick={() => setSidebarOpen(false)} />}

      <div className="main-wrap">
        <Topbar
          activeView={activeView}
          xpToday={xpToday}
          theme={state.theme}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenMenu={() => setSidebarOpen(true)}
        />

        <main className="container">
          <div key={activeView} className="view-stage">
          <Suspense fallback={<ViewSkeleton />}>
            {activeView === 'dashboard' && (
              <DashboardView
                state={state}
                onNavigate={navigate}
                onQuickQuiz={handleQuickQuiz}
                onClearHistory={handleClearHistory}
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

            {activeView === 'profile' && (
              <ProfileView
                state={state}
                cloudEmail={user?.email || null}
                cloudConfigured={Boolean(sbClient)}
                onSaveProfile={handleSaveProfile}
                onOpenCloud={() => setCloudOpen(true)}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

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
          </div>
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        state={state}
        onClose={() => setSettingsOpen(false)}
        onSetTheme={setTheme}
        onSave={(dailyGoal, sbUrl, sbKey, aiUrl) => {
          setState((prev) => {
            const updated = {
              ...prev,
              dailyGoal,
              cloud: { ...prev.cloud, sbUrl, sbKey, aiUrl },
            };
            saveState(updated, true);
            return updated;
          });
          toast('Đã lưu cài đặt');
        }}
        onImport={(data) => {
          setState((prev) => {
            const updated = { ...prev, ...data };
            saveState(updated, true);
            return updated;
          });
          toast('Đã nhập dữ liệu JSON');
        }}
        onReset={() => {
          const fresh = createDefaultState();
          saveState(fresh, true);
          setState(fresh);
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
