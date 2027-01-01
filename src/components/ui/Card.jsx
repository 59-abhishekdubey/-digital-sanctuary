export function Card({
  children,
  className = '',
  padding = 'p-5 sm:p-6',
  variant = 'tactile',
  ...props
}) {
  const styles =
    variant === 'well'
      ? 'surface-well rounded-[20px]'
      : variant === 'plain'
        ? 'rounded-[20px] bg-sanctuary-surface/70'
        : 'surface-tactile rounded-[24px]';

  return (
    <div
      className={`${styles} transition-colors duration-200 ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
