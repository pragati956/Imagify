/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client"; 

export const AppContext = createContext();

const AppContextProvider = (props) => {
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [credit, setCredit] = useState(false);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
    const [isAuthLoading, setIsAuthLoading] = useState(true); // <--- ADD THIS LINE

    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const navigate = useNavigate();

    // Theme Logic
    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    // NEW: GLOBAL NOTIFICATION SOCKET
    useEffect(() => {
        let globalSocket;
        if (user && user._id) {
            globalSocket = io(backendUrl);
            globalSocket.emit("register_user", user._id);

            // CHANGED HERE: Listen for 'new_notification' instead of 'invited_to_project'
            globalSocket.on("new_notification", (data) => {
                toast.info(`🔔 ${data.inviterName} invited you to "${data.projectName}" as ${data.role}! Check your notifications.`, {
                    autoClose: 5000,
                    position: "top-center"
                });
                // Note: Navbar will automatically fetch notifications when opened
            });
        }

        return () => {
            if (globalSocket) globalSocket.disconnect();
        };
    }, [user, backendUrl]);

    const enhancePrompt = async (prompt, referenceImage = null) => {
        try {
            const formData = new FormData();
            formData.append("prompt", prompt);
            if (referenceImage) {
                formData.append("referenceImage", referenceImage);
            }

            const { data } = await axios.post(
                backendUrl + "/api/image/enhance-prompt",
                formData,
                { headers: { token } }
            );

            if (data.success) {
                return data.enhancedPrompt;
            }
            return "";
        } catch (error) {
            console.error("enhancePrompt error:", error);
            return "";
        }
    };

    const loadCredits = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/user/credits', { headers: { token } });
            if (data.success) {
                setCredit(data.credits);
                setUser(data.user);
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message);
        } finally {
            setIsAuthLoading(false); // <--- ADD THIS LINE
        }
    }, [backendUrl, token]);

    const generateImage = async (prompt, referenceImage = null, roomId = null, projectId = null) => {
        try {
            const formData = new FormData(); 
            formData.append("prompt", prompt);
            
            if (referenceImage) {
                formData.append("referenceImage", referenceImage);
            }
            if (roomId) {
                formData.append("roomId", roomId);
            }
            if (projectId) {
                formData.append("projectId", projectId);
            }

            const { data } = await axios.post(backendUrl + '/api/image/generate-image', formData, {
                headers: { token }
            });

            if (data.success) {
                loadCredits();
                return {
                    image: data.resultImage,
                    originalPrompt: data.originalPrompt,
                };
            } else {
                toast.error(data.message);
                loadCredits();
                if (data.creditBalance === 0) {
                    navigate('/buy');
                }
                return null;
            }
        } catch (error) {
            const message = error.response?.data?.message || error.message || 'Failed to generate image';
            toast.error(message);
            return null;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken('');
        setUser(null);
        navigate('/'); 
    };

    useEffect(() => {
        if (!token) {
            setIsAuthLoading(false); // <--- ADD THIS LINE
            return;
        }
        loadCredits();
    }, [token, loadCredits]);

    const value = {
        user, setUser, 
        showLogin, setShowLogin, 
        backendUrl, 
        token, setToken, 
        credit, setCredit, 
        loadCredits, 
        logout, 
        generateImage, 
        enhancePrompt, 
        theme, setTheme,
        isAuthLoading // <--- ADD THIS LINE
    };

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;