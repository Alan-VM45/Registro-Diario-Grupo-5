export const categories = [
  { name: 'Comida', icon: 'fast-food-outline', color: '#C76B45', background: '#F8EAE2' },
  { name: 'Transporte', icon: 'car-outline', color: '#397A68', background: '#E4F0EB' },
  { name: 'Hogar', icon: 'home-outline', color: '#7357C8', background: '#EEE9FA' },
  { name: 'Ocio', icon: 'film-outline', color: '#C15E62', background: '#F8E7E6' },
  { name: 'Salud', icon: 'medkit-outline', color: '#34768A', background: '#E3F0F3' },
  { name: 'Otros', icon: 'ellipsis-horizontal-outline', color: '#66736E', background: '#E9EDE9' },
];

export function formatCurrency(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(iso) {
  if (!iso) return 'Sin fecha';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}
