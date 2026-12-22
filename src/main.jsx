import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = <StrictMode><App /></StrictMode>
// The production build ships pre-rendered HTML (scripts/prerender.mjs); dev renders from scratch.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
// Disarm the CSS failsafe for reveals. If the bundle arrived after it fired, keep everything shown instead of hiding it again.
document.documentElement.classList.add(performance.now() < 2900 ? 'ready' : 'late')
