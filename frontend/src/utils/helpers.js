export const formatPKR = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

export const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const CATEGORY_ICONS = {
  Books: 'bi-book',
  'Lab Gear': 'bi-droplet-half',
  Stationery: 'bi-pencil',
  Electronics: 'bi-cpu',
  Other: 'bi-box-seam',
};

export const CONDITION_CLASS = {
  New: 'cond-new',
  'Like New': 'cond-likenew',
  Good: 'cond-good',
  Usable: 'cond-usable',
};

// Builds a wa.me link. Pakistani numbers starting with 0 are converted to +92.
export const whatsappLink = (contact, text = '') => {
  let digits = String(contact || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `92${digits.slice(1)}`;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

export const CONTACT_REGEX = /^[+\d][\d\s-]{6,19}$/;
