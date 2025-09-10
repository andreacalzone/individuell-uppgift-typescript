import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../context/UserContext'

const Navbar = () => {
  const { currentUser, logout } = useUser()
  const [showUserMenu, setShowUserMenu] = useState(false)

  return (
    <nav className='navbar'>
      <div className='navbar-brand'>
        <Link to='/' className='brand-link'>
          <h1>LOGGA</h1>
        </Link>
      </div>
      
      <div className='navbar-center'>
        <Link to='/create' className='navbar-btn create-btn'>Skapa ny tråd</Link>
      </div>
      
      <div className='navbar-user'>
        {!currentUser ? (
          <>
            <Link to='/login' className='navbar-btn'>Logga in</Link>
            <Link to='/register' className='navbar-btn'>Registrera</Link>
          </>
        ) : (
          <>
            <span className='navbar-username'>Hej, {currentUser.username}</span>
            <button className='navbar-btn logout-btn' onClick={logout}>Logga ut</button>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
