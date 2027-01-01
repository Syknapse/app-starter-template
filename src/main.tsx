import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import { ACCENT } from './config.ts'
import './index.css'
import App from './App.tsx'

// The app's colour, from app.config.json. Set here, not in a <style> tag, which the
// content security policy blocks.
document.documentElement.style.setProperty('--accent', ACCENT)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Keeps the app's own files on the device, so it opens without signal (pwa/sw.js).
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js').catch((error: unknown) => console.error(error))
