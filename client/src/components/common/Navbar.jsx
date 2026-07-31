import React, { useContext, useState, useRef, useEffect } from "react";
import { assets } from "../../assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { Moon, Sun, Sparkles } from "lucide-react";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { user, setShowLogin, logout, credit, theme, setTheme } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/80 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
        
        {/* LOGO + AI STUDIO BADGE */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer"
        >
          <img
            src={assets.logo}
            alt="Imagify Logo"
            className="w-24 sm:w-28 lg:w-32 hover:scale-105 transition-transform duration-300 dark:brightness-0 dark:invert"
          />
          
          {/* AI Studio Badge */}
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/20 tracking-wider uppercase transition-transform group-hover:scale-105 whitespace-nowrap">
            <Sparkles size={11} className="text-blue-200" />
            AI Studio
          </span>
        </Link>

        {/* Right Section */}
        {user ? (
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
              aria-label="Toggle theme"
              type="button"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* Credits */}
            <button
              onClick={() => navigate("/buy")}
              className="flex items-center gap-2 bg-blue-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full hover:scale-105 transition duration-300 border border-blue-200/60 dark:border-gray-700"
            >
              <img
                src={assets.credit_star}
                alt="Credit Balance"
                className="w-4 sm:w-5"
              />

              <p className="hidden sm:block text-sm font-medium">
                Credits: {credit || 0}
              </p>

              <p className="sm:hidden text-sm font-medium">{credit || 0}</p>
            </button>

            {/* Username */}
            <p className="hidden sm:block max-w-[120px] truncate text-gray-800 dark:text-gray-200 transition-colors font-medium text-sm">
              Hi, {user?.name || "User"}
            </p>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <img
                src={assets.profile_icon}
                alt="Profile"
                loading="lazy"
                className="w-9 sm:w-10 rounded-full cursor-pointer hover:scale-105 transition-all duration-300 drop-shadow"
                onClick={() => setOpen(!open)}
              />

              {open && (
                <div className="absolute right-0 top-12 z-50">
                  <ul className="w-44 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
                    <li
                      onClick={() => {
                        navigate("/creations");
                        setOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700 transition-colors text-sm"
                    >
                      My Creations
                    </li>
                    
                    <li
                      onClick={() => {
                        navigate("/projects");
                        setOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700 transition-colors text-sm"
                    >
                      Workspaces
                    </li>

                    <li
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer transition-colors text-sm text-red-500 font-medium"
                    >
                      Logout
                    </li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300"
              aria-label="Toggle theme"
              type="button"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              type="button"
              onClick={() => navigate("/buy")}
              className="font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition text-sm"
            >
              Pricing
            </button>

            <button
              onClick={() => setShowLogin(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 sm:px-8 text-sm font-medium rounded-full hover:scale-105 transition-all duration-300 shadow-md shadow-blue-500/20 active:scale-95"
            >
              Login
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;