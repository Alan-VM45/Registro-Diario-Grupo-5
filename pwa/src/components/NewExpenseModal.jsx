import '../styles/NewExpenseModal.css'

export default function NewExpenseModal({ open }) {
  return <dialog className="new-expense-modal" open={open} aria-label="Registrar un gasto" />
}
