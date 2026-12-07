import { Link, useOutletContext } from 'react-router-dom'
import CategoryBadge from '../components/CategoryBadge.jsx'
import ExpenseCard from '../components/ExpenseCard.jsx'
import { useExpenses } from '../context/ExpensesContext.jsx'
import { categories, formatCurrency } from '../data/categories.js'
import '../styles/home.css'

const currentMonth = new Intl.DateTimeFormat('es-AR', {
  month: 'long',
  year: 'numeric',
}).format(new Date()).toUpperCase()

const currentMonthAbbreviation = new Intl.DateTimeFormat('es-AR', {
  month: 'short',
}).format(new Date()).toUpperCase()

export default function HomeScreen() {
  const { openNewExpense } = useOutletContext()
  const { expenses, error } = useExpenses()
  const syncError = error?.message ?? (error ? String(error) : '')
  const totalSpent = expenses.reduce((total, expense) => total + expense.amount, 0)
  const categoryTotals = categories
    .map((category) => ({
      ...category,
      total: expenses
        .filter((expense) => expense.category === category.name)
        .reduce((sum, expense) => sum + expense.amount, 0),
    }))
    .filter((category) => category.total > 0)
    .sort((first, second) => second.total - first.total)

  return (
    <main className="home-screen">
      <header className="home-header">
        <div className="home-brand">
          <span className="home-brand__mark" aria-hidden="true">E</span>
          <h1>ExpenseTracker</h1>
        </div>
        <span className="home-header__month">{currentMonth}</span>
      </header>

      <p className="home-eyebrow">TU RESUMEN PERSONAL</p>
      {syncError && (
        <p className="home-sync-error" role="alert">
          No se pudo conectar con la nube: {syncError}
        </p>
      )}
      <section className="home-welcome" aria-labelledby="welcome-title">
        <img
          src="/icons/pwa-192x192.png"
          alt="Icono de ExpenseTracker"
          className="home-welcome__image"
        />
        <div>
          <h2 id="welcome-title">¡Bienvenido/a a ExpenseTracker!</h2>
          <p>Registrá tus gastos personales y consultá en qué se va tu dinero.</p>
        </div>
      </section>

      <h2 className="home-headline">
        Tus gastos,<br />
        <span>bajo control.</span>
      </h2>

      <section className="home-summary" aria-label="Resumen de gastos">
        <div className="home-summary__top">
          <h2>GASTOS REGISTRADOS</h2>
          <span>{currentMonthAbbreviation}</span>
        </div>
        <p className="home-summary__total">{formatCurrency(totalSpent)}</p>
        <p className="home-summary__count">
          {expenses.length === 1
            ? '1 gasto cargado'
            : `${expenses.length} gastos cargados`}
        </p>
      </section>

      <section className="home-categories" aria-labelledby="categories-title">
        <div className="home-section-heading">
          <h2 id="categories-title">Por categoría</h2>
          <span>Este mes</span>
        </div>
        {categoryTotals.length > 0 ? (
          <ul className="home-category-list">
            {categoryTotals.map((category) => {
              const percentage = totalSpent === 0 ? 0 : (category.total / totalSpent) * 100
              return (
                <li className="home-category-row" key={category.name}>
                  <CategoryBadge category={category.name} iconOnly />
                  <span className="home-category-row__name">{category.name}</span>
                  <div
                    className="home-category-row__track"
                    role="progressbar"
                    aria-label={`${category.name}: ${Math.round(percentage)}% del total`}
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={Math.round(percentage)}
                  >
                    <span
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: category.color,
                      }}
                    />
                  </div>
                  <strong>{formatCurrency(category.total)}</strong>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="home-empty">Todavía no registraste gastos</p>
        )}
      </section>

      <section className="home-recent" aria-labelledby="recent-title">
        <div className="home-section-heading">
          <h2 id="recent-title">Movimientos recientes</h2>
          <Link to="/expenses">Ver todos</Link>
        </div>
        {expenses.length > 0 ? (
          <ul className="home-expense-list">
            {expenses.slice(0, 3).map((expense) => (
              <li key={expense.id}>
                <ExpenseCard expense={expense} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="home-empty">Todavía no registraste gastos</p>
        )}
      </section>

      <div className="home-actions">
        <button type="button" onClick={openNewExpense}>
          <span aria-hidden="true">+</span>
          Registrar Nuevo Gasto
        </button>
        <Link to="/expenses">Ver Listado Completo</Link>
      </div>
    </main>
  )
}
