import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)
  const [api, setApi] = useState({ status: 'loading' })

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setApi({ status: 'ok', data }))
      .catch((error) => setApi({ status: 'error', error: error.message }))
  }, [])

  return (
    <>
      <section id="center">
        <div>
          <img src={reactLogo} className="framework" alt="React logo" width="96" height="96" />
          <img src={viteLogo} className="vite" alt="Vite logo" width="64" height="64" />
        </div>
        <div>
          <h1>Vite + React + Node.js</h1>
          <p>
            Frontend on Vite. API on Express. Edit <code>src/App.jsx</code> or{' '}
            <code>server/index.js</code>.
          </p>
          <p>
            {api.status === 'loading' && 'Checking API…'}
            {api.status === 'ok' && api.data.message}
            {api.status === 'error' && `API error: ${api.error}`}
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>
    </>
  )
}

export default App
