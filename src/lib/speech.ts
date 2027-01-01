export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const all = window.speechSynthesis.getVoices();
  return all.filter((v) => /^en(-|_|$)/i.test(v.lang));
}

export function speakText(
  text: string,
  rate = 0.95,
  voiceURI?: string,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-US';
  utter.rate = rate;
  if (voiceURI) {
    const match = getEnglishVoices().find((v) => v.voiceURI === voiceURI);
    if (match) utter.voice = match;
  }
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard) return Promise.resolve(false);
  return navigator.clipboard.writeText(text).then(
    () => true,
    () => false
  );
}

export function normWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function wordMatchRatio(target: string, spoken: string): number {
  const tw = normWords(target);
  const sw = new Set(normWords(spoken));
  if (!tw.length) return 0;
  const hit = tw.filter((w) => sw.has(w)).length;
  return Math.round((hit / tw.length) * 100);
}
