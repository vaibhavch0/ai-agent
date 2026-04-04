import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CheckAuth from './components/check-auth.jsx'
import Ticket from './pages/ticket.jsx'
import Tickets from './pages/tickets.jsx'
import Admin from './pages/adim.jsx'
import Signup from './pages/signup.jsx'
import Login from './pages/login.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CheckAuth protectedRoute={true}>
          <Tickets />
        </CheckAuth>} />
      
        <Route path="/ticket/:id" element={<CheckAuth protectedRoute={true}>
          <Ticket />
        </CheckAuth>} />
     
        <Route path="/login" element={<CheckAuth protectedRoute={false}>
          <Login />
        </CheckAuth>} />
      
      
        <Route path="/signup" element={<CheckAuth protectedRoute={false}>
          <Signup />
        </CheckAuth>} />

        <Route path="/admin" element={<CheckAuth protectedRout={true}>
          <Admin />
        </CheckAuth>}>
          
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
