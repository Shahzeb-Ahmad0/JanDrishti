import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import CensusProvider from "./context/CensusContext.jsx";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CensusProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </CensusProvider>
  </StrictMode>,
)
