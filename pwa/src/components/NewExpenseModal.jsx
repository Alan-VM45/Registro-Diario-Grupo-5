import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import CategoryBadge from './CategoryBadge.jsx'
import { useExpenses } from '../context/ExpensesContext.jsx'
import { categories, formatCurrency } from '../data/categories.js'
import '../styles/modal.css'

export default function NewExpenseModal({ open, onClose }) {
  const dialogRef = useRef(null)
  const closeTimerRef = useRef(null)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Comida')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const { addExpense } = useExpenses()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      setName('')
      setAmount('')
      setNotes('')
      setSelectedCategory('Comida')
      setError('')
      setStatus('')
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    const handleClose = () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      onClose()
    }

    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  useEffect(() => () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
  }, [])

  function handleInvalid(event) {
    event.preventDefault()
    setError(event.target.id === 'expense-name'
      ? 'Ingresá el nombre del gasto.'
      : 'Ingresá un monto válido mayor que cero.')
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    const numericAmount = Number(amount.trim().replace(',', '.'))

    if (!trimmedName) {
      setError('Ingresá el nombre del gasto.')
      return
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Ingresá un monto válido mayor que cero.')
      return
    }

    const expense = {
      title: trimmedName,
      amount: numericAmount,
      category: selectedCategory,
      notes: notes.trim(),
    }

    addExpense(expense)
    setStatus(`Gasto guardado: ${trimmedName} por ${formatCurrency(numericAmount)}`)
    setError('')
    setName('')
    setAmount('')
    setNotes('')
    setSelectedCategory('Comida')
    closeTimerRef.current = window.setTimeout(() => {
      dialogRef.current?.close()
    }, 1500)
  }

  function handleDialogClick(event) {
    if (event.target === event.currentTarget) dialogRef.current?.close()
  }

  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  function handleDialogKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    }
  }

  return createPortal(
    <dialog
      className="expense-modal"
      ref={dialogRef}
      aria-labelledby="expense-modal-title"
      onClick={handleDialogClick}
      onCancel={handleCancel}
      onKeyDown={handleDialogKeyDown}
    >
      <form className="expense-form" onSubmit={handleSubmit} onInvalid={handleInvalid}>
        <p className="expense-form__eyebrow">NUEVO MOVIMIENTO</p>
        <h2 id="expense-modal-title">Anotá un gasto.</h2>
        <p className="expense-form__subtitle">
          Un registro simple para tener tus cuentas claras.
        </p>

        {status && <p className="expense-form__status" role="status">{status}</p>}

        <section className="expense-form__amount">
          <label htmlFor="expense-amount">Monto</label>
          <div className="expense-form__amount-input">
            <span aria-hidden="true">$</span>
            <input
              id="expense-amount"
              type="text"
              inputMode="decimal"
              pattern="[0-9]+([.,][0-9]{1,2})?"
              placeholder="0"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                setError('')
              }}
              required
            />
          </div>
          <small>Pesos argentinos · ARS</small>
        </section>

        <label className="expense-form__label" htmlFor="expense-name">
          Nombre del gasto
        </label>
        <input
          className="expense-form__text-input"
          id="expense-name"
          type="text"
          placeholder="Ej. Supermercado"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          required
          maxLength={48}
        />

        <label className="expense-form__label" htmlFor="expense-notes">
          Notas (opcional)
        </label>
        <textarea
          className="expense-form__text-input expense-form__notes-input"
          id="expense-notes"
          placeholder="Agregá un detalle (opcional)"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={120}
          rows={3}
        />

        <fieldset className="expense-form__categories">
          <legend>Categoría</legend>
          <div className="expense-form__category-list">
            {categories.map((category, index) => {
              const id = `expense-category-${index}`
              return (
                <div className="expense-form__category" key={category.name}>
                  <input
                    id={id}
                    type="radio"
                    name="expense-category"
                    value={category.name}
                    checked={selectedCategory === category.name}
                    onChange={() => setSelectedCategory(category.name)}
                  />
                  <label htmlFor={id}>
                    <CategoryBadge category={category.name} />
                  </label>
                </div>
              )
            })}
          </div>
        </fieldset>

        {error && <p className="expense-form__error" role="alert">{error}</p>}

        <div className="expense-form__actions">
          <button className="expense-form__save" type="submit">Guardar</button>
          <button className="expense-form__cancel" type="button" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </dialog>,
    document.body,
  )
}
