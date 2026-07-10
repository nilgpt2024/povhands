interface QualityBadgeProps {
  score: number; // 0-100
  compact?: boolean;
}

function getGrade(score: number): { label: string; color: string } {
  if (score >= 90) return { label: '优秀', color: 'text-pov-green bg-pov-green/15' };
  if (score >= 80) return { label: '良好', color: 'text-pov-accent bg-pov-accent/15' };
  if (score >= 70) return { label: '合格', color: 'text-pov-amber bg-pov-amber/15' };
  return { label: '待改进', color: 'text-pov-red bg-pov-red/15' };
}

export default function QualityBadge({ score, compact = false }: QualityBadgeProps) {
  const grade = getGrade(score);

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${grade.color}`}>
        ⭐ {score}
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${grade.color}`}>
      <span>⭐</span>
      <span>{score}</span>
      <span className="opacity-60">{grade.label}</span>
    </div>
  );
}
