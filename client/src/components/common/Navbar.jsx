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
          
          const { data } = await axios.post(`${backendUrl}/api/projects/invite/respond`, 
              { notificationId, response }, 
              { headers: { token } }
          );
          
          if (data.success) {
              toast.success(data.message);
              if (response === 'ACCEPTED') navigate('/projects');
          } else {
              fetchNotifications(); // Restore notification if request actually failed
          }
      } catch (error) {
          toast.error("Failed to respond to invite");
          fetchNotifications(); // Restore notification if request actually failed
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

  return (
    <header className="sticky top-0 z-50 bg-white/70 dark:bg-gray-900/80 backdrop-blur-xl shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
        
        <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer">
          <img src={assets.logo} alt="Imagify Logo" className="w-24 sm:w-28 lg:w-32 hover:scale-105 transition-transform duration-300 dark:brightness-0 dark:invert" />
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/20 tracking-wider uppercase transition-transform group-hover:scale-105 whitespace-nowrap">
            <Sparkles size={11} className="text-blue-200" /> AI Studio
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* NOTIFICATIONS BELL */}
            <div className="relative" ref={notifRef}>
                <button onClick={() => { setShowNotif(!showNotif); fetchNotifications(); }} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300 relative">
                    <Bell size={20} />
                    {notifications.length > 0 && <span className="absolute top-1 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
                </button>

                {showNotif && (
                    <div className="absolute right-0 top-12 z-50 w-72 sm:w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-2xl overflow-hidden">
                        <div className="p-3 border-b dark:border-gray-700 font-semibold dark:text-white text-sm">Notifications</div>
                        <div className="max-h-64 overflow-y-auto p-2">
                            {notifications.length === 0 ? (
                                <p className="text-center text-xs text-gray-500 py-4">No new notifications</p>
                            ) : (
                                notifications.map(notif => (
                                    <div key={notif._id} className="p-3 bg-blue-50/50 dark:bg-gray-700/50 rounded-lg mb-2 text-sm">
                                        <p className="dark:text-gray-200 text-xs mb-2">
                                            <strong>{notif.sender?.name}</strong> invited you to <strong>{notif.project?.title}</strong> as {notif.role}.
                                        </p>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleInviteResponse(notif._id, 'ACCEPTED')} className="flex-1 bg-blue-600 text-white py-1.5 rounded-md text-xs flex items-center justify-center gap-1 hover:bg-blue-700"><Check size={14}/> Accept</button>
                                            <button onClick={() => handleInviteResponse(notif._id, 'DECLINED')} className="flex-1 bg-gray-200 dark:bg-gray-600 dark:text-white py-1.5 rounded-md text-xs flex items-center justify-center gap-1 hover:bg-gray-300 dark:hover:bg-gray-500"><X size={14}/> Decline</button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300" type="button">
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button onClick={() => navigate("/buy")} className="flex items-center gap-2 bg-blue-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-full hover:scale-105 transition duration-300 border border-blue-200/60 dark:border-gray-700">
              <img src={assets.credit_star} alt="Credit Balance" className="w-4 sm:w-5" />
              <p className="hidden sm:block text-sm font-medium">Credits: {credit || 0}</p>
            </button>

            <div className="relative" ref={dropdownRef}>
              <img src={assets.profile_icon} alt="Profile" className="w-9 sm:w-10 rounded-full cursor-pointer hover:scale-105 transition-all duration-300 drop-shadow" onClick={() => setOpen(!open)} />
              {open && (
                <div className="absolute right-0 top-12 z-50">
                  <ul className="w-44 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
                    <li onClick={() => { navigate("/creations"); setOpen(false); }} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700 transition-colors text-sm">My Creations</li>
                    <li onClick={() => { navigate("/projects"); setOpen(false); }} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer border-b dark:border-gray-700 transition-colors text-sm">Workspaces</li>
                    <li onClick={() => { logout(); setOpen(false); }} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 cursor-pointer transition-colors text-sm text-red-500 font-medium">Logout</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 sm:gap-6">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-600 dark:text-gray-300" type="button">
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button onClick={() => setShowLogin(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 sm:px-8 text-sm font-medium rounded-full hover:scale-105 transition-all duration-300 shadow-md shadow-blue-500/20 active:scale-95">Login</button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;