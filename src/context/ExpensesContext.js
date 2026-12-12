import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { categories } from '../data/categories';
import { db } from '../services/firebase';

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
  const [expenses, setExpenses] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const expensesQuery = query(
      collection(db, 'expenses'),
      orderBy('createdAt', 'desc'),
    );

    // En React Native, la caché offline de Firestore es en memoria; no hay IndexedDB.
    const unsubscribe = onSnapshot(
      expensesQuery,
      { includeMetadataChanges: true },
      (snapshot) => {
        setExpenses(snapshot.docs.map((expenseDocument) => {
          const data = expenseDocument.data({ serverTimestamps: 'estimate' });
          const timestamp = data.createdAt;
          return {
            ...data,
            id: expenseDocument.id,
            createdAt: timestamp?.toDate ? timestamp.toDate().toISOString() : '',
            receiptUrl: data.receiptUrl ?? null,
            pending: expenseDocument.metadata.hasPendingWrites,
          };
        }));
        setError(null);
        setIsLoaded(true);
      },
      (snapshotError) => {
        console.warn('No se pudieron sincronizar los gastos con Firestore.', snapshotError);
        setError(snapshotError);
        setIsLoaded(true);
      },
    );

    return unsubscribe;
  }, []);

  function addExpense({ title, amount, category, notes = '', receiptUrl = null }) {
    const trimmedTitle = typeof title === 'string' ? title.trim() : '';
    const numericAmount = Number(amount);

    if (!trimmedTitle) throw new Error('El nombre del gasto es obligatorio.');
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('El monto debe ser un número mayor que cero.');
    }
    if (!categories.some((item) => item.name === category)) {
      throw new Error('La categoría del gasto no es válida.');
    }

    addDoc(collection(db, 'expenses'), {
      title: trimmedTitle,
      amount: numericAmount,
      category,
      notes: typeof notes === 'string' ? notes.trim() : '',
      receiptUrl: receiptUrl || null,
      createdAt: serverTimestamp(),
    }).catch((writeError) => console.warn('No se pudo guardar el gasto en Firestore.', writeError));
  }

  function removeExpense(id) {
    deleteDoc(doc(db, 'expenses', id))
      .catch((deleteError) => console.warn('No se pudo eliminar el gasto de Firestore.', deleteError));
  }

  function updateExpenseReceipt(id, receiptUrl) {
    updateDoc(doc(db, 'expenses', id), { receiptUrl })
      .catch((updateError) => console.warn('No se pudo actualizar el comprobante en Firestore.', updateError));
  }

  const value = useMemo(
    () => ({ expenses, isLoaded, error, addExpense, removeExpense, updateExpenseReceipt }),
    [expenses, isLoaded, error],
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
