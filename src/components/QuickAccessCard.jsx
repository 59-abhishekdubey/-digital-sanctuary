import { iconMap } from './icons';

function QuickAccessCard({
  title,
  subtitle,
  icon,
  iconColor = 'text-sanctuary-accent',
  textColor = 'text-sanctuary-text',
  onClick,
  urgent = false,
}) {
  const IconComponent = iconMap[icon];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex min-h-[132px] w-full flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.98] sm:p-5 ${
        urgent
          ? 'border-sanctuary-crisis/35 bg-sanctuary-crisis/10 hover:bg-sanctuary-crisis/15'
          : 'border-sanctuary-border bg-sanctuary-surface hover:border-sanctuary-accent/50 hover:bg-sanctuary-elevated/70 shadow-soft dark:shadow-soft-dark'
      }`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${
          urgent ? 'bg-sanctuary-crisis/15' : 'bg-sanctuary-elevated'
        }`}
      >
        {IconComponent && <IconComponent className={`h-6 w-6 ${iconColor}`} />}
      </div>
      <div className="mt-3">
        <span className={`block text-sm font-semibold sm:text-base ${textColor}`}>
          {title}
        </span>
        {subtitle && (
          <span className="mt-0.5 block text-xs leading-snug text-sanctuary-muted">
            {subtitle}
          </span>
        )}
      </div>
    </button>
  );
}

export default QuickAccessCard;
