import type { Env, AppSubmitPayload } from './_utils';
import { errorResponse, jsonResponse, ensureSchema } from './_utils';

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  await ensureSchema(env.DB);

  if (request.method === 'OPTIONS') {
    return jsonResponse(null, 204);
  }

  if (request.method === 'GET') {
    const url = new URL(request.url);
    const category = url.searchParams.get('category') || undefined;
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '50', 10), 100);
    const offset = parseInt(url.searchParams.get('offset') || '0', 10);

    let sql = 'SELECT id, video_url AS videoUrl, platform, category, operation_type AS operationType, title, description, duration, quality_score AS qualityScore, quality_breakdown AS qualityBreakdown, status, submitted_at AS submittedAt, created_at AS createdAt, annotation_data AS annotationData FROM videos';
    const params: (string | number)[] = [];
    if (category) {
      sql += ' WHERE category = ?';
      params.push(category);
    }
    sql += ' ORDER BY submitted_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const { results } = await env.DB.prepare(sql).bind(...params).all();
    return jsonResponse({ videos: results || [] });
  }

  if (request.method === 'POST') {
    try {
      const payload = (await request.json()) as AppSubmitPayload;

      if (!payload.id || !payload.videoUrl || !payload.platform) {
        return errorResponse('Missing required fields: id, videoUrl, platform', 422);
      }

      const {
        id,
        videoUrl,
        platform,
        category,
        operationType,
        title,
        description,
        duration,
        qualityScore,
        qualityBreakdown,
        submittedAt,
        createdAt,
        annotationData,
      } = payload;

      await env.DB.prepare(
        `INSERT INTO videos
         (id, video_url, platform, category, operation_type, title, description, duration,
          quality_score, quality_breakdown, status, submitted_at, created_at, annotation_data)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           video_url=excluded.video_url,
           platform=excluded.platform,
           category=excluded.category,
           operation_type=excluded.operation_type,
           title=excluded.title,
           description=excluded.description,
           duration=excluded.duration,
           quality_score=excluded.quality_score,
           quality_breakdown=excluded.quality_breakdown,
           annotation_data=excluded.annotation_data,
           submitted_at=excluded.submitted_at`
      ).bind(
        id,
        videoUrl,
        platform,
        category ?? null,
        operationType ?? null,
        title ?? null,
        description ?? null,
        duration ?? 0,
        qualityScore ?? null,
        qualityBreakdown ? JSON.stringify(qualityBreakdown) : null,
        submittedAt,
        createdAt,
        annotationData ? JSON.stringify(annotationData) : '{}'
      ).run();

      return jsonResponse({ success: true, id }, 201);
    } catch (err) {
      return errorResponse(`Failed to save video: ${(err as Error).message}`, 500);
    }
  }

  return errorResponse('Method not allowed', 405);
};
