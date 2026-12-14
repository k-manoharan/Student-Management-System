export default function Card({
  children,
  variant = 'default',
  className = '',
  ...props
}) {
  const variantClass =
    variant === 'dark' ? 'card-dark' : variant === 'secondary' ? 'card-secondary' : '';
  return (
    <div className={`card ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
