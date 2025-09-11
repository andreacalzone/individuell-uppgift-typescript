import { useState } from 'react'
import { useUser } from '../context/UserContext'
import { useNavigate } from 'react-router-dom'

const RegisterForm = () => {
  const { register } = useUser()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const success = register(username, password, email)
    if (success) {
      navigate('/')
    } else {
      alert('Registrering misslyckades, användarnamn kan vara upptaget.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Registrera</h2>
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
      <input 
        type="email" 
        placeholder="Email" 
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required 
      />
      <button type="submit">Registrera</button>
    </form>
  )
}

export default RegisterForm