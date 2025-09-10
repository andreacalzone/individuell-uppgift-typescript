import { ForumProvider } from './context/ForumContext'
import { UserProvider } from './context/UserContext'
import ThreadListPage from './pages/ThreadListPage'
import ThreadDetailPage from './pages/ThreadDetailPage'
import Layout from './components/Layout.tsx'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CreateThread from './pages/CreateThread.tsx'
import LoginForm from './components/LoginForm.tsx'
import RegisterForm from './components/RegisterForm.tsx'

function App() {
  return (
    <UserProvider>
      <ForumProvider>
        <BrowserRouter>
          <Routes>
            <Route path='/' element={<Layout />}>
              {/* Lista alla trådar */}
              <Route index element={<ThreadListPage />} />
              <Route path='/threads' element={<ThreadListPage />} />
              <Route path='/threads/:id' element={<ThreadDetailPage />} />
              <Route path='/create' element={<CreateThread />} />

              {/* Auth routes */}
              <Route path='/login' element={<LoginForm />} />
              <Route path='/register' element={<RegisterForm />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ForumProvider>
    </UserProvider>
  )
}

export default App
