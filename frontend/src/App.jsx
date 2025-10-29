import React from 'react'
import './App.css'
import AppRoutes from './routes/AppRoutes'

function App() {

  return (
    <div style={{ height: '100vh', width: '100vw', overflow: 'hidden', position: 'fixed', top: 0, left: 0 }}>
      <AppRoutes/>
    </div>
  )
}

export default App
