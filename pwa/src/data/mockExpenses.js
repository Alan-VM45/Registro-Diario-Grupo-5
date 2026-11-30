export const categories = [
  { name: 'Comida', icon: 'IoFastFoodOutline', color: '#C76B45', background: '#F8EAE2' },
  { name: 'Transporte', icon: 'IoCarOutline', color: '#397A68', background: '#E4F0EB' },
  { name: 'Hogar', icon: 'IoHomeOutline', color: '#7357C8', background: '#EEE9FA' },
  { name: 'Ocio', icon: 'IoFilmOutline', color: '#C15E62', background: '#F8E7E6' },
  { name: 'Salud', icon: 'IoMedkitOutline', color: '#34768A', background: '#E3F0F3' },
  { name: 'Otros', icon: 'IoEllipsisHorizontalOutline', color: '#66736E', background: '#E9EDE9' },
]

export const mockExpenses = [
  { id: '1', title: 'Supermercado', amount: 25000, category: 'Comida', date: 'Hoy', notes: 'Compra semanal' },
  { id: '2', title: 'Combustible', amount: 18000, category: 'Transporte', date: 'Hoy', notes: 'Carga de nafta' },
  { id: '3', title: 'Internet', amount: 32000, category: 'Hogar', date: 'Hoy', notes: 'Abono mensual' },
]

export function formatCurrency(value) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(value)
}

export function getExpenseById(id) {
  return mockExpenses.find((expense) => expense.id === id)
}
