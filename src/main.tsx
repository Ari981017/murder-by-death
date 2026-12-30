import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/caveat/latin-500.css'
import '@fontsource/cormorant-garamond/latin-500-italic.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-700.css'
import '@fontsource/special-elite/latin-400.css'
import './stile.css'
import App from './App'
import { registraSW } from './lib/notifiche'

registraSW().catch(() => {})
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
