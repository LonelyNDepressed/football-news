import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { BASENAME } from './lib/basename.js'
import './index.css'

const container = document.getElementById('root')
const app = (
  <StrictMode>
    {import.meta.env.VITE_PREVIEW ? (
      // Standalone preview (no server to serve deep links), routed in memory.
      <MemoryRouter>
        <App />
      </MemoryRouter>
    ) : (
      <BrowserRouter basename={BASENAME}>
        <App />
      </BrowserRouter>
    )}
  </StrictMode>
)

if (container.firstElementChild) hydrateRoot(container, app)
else createRoot(container).render(app)
