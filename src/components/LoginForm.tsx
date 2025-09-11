// src/pages/LoginForm.tsx
import { useState } from 'react'
import { useUser } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'

const LoginForm = () => {
  const { login } = useUser()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const success = login(username, password)
    if (success) {
      navigate('/')
    } else {
      alert('Fel användarnamn eller lösenord!')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Logga in</h2>
      <input 
        type="text" 
        placeholder="Användarnamn" 
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required 
      />
      <input 
        type="password" 
        placeholder="Lösenord" 
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required 
      />
      <button type="submit">Logga in</button>
    </form>
  )
}

export default LoginForm
