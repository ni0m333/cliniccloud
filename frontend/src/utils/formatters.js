export const formatDate = (value) => {
  if (!value) return '-';

  const rawValue = String(value);
  const dateOnlyMatch = rawValue.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Intl.DateTimeFormat('es-AR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(Number(year), Number(month) - 1, Number(day)));
  }

  return new Intl.DateTimeFormat('es-AR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(value));
};

export const formatTime = (value) => {
  if (!value) return '-';
  return String(value).slice(0, 5);
};

export const formatBytes = (value) => {
  if (!value) return '-';
  const mb = value / (1024 * 1024);
  return `${mb.toFixed(2)} MB`;
};