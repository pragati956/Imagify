import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { motion as Motion, AnimatePresence } from 'motion/react';
import { toast } from 'react-toastify';

const Chatbox = ({ socket, roomIdentifier, isPersistent, user, backendUrl, token, mode = 'floating' }) => {
    const [isOpen, setIsOpen] = useState(mode === 'panel');
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [unreadCount, setUnreadCount] = useState(0);
    const [typingUsers, setTypingUsers] = useState([]);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        if (mode === 'panel') {
            setIsOpen(true);
        }
    }, [mode]);

    // Fetch persistent history if it's a project
    useEffect(() => {
        if (isPersistent && roomIdentifier && token) {
            axios.get(`${backendUrl}/api/projects/${roomIdentifier}/messages`, { headers: { token } })
                .then(res => {
                    if (res.data.success) setMessages(res.data.messages);
                })
                .catch(err => console.error("Failed to load chat history", err));
        }
    }, [isPersistent, roomIdentifier, token, backendUrl]);

    // Listen for incoming messages and spam warnings
    useEffect(() => {
        if (!socket) return;

        const myUserId = String(user?._id || '');

        const handleReceiveMessage = (message) => {
            setMessages(prev => [...prev, message]);
            setTypingUsers(prev => prev.filter((u) => String(u.userId) !== String(message.userId)));
            if (!isOpen) setUnreadCount(prev => prev + 1);
        };

        const handleSpamWarning = (msg) => {
            toast.warning(msg, { position: "bottom-center", autoClose: 2000 });
        };

        const handleTypingStart = ({ userId, userName }) => {
            if (!userId || String(userId) === myUserId) return;
            setTypingUsers((prev) => {
                if (prev.some((u) => String(u.userId) === String(userId))) return prev;
                return [...prev, { userId, userName }];
            });
        };

        const handleTypingStop = ({ userId }) => {
            if (!userId) return;
            setTypingUsers((prev) => prev.filter((u) => String(u.userId) !== String(userId)));
        };

        socket.on("receive_message", handleReceiveMessage);
        socket.on("spam_warning", handleSpamWarning);
        socket.on("chat_typing_start", handleTypingStart);
        socket.on("chat_typing_stop", handleTypingStop);

        return () => {
            socket.off("receive_message", handleReceiveMessage);
            socket.off("spam_warning", handleSpamWarning);
            socket.off("chat_typing_start", handleTypingStart);
            socket.off("chat_typing_stop", handleTypingStop);
        };
    }, [socket, isOpen, user?._id]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" , block: "end", inline: "nearest"});
            setUnreadCount(0);
        }
    }, [messages, isOpen, typingUsers]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (!socket || !user?._id || !user?.name || !inputText.trim() || inputText.length > 250) return;

        socket.emit("chat_typing_stop", {
            roomIdentifier,
            isPersistent,
            userId: user._id
        });

        socket.emit("send_message", {
            roomIdentifier,
            isPersistent,
            text: inputText.trim(),
            userName: user.name,
            userId: user._id
        });

        setInputText('');
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setInputText(value);

        if (!socket || !user?._id) return;

        socket.emit("chat_typing_start", {
            roomIdentifier,
            isPersistent,
            userId: user._id,
            userName: user.name
        });

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("chat_typing_stop", {
                roomIdentifier,
                isPersistent,
                userId: user._id
            });
        }, 1200);
    };

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const renderTypingCloud = () => {
        if (typingUsers.length === 0) return null;

        const label = typingUsers.length === 1
            ? `${typingUsers[0].userName || 'Someone'} is typing...`
            : `${typingUsers[0].userName || 'Someone'} and ${typingUsers.length - 1} more are typing...`;

        return (
            <div className="px-3 py-2 rounded-2xl bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-200 self-start shadow-sm">
                <div className="flex items-center gap-2">
                    <span>{label}</span>
                    <span className="inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                    </span>
                </div>
            </div>
        );
    };

    const chatWindow = (
        <div className="bg-white dark:bg-gray-800 w-full h-full rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            {/* Header - Added shrink-0 */}
            <div className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-sm z-10 shrink-0">
                <div>
                    <h3 className="font-semibold text-sm">Team Chat</h3>
                    <p className="text-[10px] text-blue-200">
                        {isPersistent ? "Project History Saved" : "Room Chat (Temporary)"}
                    </p>
                </div>
                {mode === 'floating' && (
                    <button onClick={() => setIsOpen(false)} className="hover:bg-blue-700 p-1 rounded-md transition"><X size={18}/></button>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50 dark:bg-gray-900/50 flex flex-col gap-3">
                {messages.length === 0 ? (
                    <div className="m-auto text-center text-gray-400">
                        <MessageSquare size={32} className="mx-auto mb-2 opacity-50"/>
                        <p className="text-xs">No messages yet. Say hi!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => {
                        const isMe = String(msg.userId) === String(user?._id);
                        return (
                            <div key={msg._id || idx} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'} shrink-0`}>
                                <span className="text-[10px] text-gray-500 dark:text-gray-400 mb-0.5 px-1">{isMe ? 'You' : msg.userName}</span>
                                <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 dark:text-white rounded-bl-sm shadow-sm'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        );
                    })
                )}
                {renderTypingCloud()}
                {/* Added a small spacer so the last bubble doesn't stick to the very bottom */}
                <div ref={messagesEndRef} className="h-2 shrink-0" />
            </div>

            {/* Input Area - Added shrink-0 */}
            <form onSubmit={sendMessage} className="p-3 bg-white dark:bg-gray-800 border-t dark:border-gray-700 shrink-0">
                {inputText.length >= 240 && (
                    <div className="text-[10px] text-orange-500 mb-1 flex items-center gap-1 justify-end px-1">
                        <AlertCircle size={10} /> {250 - inputText.length} chars left
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <input 
                        type="text" 
                        value={inputText}
                        onChange={handleInputChange}
                        maxLength={250}
                        placeholder={user ? "Type a message..." : "Loading profile..."}
                        disabled={!user}
                        className="flex-1 bg-gray-100 dark:bg-gray-900 dark:text-white border-none rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-60"
                    />
                    <button type="submit" disabled={!inputText.trim() || !user} className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 disabled:opacity-50 transition shrink-0">
                        <Send size={16} />
                    </button>
                </div>
            </form>
        </div>
    );

    if (mode === 'panel') {
        return (
            <div className="w-full lg:w-[360px] shrink-0 h-[480px] lg:h-auto lg:max-h-[80vh]">
                {chatWindow}
            </div>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            <AnimatePresence>
                {isOpen && (
                    <Motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.95 }} 
                        animate={{ opacity: 1, y: 0, scale: 1 }} 
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className="w-[320px] sm:w-[350px] h-[450px] mb-4"
                    >
                        {chatWindow}
                    </Motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg shadow-blue-500/30 transition-transform hover:scale-105 active:scale-95 relative"
            >
                {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
                {!isOpen && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white dark:border-gray-900">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>
        </div>
    );
};

export default Chatbox;