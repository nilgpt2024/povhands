-- POVHands D1 schema (aligned with existing production table)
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
);

CREATE INDEX IF NOT EXISTS idx_videos_category ON videos(category);
CREATE INDEX IF NOT EXISTS idx_videos_submitted_at ON videos(submitted_at);
