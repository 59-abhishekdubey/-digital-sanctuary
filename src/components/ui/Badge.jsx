const TONES = {
  accent: 'bg-sanctuary-accent-soft text-sanctuary-accent border-sanctuary-accent/25',
  neutral: 'bg-sanctuary-elevated text-sanctuary-muted border-sanctuary-border',
  calm: 'bg-sanctuary-calm/15 text-sanctuary-calm border-sanctuary-calm/30',
  warm: 'bg-sanctuary-warm/15 text-sanctuary-warm border-sanctuary-warm/30',
  crisis: 'bg-sanctuary-crisis/15 text-sanctuary-crisis border-sanctuary-crisis/30',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
