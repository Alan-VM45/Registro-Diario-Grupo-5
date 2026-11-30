import { useState } from 'react'
import ExpenseCard from '../components/ExpenseCard.jsx'
import { categories, formatCurrency, mockExpenses } from '../data/mockExpenses.js'
import '../styles/expenses.css'

const ALL_FILTER = 'Todos'
const filters = [ALL_FILTER, ...categories.map((category) => category.name)]

export default function ExpensesScreen() {
  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER)

  const filteredExpenses = selectedCategory === ALL_FILTER
    ? mockExpenses
    : mockExpenses.filter((expense) => expense.category === selectedCategory)
  const total = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0)
  const countLabel = filteredExpenses.length === 1
    ? '1 movimiento'
    : `${filteredExpenses.length} movimientos`

  return (
    <main className="expenses-screen">
      <p className="expenses-eyebrow">TU ACTIVIDAD</p>
      <h1 className="expenses-heading">Movimientos</h1>
      <p className="expenses-subtitle">Tus gastos, ordenados en un solo lugar.</p>

      <section className="expenses-summary" aria-label="Total de los movimientos filtrados" aria-live="polite">
        <p className="expenses-summary__label">
          {selectedCategory === ALL_FILTER ? 'TOTAL REGISTRADO' : selectedCategory.toUpperCase()}
        </p>
        <p className="expenses-summary__amount">{formatCurrency(total)}</p>
        <p className="expenses-summary__count">{countLabel}</p>
      </section>

      <div className="expenses-filters" role="group" aria-label="Filtrar por categoría">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className="expenses-filter"
            aria-pressed={selectedCategory === filter}
            onClick={() => setSelectedCategory(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <section className="expenses-list-section" aria-labelledby="expenses-month-title">
        <h2 id="expenses-month-title" className="expenses-list-heading">Este mes</h2>
        {filteredExpenses.length > 0 ? (
          <ul className="expenses-list">
            {filteredExpenses.map((expense) => (
              <li key={expense.id}>
                <ExpenseCard expense={expense} showDate />
              </li>
            ))}
          </ul>
        ) : (
          <p className="expenses-empty">No hay movimientos en esta categoría.</p>
        )}
        <footer className="expenses-total">
          <span>TOTAL DE GASTOS</span>
          <strong>{formatCurrency(total)}</strong>
        </footer>
      </section>
    </main>
  )
}
