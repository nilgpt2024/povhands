import { errorResponse, jsonResponse, ensureSchema } from '../_utils';
import type { Env } from '../_utils';

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const id = params.id as string;

  await ensureSchema(env.DB);

  if (request.method === 'OPTIONS') {
    return jsonResponse(null, 204);
  }

  if (request.method !== 'GET') {
    return errorResponse('Method not allowed', 405);
  }

  try {
    const row = await env.DB.prepare(`SELECT id, video_url AS videoUrl, platform, category, operation_type AS operationType, title, description, duration, quality_score AS qualityScore, quality_breakdown AS qualityBreakdown, status, submitted_at AS submittedAt, created_at AS createdAt, annotation_data AS annotationData FROM videos WHERE id = ?`).bind(id).first();
    if (!row) {
      return errorResponse('Video not found', 404);
    }
    return jsonResponse({ video: row });
  } catch (err) {
    return errorResponse(`Failed to get video: ${(err as Error).message}`, 500);
  }
};
