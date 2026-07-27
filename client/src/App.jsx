import React, { useContext } from 'react'

import { Routes, Route } from 'react-router-dom'
import { AppContext } from './context/AppContext'
import { ToastContainer } from 'react-toastify';
import MyCreations from './pages/MyCreations'


import Home from './pages/Home'
import Result from './pages/Result'
import BuyCredit from './pages/BuyCredit'
import Navbar from './components/common/Navbar'
import Footer from './components/common/Footer'
import Login from './components/auth/Login'
import Collaboration from './pages/Collaboration' // Imported Collaboration page
import Projects from './pages/Projects' // Changed code: Imported Projects
import ProjectWorkspace from './pages/ProjectWorkspace'

const App = () => {
  const { showLogin } = useContext(AppContext)
  return (
<div className="min-h-screen bg-gradient-to-b from-teal-100 to-orange-200 dark:from-gray-900 dark:to-gray-950 dark:text-white transition-colors duration-300">      <ToastContainer position='bottom-right' />
     <Navbar />

{showLogin && <Login />}

<main className="max-w-7xl mx-auto px-6 lg:px-8">
    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/result" element={<Result />} />
        <Route path="/buy" element={<BuyCredit />} />
        <Route path="/creations" element={<MyCreations />} />
        <Route path="/projects" element={<Projects />} /> {/* Changed code: Added Projects route */}
        <Route path="/project/:id" element={<ProjectWorkspace />} /> {/* Changed code: Added Workspace route */}
        <Route path="/collaboration/:roomId" element={<Collaboration />} /> {/* Added Collaboration route */}
    </Routes>
</main>

<Footer />
    </div>
  )
}

export default App