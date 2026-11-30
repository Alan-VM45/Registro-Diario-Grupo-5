import { Link, useNavigate, useParams } from 'react-router-dom'
import CategoryBadge from '../components/CategoryBadge.jsx'
import { formatCurrency, getExpenseById } from '../data/mockExpenses.js'
import '../styles/detail.css'

export default function ExpenseDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const expense = getExpenseById(id)

  function goBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1)
    } else {
      navigate('/expenses', { replace: true })
    }
  }

  if (!expense) {
    return (
      <main className="detail-screen detail-screen--not-found">
        <h1 className="detail-not-found__title">Gasto no encontrado</h1>
        <p className="detail-not-found__text">El gasto que buscás no existe o fue eliminado.</p>
        <Link className="detail-not-found__link" to="/expenses">Ver todos los gastos</Link>
      </main>
    )
  }

  return (
    <main className="detail-screen">
      <article className="detail-card">
        <CategoryBadge category={expense.category} iconOnly />
        <h1 className="detail-card__title">{expense.title}</h1>
        <p className="detail-card__amount">{formatCurrency(expense.amount)}</p>
        <dl className="detail-card__data">
          <div>
            <dt>Categoría</dt>
            <dd>{expense.category}</dd>
          </div>
          <div>
            <dt>Fecha</dt>
            <dd>{expense.date}</dd>
          </div>
          <div>
            <dt>Notas</dt>
            <dd>{expense.notes || 'Sin notas'}</dd>
          </div>
        </dl>
      </article>
      <button type="button" className="detail-back" onClick={goBack}>
        Volver
      </button>
    </main>
  )
}
