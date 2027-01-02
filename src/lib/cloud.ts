import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { AppState, CloudConfig } from '../types';

export async function buildSupabaseClientAsync(cfg: CloudConfig): Promise<SupabaseClient | null> {
  if (!cfg.sbUrl || !cfg.sbKey) return null;
  try {
    const { createClient } = await import('@supabase/supabase-js');
    return createClient(cfg.sbUrl, cfg.sbKey);
  } catch {
    return null;
  }
}

export async function getCurrentUser(client: SupabaseClient | null): Promise<User | null> {
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data?.user || null;
}

export async function pushProgressToCloud(
  client: SupabaseClient,
  user: User,
  state: AppState
): Promise<void> {
  const { error } = await client.from('user_progress').upsert({
    user_id: user.id,
    state_json: state,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function pullProgressFromCloud(
  client: SupabaseClient,
  user: User
): Promise<Partial<AppState> | null> {
  const { data, error } = await client
    .from('user_progress')
    .select('state_json')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  return (data?.state_json as Partial<AppState>) || null;
}

export interface AiGradeResult {
  score?: number;
  band?: string;
  summary?: string;
  strengths?: string[];
  improvements?: string[];
  corrected?: string;
  raw?: string;
}

export async function requestAiGrade(
  aiUrl: string,
  payload: { promptTitle: string; instruction: string; text: string; targetWords: number }
): Promise<AiGradeResult> {
  const res = await fetch(aiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as AiGradeResult;
}
