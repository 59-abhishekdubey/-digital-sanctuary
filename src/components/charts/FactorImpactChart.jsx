/**
 * Horizontal diverging bar chart showing average pleasantness shift per logged factor.
 */
export function FactorImpactChart({ impacts = [] }) {
  if (!impacts.length) return null;

  return (
    <div className="space-y-3" role="list" aria-label="Logged factors compared to average pleasantness">
      {impacts.map((item) => {
        const clamped = Math.max(-1, Math.min(1, item.deltaValence));
        const pct = Math.min(50, Math.abs(clamped) * 65);
        const positive = clamped >= 0;

        return (
          <div key={item.tag} role="listitem" className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="font-medium text-sanctuary-text">
                {item.label}{' '}
                <span className="text-xs font-normal text-sanctuary-muted">
                  ({item.count}×)
                </span>
              </span>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  positive ? 'text-sanctuary-accent' : 'text-sanctuary-warm'
                }`}
              >
                {positive ? '+' : ''}
                {item.deltaValence.toFixed(2)} vs avg
              </span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-full bg-sanctuary-elevated">
              <div className="absolute bottom-0 left-1/2 top-0 w-px bg-sanctuary-border" />
              <div
                className={`absolute bottom-0 top-0 rounded-full transition-all ${
                  positive ? 'bg-sanctuary-accent' : 'bg-sanctuary-warm'
                }`}
                style={{
                  left: positive ? '50%' : `${50 - pct}%`,
                  width: `${Math.max(pct, 2)}%`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
