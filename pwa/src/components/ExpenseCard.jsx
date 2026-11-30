import { formatCurrency } from '../data/mockExpenses.js'
import '../styles/ExpenseCard.css'

export default function ExpenseCard({ expense }) {
  return (
    <article className="expense-card">
      <div>
        <h2>{expense.title}</h2>
        <p>{expense.category} · {expense.date}</p>
      </div>
      <strong>{formatCurrency(expense.amount)}</strong>
    </article>
  )
}
