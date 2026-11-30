import { Link } from 'react-router-dom'
import CategoryBadge from './CategoryBadge.jsx'
import { formatCurrency } from '../data/mockExpenses.js'
import '../styles/ExpenseCard.css'

export default function ExpenseCard({ expense, showDate = false }) {
  return (
    <Link className="expense-card" to={`/expenses/${expense.id}`}>
      <article className="expense-card__content">
        <CategoryBadge category={expense.category} iconOnly />
        <div className="expense-card__details">
          <h3 className="expense-card__title">{expense.title}</h3>
          <p className="expense-card__meta">
            {expense.category}{showDate ? ` · ${expense.date}` : ''}
          </p>
        </div>
        <strong className="expense-card__amount">− {formatCurrency(expense.amount)}</strong>
      </article>
    </Link>
  )
}
