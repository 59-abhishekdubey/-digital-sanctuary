const VARIANTS = {
  primary:
    'bg-sanctuary-accent text-sanctuary-accent-text border border-transparent shadow-soft dark:shadow-soft-dark hover:brightness-105',
  secondary:
    'surface-tactile text-sanctuary-text hover:bg-sanctuary-elevated',
  ghost:
    'bg-transparent text-sanctuary-muted hover:text-sanctuary-text hover:bg-sanctuary-elevated/70 border border-transparent',
  crisis:
    'bg-sanctuary-crisis/15 text-sanctuary-crisis border border-sanctuary-crisis/40 hover:bg-sanctuary-crisis/25',
  danger:
    'bg-sanctuary-crisis text-sanctuary-crisis-text border border-transparent hover:brightness-105 font-semibold',
};

const SIZES = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-sm rounded-xl',
  md: 'min-h-[44px] px-4 py-2.5 text-sm font-medium rounded-xl',
  lg: 'min-h-[50px] px-6 py-3 text-base font-medium rounded-2xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
