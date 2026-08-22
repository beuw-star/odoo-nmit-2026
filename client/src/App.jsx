import './index.css'
import { DayflowShell } from './features/DayflowShell'

/**
 * App.jsx — root entry point.
 *
 * Delegates to DayflowShell for the demo UI.
 * The repo lead (Person 1) will replace this delegation with real
 * auth-aware routing (React Router + protected routes) once the
 * JWT session layer is merged on the main branch.
 */
function App() {
  return <DayflowShell />
}

export default App
