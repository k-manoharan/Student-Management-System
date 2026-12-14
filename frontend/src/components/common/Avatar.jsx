export default function Avatar({ name = '', size = 'md', className = '' }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'ST';

  const sizeClass = size === 'lg' ? 'avatar-lg' : '';

  return (
    <div className={`avatar ${sizeClass} ${className}`.trim()} aria-hidden="true">
      {initials}
    </div>
  );
}
