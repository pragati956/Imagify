import React, { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AppContext } from './context/AppContext';

// Common Components & Auth
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Login from './components/auth/Login';

// Pages
import Home from './pages/Home';
import Result from './pages/Result';
import BuyCredit from './pages/BuyCredit';
import MyCreations from './pages/MyCreations';
import Collaboration from './pages/Collaboration';
import Projects from './pages/Projects';
import ProjectWorkspace from './pages/ProjectWorkspace';

const App = () => {
  const { showLogin } = useContext(AppContext);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-teal-100 to-orange-200 dark:from-gray-900 dark:to-gray-950 dark:text-white transition-colors duration-300">
      <ToastContainer position="bottom-right" theme="colored" autoClose={3000} />
      
      <Navbar />

      {showLogin && <Login />}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/result" element={<Result />} />
          <Route path="/buy" element={<BuyCredit />} />
          <Route path="/creations" element={<MyCreations />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:id" element={<ProjectWorkspace />} />
          <Route path="/collaboration/:roomId" element={<Collaboration />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

export default App;