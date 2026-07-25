import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../context/AppContext';
import { motion as Motion } from 'motion/react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Wand2, Image as ImageIcon, Users, Clock, Play, Trash2 } from 'lucide-react'; 

// --- SKELETON COMPONENT ---
const SkeletonCard = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border dark:border-gray-700 animate-pulse flex flex-col h-[380px]">
        <div className="w-full h-48 bg-gray-200 dark:bg-gray-700" />
        <div className="p-5 flex flex-col flex-1 justify-between">
            <div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
            </div>
            <div className="flex justify-between border-t dark:border-gray-700 pt-3 mt-auto">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                <div className="flex gap-2">
                    <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded-full" />
                    <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded-full" />
                </div>
            </div>
        </div>
    </div>
);

const MyCreations = () => {
    const { backendUrl, token, user } = useContext(AppContext);
    const navigate = useNavigate(); 
    
    const [allImages, setAllImages] = useState([]);
    const [filteredImages, setFilteredImages] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchCreations = useCallback(async () => {
        try {
            const { data } = await axios.get(backendUrl + '/api/image/creations', {
                headers: { token }
            });
            if (data.success) {
                setAllImages(data.images);
                setFilteredImages(data.images); 
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }, [backendUrl, token]);

    useEffect(() => {
        if (token) fetchCreations();
        else setLoading(false);
    }, [token, fetchCreations]);

    // Safe Search Filtering
    useEffect(() => {
        if (!search.trim()) {
            setFilteredImages(allImages);
        } else {
            const lowercasedSearch = search.toLowerCase();
            setFilteredImages(allImages.filter(item => 
                (item.prompt && item.prompt.toLowerCase().includes(lowercasedSearch)) ||
                (item.roomId && item.roomId.toLowerCase().includes(lowercasedSearch))
            ));
        }
    }, [search, allImages]);

    // Safe Image Download Function (Works for Cloudinary & CORS enabled URLs)
    const handleDownload = async (imageUrl, imageId) => {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `Creation-${imageId}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
            toast.success("Download started!");
        } catch (err) {
            console.error("Download failed", err);
            // Fallback opening link directly
            window.open(imageUrl, '_blank');
        }
    };

    // Delete with User Confirmation
    const handleDelete = async (imageId) => {
        if (!window.confirm("Are you sure you want to delete this creation?")) return;

        try {
            const { data } = await axios.delete(backendUrl + `/api/image/creations/${imageId}`, {
                headers: { token }
            });
            if (data.success) {
                toast.success("Creation deleted");
                setAllImages(prev => prev.filter(img => img._id !== imageId));
                setFilteredImages(prev => prev.filter(img => img._id !== imageId));
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    const handleContinueWork = (roomId, prompt) => {
        navigate(`/collaboration/${roomId}`, { state: { initialPrompt: prompt } });
    };

    if (!token) return <div className="text-center mt-20 text-xl font-medium dark:text-white">Please login to view your creations.</div>;

    return (
        <Motion.div
            initial={{ opacity: 0.2, y: 50 }}
            transition={{ duration: 0.5 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="min-h-[80vh] py-10 max-w-7xl mx-auto px-4"
        >
            <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4 md:gap-0">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <button 
                        onClick={() => navigate('/')} 
                        className="p-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <ArrowLeft className="text-gray-700 dark:text-gray-300" size={22} />
                    </button>
                    <h1 className="text-3xl sm:text-4xl font-semibold dark:text-white">My Creations</h1>
                </div>

                <input
                    type="text"
                    placeholder="Search by prompt or room ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border dark:border-gray-700 dark:bg-gray-800 dark:text-white px-5 py-2 rounded-full w-full md:w-80 outline-none focus:border-blue-500 shadow-sm"
                />
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map(n => <SkeletonCard key={n} />)}
                </div>
            ) : filteredImages.length === 0 ? (
                <Motion.div 
                    initial={{ scale: 0.9, opacity: 0 }} 
                    animate={{ scale: 1, opacity: 1 }} 
                    className="text-center mt-20 flex flex-col items-center"
                >
                    <div className="bg-blue-100 dark:bg-blue-900/30 p-6 rounded-full mb-6">
                        <ImageIcon className="text-blue-500 w-16 h-16" strokeWidth={1.5} />
                    </div>
                    <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-2">No Creations Yet</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">Your canvas is blank! Let your imagination run wild and generate your first AI masterpiece.</p>
                    <button 
                        onClick={() => navigate('/result')} 
                        className="bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 transition shadow-lg shadow-blue-500/30 font-medium"
                    >
                        Start Creating
                    </button>
                </Motion.div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredImages.map((item) => {
                        const createdDate = item.createdAt ? new Date(item.createdAt) : new Date();
                        const formattedDate = createdDate.toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'short', year: 'numeric'
                        });
                        const formattedTime = createdDate.toLocaleTimeString([], {
                            hour: '2-digit', minute: '2-digit'
                        });

                        return (
                            <Motion.div 
                                key={item._id} 
                                whileHover={{ scale: 1.01 }}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border dark:border-gray-700 flex flex-col justify-between"
                            >
                                <div className="relative">
                                    <img src={item.image} alt={item.prompt} className="w-full h-52 object-cover" />
                                    
                                    {/* Room ID Tag Badge */}
                                    {item.roomId && (
                                        <div className="absolute top-3 left-3 bg-purple-600/90 backdrop-blur-md text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-md">
                                            <Users size={12} />
                                            <span>Room: {item.roomId}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="p-5 flex flex-col flex-1 justify-between">
                                    <div>
                                        {/* Prompt Display */}
                                        <p className="text-gray-800 dark:text-gray-200 text-sm font-medium line-clamp-2 mb-3">
                                            "{item.prompt}"
                                        </p>

                                        {/* Creator Name & Detailed Timestamp */}
                                        <div className="flex items-center justify-between text-xs text-gray-400 mb-4 pb-3 border-b dark:border-gray-700/60">
                                            <span className="font-medium text-gray-600 dark:text-gray-300">
                                                By: {item.userName || user?.name || "Collaborator"}
                                            </span>
                                            <span className="flex items-center gap-1 text-gray-400">
                                                <Clock size={12} />
                                                {formattedTime} · {formattedDate}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Continue Work Button (If Room Creation) */}
                                    {item.roomId && (
                                        <button
                                            onClick={() => handleContinueWork(item.roomId, item.prompt)}
                                            className="w-full mb-3 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-semibold py-2 rounded-lg transition-all shadow-sm"
                                        >
                                            <Play size={12} fill="white" /> Rejoin & Continue Work
                                        </button>
                                    )}

                                    {/* Card Footer Actions */}
                                    <div className="flex justify-between items-center pt-1">
                                        <div className="flex items-center gap-2">
                                            {/* Remix Button */}
                                            <button 
                                                onClick={() => navigate('/result', { state: { remixPrompt: item.prompt } })}
                                                className="bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 text-purple-600 p-2 rounded-full transition-colors"
                                                title="Remix this prompt"
                                            >
                                                <Wand2 size={16} />
                                            </button>

                                            {/* Download Button */}
                                            <button 
                                                onClick={() => handleDownload(item.image, item._id)}
                                                className="bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 text-blue-600 p-2 rounded-full transition-colors flex items-center justify-center"
                                                title="Download Image"
                                            >
                                                <Download size={16} />
                                            </button>
                                        </div>

                                        {/* Delete Button */}
                                        <button 
                                            onClick={() => handleDelete(item._id)}
                                            className="flex items-center gap-1 text-red-500 hover:text-red-700 text-xs font-semibold px-3 py-1.5 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 rounded-full transition-colors"
                                        >
                                            <Trash2 size={12} />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </Motion.div>
                        );
                    })}
                </div>
            )}
        </Motion.div>
    );
};

export default MyCreations;