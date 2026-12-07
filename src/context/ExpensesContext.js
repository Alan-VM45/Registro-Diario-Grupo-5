import { createContext, useContext, useMemo, useState } from 'react';
import { categories } from '../data/categories';

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [isLoaded] = useState(true);

  function addExpense({ title, amount, category, notes = '' }) {
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    const numericAmount = Number(amount);

    if (!trimmedTitle) throw new Error('El nombre del gasto es obligatorio.');
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('El monto debe ser un número mayor que cero.');
    }
    if (!categories.some((item) => item.name === category)) {
      throw new Error('La categoría del gasto no es válida.');
    }

    const expense = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title: trimmedTitle,
      amount: numericAmount,
      category,
      notes: typeof notes === 'string' ? notes.trim() : '',
      createdAt: new Date().toISOString(),
    };

    setExpenses((currentExpenses) => [expense, ...currentExpenses]);
    return expense;
  }

  function removeExpense(id) {
    setExpenses((currentExpenses) => currentExpenses.filter((expense) => expense.id !== id));
  }

  const value = useMemo(
    () => ({ expenses, isLoaded, addExpense, removeExpense }),
    [expenses, isLoaded],
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const context = useContext(ExpensesContext);
  if (!context) {
    throw new Error('useExpenses debe utilizarse dentro de un ExpensesProvider.');
  }
  return context;
}
