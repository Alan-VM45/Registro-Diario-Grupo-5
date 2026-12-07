import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { categories } from '../data/categories';
import { EXPENSES_KEY } from './storageKeys';

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadExpenses() {
      try {
        const storedExpenses = await AsyncStorage.getItem(EXPENSES_KEY);
        if (storedExpenses === null) {
          setExpenses([]);
          return;
        }

        const parsedExpenses = JSON.parse(storedExpenses);
        setExpenses(Array.isArray(parsedExpenses) ? parsedExpenses : []);
      } catch (error) {
        console.warn('No se pudieron cargar los gastos guardados.', error);
        setExpenses([]);
      } finally {
        setIsLoaded(true);
      }
    }

    loadExpenses();
  }, []);

  useEffect(() => {
    // Sin isLoaded, el primer render guardaría [] antes de terminar la lectura y borraría los gastos.
    if (!isLoaded) return;

    async function saveExpenses() {
      try {
        await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
      } catch (error) {
        console.warn('No se pudieron guardar los gastos.', error);
      }
    }

    saveExpenses();
  }, [expenses, isLoaded]);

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
