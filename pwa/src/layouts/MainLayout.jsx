import { useCallback, useState } from 'react'
import { IoHomeOutline, IoListOutline, IoSettingsOutline, IoAddOutline } from 'react-icons/io5'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import InstallBanner from '../components/InstallBanner.jsx'
import NewExpenseModal from '../components/NewExpenseModal.jsx'
import OfflineBanner from '../components/OfflineBanner.jsx'
import '../styles/MainLayout.css'

function getSectionTitle(pathname) {
  if (pathname === '/') return 'Inicio'
  if (pathname === '/expenses') return 'Gastos'
  if (pathname.startsWith('/expenses/')) return 'Detalle del gasto'
  if (pathname === '/settings') return 'Ajustes'
  return 'ExpenseTracker'
}

export default function MainLayout() {
  const { pathname } = useLocation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const openNewExpense = useCallback(() => setIsModalOpen(true), [])

  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>{getSectionTitle(pathname)}</h1>
        {pathname === '/expenses' && (
          <button
            className="app-header__add"
            type="button"
            aria-label="Registrar un gasto"
            onClick={openNewExpense}
          >
            <IoAddOutline aria-hidden="true" />
          </button>
        )}
      </header>
      <OfflineBanner />
      <div className="app-main">
        <Outlet context={{ openNewExpense }} />
      </div>
      <InstallBanner />
      <nav className="bottom-nav" aria-label="Navegación principal">
        <NavLink to="/" end>
          <IoHomeOutline aria-hidden="true" />
          <span>Inicio</span>
        </NavLink>
        <NavLink to="/expenses">
          <IoListOutline aria-hidden="true" />
          <span>Gastos</span>
        </NavLink>
        <NavLink to="/settings">
          <IoSettingsOutline aria-hidden="true" />
          <span>Ajustes</span>
        </NavLink>
      </nav>
      <NewExpenseModal open={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
