import { formatShortDate } from '../../utils/date';

/**
 * Accessible, zero-dependency inline SVG trend chart for mood pleasantness & energy.
 */
export function MoodTrendChart({ series = [] }) {
  if (!series.length) return null;

  const width = 640;
  const height = 220;
  const padX = 44;
  const padY = 26;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const xFor = (idx) =>
    series.length === 1 ? padX + plotW / 2 : padX + (idx / (series.length - 1)) * plotW;
  const yFor = (val) => padY + ((1 - val) / 2) * plotH;

  const buildPath = (key) =>
    series
      .map((point, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yFor(point[key]).toFixed(1)}`)
      .join(' ');

  const valencePath = buildPath('valence');
  const energyPath = buildPath('energy');
  const midY = yFor(0);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[300px]"
        role="img"
        aria-label="Mood pleasantness and energy trend chart over time"
      >
        <title>Daily pleasantness and energy trend</title>
        <desc>
          {`${series.length} day${series.length === 1 ? '' : 's'} plotted from ${formatShortDate(series[0].dateKey)} to ${formatShortDate(series[series.length - 1].dateKey)} on a scale from -1 (low) to +1 (high).`}
        </desc>
        {/* Grid lines */}
        {[1, 0, -1].map((tick) => (
          <g key={tick}>
            <line
              x1={padX}
              x2={width - padX}
              y1={yFor(tick)}
              y2={yFor(tick)}
              stroke="rgb(var(--border))"
              strokeDasharray={tick === 0 ? '4 4' : '2 4'}
              strokeWidth="1"
            />
            <text
              x={padX - 8}
              y={yFor(tick) + 4}
              textAnchor="end"
              fontSize="10"
              fill="rgb(var(--text-muted))"
            >
              {tick === 1 ? 'High' : tick === 0 ? 'Mid' : 'Low'}
            </text>
          </g>
        ))}

        {/* Baseline fill subtle */}
        <line
          x1={padX}
          x2={width - padX}
          y1={midY}
          y2={midY}
          stroke="rgb(var(--border))"
          strokeWidth="1"
        />

        {/* Energy line */}
        {series.length > 1 && (
          <path
            d={energyPath}
            fill="none"
            stroke="rgb(var(--warm))"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
        )}

        {/* Pleasantness line */}
        {series.length > 1 && (
          <path
            d={valencePath}
            fill="none"
            stroke="rgb(var(--accent))"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {series.map((point, idx) => (
          <g key={point.dateKey}>
            <circle
              cx={xFor(idx)}
              cy={yFor(point.energy)}
              r="3.2"
              fill="rgb(var(--warm))"
            />
            <circle
              cx={xFor(idx)}
              cy={yFor(point.valence)}
              r="4.5"
              fill="rgb(var(--accent))"
              stroke="rgb(var(--surface))"
              strokeWidth="1.5"
            />
            {(idx === 0 ||
              idx === series.length - 1 ||
              series.length <= 7 ||
              idx % Math.ceil(series.length / 5) === 0) && (
              <text
                x={xFor(idx)}
                y={height - 6}
                textAnchor="middle"
                fontSize="10"
                fill="rgb(var(--text-muted))"
              >
                {formatShortDate(point.dateKey)}
              </text>
            )}
          </g>
        ))}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-5 text-xs text-sanctuary-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sanctuary-accent" />
          Pleasantness
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sanctuary-warm" />
          Energy
        </span>
      </div>
    </div>
  );
}
