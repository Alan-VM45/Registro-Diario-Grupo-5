import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ExpensesProvider } from './context/ExpensesContext.jsx'
import { SettingsProvider } from './context/SettingsContext.jsx'
import './styles/global.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SettingsProvider>
      <ExpensesProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ExpensesProvider>
    </SettingsProvider>
  </StrictMode>,
)
