import React, { useContext, useState, useRef, useEffect } from "react";
import { assets } from "../../assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { Moon, Sun, Sparkles, Bell, Check, X } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const { user, setShowLogin, logout, credit, theme, setTheme, backendUrl, token } = useContext(AppContext);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/projects/user/notifications`, { headers: { token } });
      if (data.success) setNotifications(data.notifications);
    } catch (error) {
      console.error("Failed to fetch notifications");
    }
  };

  useEffect(() => {
    if (user && token) fetchNotifications();
  }, [user, token]);

  const handleInviteResponse = async (notificationId, response) => {
    try {
      // OPTIMISTIC REMOVAL: Remove from UI instantly to prevent double-clicks
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      
      const { data } = await axios.post(
        `${backendUrl}/api/projects/invite/respond`, 
        { notificationId, response }, 
        { headers: { token } }
      );
      
      if (data.success) {
        toast.success(data.message);
        if (response === 'ACCEPTED') navigate('/projects');
      } else {
        fetchNotifications(); // Restore notification if request failed
      }
    } catch (error) {
      toast.error("Failed to respond to invite");
      fetchNotifications();
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setOpen(false);
      if (notifRef.current && !notifRef.current.contains(event.target)) setShowNotif(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const updateDropdownStyle = () => {
      const vw = window.innerWidth || document.documentElement.clientWidth;
      // On very small screens use full-width with small side padding
      if (vw <= 420) {
        let topPos = 64;
        try {
          const rect = notifRef.current?.getBoundingClientRect();
          if (rect) topPos = Math.round(rect.bottom + 8);
        } catch (e) {
          // ignore
        }
        setDropdownStyle({ position: "fixed", left: "8px", right: "8px", width: "auto", top: `${topPos}px` });
      } else {
        setDropdownStyle({ position: "absolute", left: "auto", right: "0px", width: "min(92vw,320px)" });
      }
    };

    updateDropdownStyle();
    window.addEventListener("resize", updateDropdownStyle);
    return () => window.removeEventListener("resize", updateDropdownStyle);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        
        {/* LOGO & AI STUDIO BADGE (ALIGNED BELOW 'IMAGIFY' TEXT) */}
        <Link 
          to="/" 
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} 
          className="flex flex-col items-start group cursor-pointer select-none"
        >
          <img 
            src={assets.logo} 
            alt="Imagify Logo" 
            className="w-24 sm:w-28 lg:w-32 hover:scale-105 transition-transform duration-300 dark:brightness-0 dark:invert object-contain" 
          />
          {/* ml-6 sm:ml-7 lg:ml-8 shifts the badge right under the 'Imagify' text */}
          <span className="ml-6 sm:ml-7 lg:ml-8 inline-flex items-center gap-1 px-2 py-0.5 text-[8px] sm:text-[9px] font-semibold rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/20 tracking-wider uppercase transition-transform group-hover:scale-105 whitespace-nowrap -mt-0.5">
            <Sparkles size={9} className="text-blue-200" /> AI Studio
          </span>
        </Link>

        {/* RIGHT SIDE CONTROLS */}
        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* 🔔 NOTIFICATION BELL BUTTON & DROPDOWN */}
            <div className="relative" ref={notifRef}>
              <button 
                onClick={() => { setShowNotif(!showNotif); fetchNotifications(); }} 
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-200 relative focus:outline-none cursor-pointer"
                aria-label="Notifications"
                type="button"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white dark:ring-gray-900 animate-pulse"></span>
                )}
              </button>

              {/* NOTIFICATION BOX */}
              {showNotif && (
                <div
                  className="absolute top-12 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden"
                  style={{ position: "absolute", ...dropdownStyle }}
                >
                  <div className="p-3 border-b dark:border-gray-700 font-semibold text-gray-800 dark:text-white text-xs sm:text-sm flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                    <span>Notifications</span>
                    {notifications.length > 0 && (
                      <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">
                        {notifications.length} New
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto p-2">
                    {notifications.length === 0 ? (
                      <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-6">No new notifications</p>
                    ) : (
                      notifications.map(notif => (
                        <div key={notif._id} className="p-2.5 bg-blue-50/60 dark:bg-gray-700/60 rounded-lg mb-2 text-xs sm:text-sm border border-blue-100/50 dark:border-gray-600/50">
                          <p className="text-gray-700 dark:text-gray-200 text-xs mb-2 leading-relaxed">
                            <strong>{notif.sender?.name}</strong> invited you to <strong>{notif.project?.title}</strong> as <span className="text-blue-600 dark:text-blue-400 font-medium">{notif.role}</span>.
                          </p>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleInviteResponse(notif._id, 'ACCEPTED')} 
                              className="flex-1 bg-blue-600 text-white py-1.5 rounded-md text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1 hover:bg-blue-700 active:scale-95 transition-all shadow-sm cursor-pointer"
                            >
                              <Check size={13}/> Accept
                            </button>
                            <button 
                              onClick={() => handleInviteResponse(notif._id, 'DECLINED')} 
                              className="flex-1 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white py-1.5 rounded-md text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1 hover:bg-gray-300 dark:hover:bg-gray-500 active:scale-95 transition-all cursor-pointer"
                            >
                              <X size={13}/> Decline
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* THEME TOGGLE (MOON / SUN) */}
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-200 focus:outline-none cursor-pointer" 
              type="button"
              aria-label="Toggle Theme"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {/* CREDITS BUTTON */}
            <button 
              onClick={() => navigate("/buy")} 
              className="flex items-center gap-1.5 sm:gap-2 bg-blue-50 dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-3 sm:px-5 py-1.5 sm:py-2 rounded-full hover:scale-105 transition-all duration-300 border border-blue-200/60 dark:border-gray-700 focus:outline-none active:scale-95 cursor-pointer"
            >
              <img src={assets.credit_star} alt="Credit Balance" className="w-3.5 sm:w-4" />
              <p className="text-xs sm:text-sm font-medium whitespace-nowrap">
                <span className="hidden sm:inline">Credits: </span>{credit || 0}
              </p>
            </button>

            {/* USER PROFILE DROPDOWN */}
            <div className="relative flex flex-col items-center" ref={dropdownRef}>
              <button 
                onClick={() => setOpen(!open)}
                className="flex flex-col items-center group cursor-pointer focus:outline-none"
                type="button"
              >
                <img 
                  src={assets.profile_icon} 
                  alt="Profile" 
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full group-hover:scale-105 transition-all duration-300 drop-shadow object-cover" 
                />
                <span className="text-[10px] sm:text-xs text-gray-700 dark:text-gray-300 font-medium max-w-[80px] truncate leading-tight mt-0.5">
                  {user?.name}
                </span>
              </button>

              {open && (
                <div className="absolute right-0 top-full mt-2 z-50">
                  <ul className="w-40 sm:w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden py-1">
                    <li 
                      onClick={() => { navigate("/creations"); setOpen(false); }} 
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700/60 transition-colors text-xs sm:text-sm"
                    >
                      My Creations
                    </li>
                    <li 
                      onClick={() => { navigate("/projects"); setOpen(false); }} 
                      className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700/60 transition-colors text-xs sm:text-sm"
                    >
                      Workspaces
                    </li>
                    <li 
                      onClick={() => { logout(); setOpen(false); }} 
                      className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer transition-colors text-xs sm:text-sm text-red-600 dark:text-red-400 font-medium"
                    >
                      Logout
                    </li>
                  </ul>
                </div>
              )}
            </div>

          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")} 
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-200 focus:outline-none cursor-pointer" 
              type="button"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setShowLogin(true)} 
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 sm:px-7 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-full hover:scale-105 transition-all duration-300 shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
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