import type { AnnotationData, HandLandmark } from '@/types';

export interface QualityBreakdown {
  handVisibility: number;
  stability: number;
  completeness: number;
  lighting: number;
  composition: number;
}

/** 根据各项细分指标计算综合质量分 */
export function calculateQualityScore(breakdown: QualityBreakdown): number {
  return Math.round(
    breakdown.handVisibility * 0.3 +
    breakdown.stability * 0.25 +
    breakdown.completeness * 0.2 +
    breakdown.lighting * 0.15 +
    breakdown.composition * 0.1
  );
}

/** 根据质量分返回 AI 训练就绪等级 */
export function getAIReadinessLevel(score: number): { level: number; label: string; color: string } {
  if (score >= 90) return { level: 4, label: '优秀', color: 'pov-green' };
  if (score >= 80) return { level: 3, label: '良好', color: 'pov-accent' };
  if (score >= 70) return { level: 2, label: '合格', color: 'pov-amber' };
  return { level: 1, label: '待改进', color: 'pov-red' };
}

/** 计算两帧之间的手部稳定性（0-100，越高越稳定） */
export function calculateFrameStability(
  prevHands: { landmarks: HandLandmark[] }[],
  currHands: { landmarks: HandLandmark[] }[]
): number {
  if (prevHands.length === 0 || currHands.length === 0) return 100;

  let totalMovement = 0;
  let comparisons = 0;
  const minLen = Math.min(prevHands.length, currHands.length);

  for (let h = 0; h < minLen; h++) {
    const prev = prevHands[h].landmarks;
    const curr = currHands[h].landmarks;
    const landmarkCount = Math.min(prev.length, curr.length);
    for (let i = 0; i < landmarkCount; i++) {
      const movement = Math.sqrt(
        Math.pow(curr[i].x - prev[i].x, 2) +
        Math.pow(curr[i].y - prev[i].y, 2)
      );
      totalMovement += movement;
      comparisons++;
    }
  }

  if (comparisons === 0) return 100;
  const avgMovement = totalMovement / comparisons;
  // 0 运动 = 100 分，0.05+ 运动趋近 0 分
  return Math.max(0, Math.min(100, Math.round(100 - avgMovement * 2000)));
}

/** 计算单帧构图质量（手部是否居中） */
export function calculateFrameComposition(hands: { landmarks: HandLandmark[] }[]): number {
  if (hands.length === 0) return 0;

  let totalScore = 0;
  let handCount = 0;

  for (const hand of hands) {
    if (hand.landmarks.length === 0) continue;
    const wrist = hand.landmarks[0];
    const middleMCP = hand.landmarks[9];
    if (!wrist || !middleMCP) continue;

    const centerX = (wrist.x + middleMCP.x) / 2;
    const centerY = (wrist.y + middleMCP.y) / 2;
    const distFromCenter = Math.sqrt(
      Math.pow(centerX - 0.5, 2) + Math.pow(centerY - 0.5, 2)
    );
    const score = Math.max(0, Math.min(100, 100 - distFromCenter * 150));
    totalScore += score;
    handCount++;
  }

  return handCount > 0 ? Math.round(totalScore / handCount) : 0;
}

/** 根据原生层传入的亮度值（0-1）计算光照质量分 */
export function calculateLightingScore(brightness: number): number {
  if (brightness >= 0.3 && brightness <= 0.7) {
    return Math.round(100 - Math.abs(brightness - 0.5) * 100);
  }
  if (brightness < 0.3) {
    return Math.round((brightness / 0.3) * 70);
  }
  return Math.round(Math.max(0, 100 - (brightness - 0.7) * 200));
}

/** 基于已采集的帧数据计算质量细分指标 */
export function calculateQualityBreakdown(frames: AnnotationData['frames']): QualityBreakdown {
  const count = frames.length;
  if (count === 0) {
    return {
      handVisibility: 0,
      stability: 0,
      completeness: 0,
      lighting: 0,
      composition: 0,
    };
  }

  const avgHandVisibility = Math.round(
    frames.reduce((sum, f) => sum + f.quality.handVisibility, 0) / count
  );
  const avgStability = Math.round(
    frames.reduce((sum, f) => sum + f.quality.stability, 0) / count
  );
  const avgLighting = Math.round(
    frames.reduce((sum, f) => sum + f.quality.lighting, 0) / count
  );
  const avgComposition = Math.round(
    frames.reduce((sum, f) => sum + f.quality.composition, 0) / count
  );

  const framesWithHands = frames.filter((f) => f.hands.length > 0).length;
  const completeness = Math.round((framesWithHands / count) * 100);

  return {
    handVisibility: avgHandVisibility,
    stability: avgStability,
    completeness,
    lighting: avgLighting,
    composition: avgComposition,
  };
}
