export interface Env {
  DB: D1Database;
  API_VERSION: string;
}

export interface AppSubmitPayload {
  id: string;
  videoUrl: string;
  platform: string;
  category?: string;
  operationType?: string;
  title?: string;
  description?: string;
  duration: number;
  qualityScore: number;
  qualityBreakdown: Record<string, number>;
  submittedAt: string;
  createdAt: string;
  annotationData: unknown;
}

export async function ensureSchema(db: D1Database) {
  // Keep schema aligned with the existing production table (snake_case).
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      video_url TEXT NOT NULL,
      platform TEXT NOT NULL,
      category TEXT,
      operation_type TEXT,
      title TEXT,
      description TEXT,
      duration INTEGER NOT NULL DEFAULT 0,
      quality_score INTEGER NOT NULL DEFAULT 0,
      quality_breakdown TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'submitted',
      submitted_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      annotation_data TEXT NOT NULL DEFAULT '{}'
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_videos_submitted_at ON videos(submitted_at)`).run();
}

export function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export function errorResponse(message: string, status = 400) {
  return jsonResponse({ error: message }, status);
}

export function parsePlatform(platform: string): string {
  const map: Record<string, string> = {
    youtube: 'youtube',
    bilibili: 'bilibili',
    tiktok: 'tiktok',
    youku: 'youku',
  };
  return map[platform.toLowerCase()] || 'other';
}
