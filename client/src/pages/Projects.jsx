import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AppContext } from '../context/AppContext';
import { motion as Motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, Users, FolderOpen, X, Loader2, Calendar, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';

// --- SKELETON LOADER COMPONENT ---
const SkeletonCard = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse flex flex-col h-64 overflow-hidden">
        <div className="h-32 bg-gray-200 dark:bg-gray-700 w-full" />
        <div className="p-4 flex flex-col flex-1 justify-between">
            <div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
            </div>
            <div className="flex justify-between items-center pt-2">
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
            </div>
        </div>
    </div>
);

const Projects = () => {
    const { backendUrl, token, user } = useContext(AppContext);
    const navigate = useNavigate();
    
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState(false);
    
    // Modals state
    const [showModal, setShowModal] = useState(false);
    const [deleteProjectId, setDeleteProjectId] = useState(null);

    const [newProject, setNewProject] = useState({ 
        title: '', 
        description: '', 
        category: 'Poster' 
    });

    const CATEGORIES = ['Poster', 'Banner', 'Social Media', 'UI/UX Design', 'Branding', 'Other'];

    const handleCloseModal = useCallback(() => {
        setShowModal(false);
        setNewProject({ title: '', description: '', category: 'Poster' });
    }, []);

    const fetchProjects = useCallback(async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/projects`, { 
                headers: { token } 
            });
            if (data.success) {
                setProjects(data.projects);
            } else {
                toast.error(data.message || "Failed to load projects");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load projects");
        } finally {
            setLoading(false);
        }
    }, [backendUrl, token]);

    useEffect(() => {
        if (token) fetchProjects();
        else setLoading(false);
    }, [token, fetchProjects]);

    // --- CREATE PROJECT HANDLER ---
    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (!newProject.title.trim()) return toast.error("Please enter a project title");

        setSubmitting(true);
        try {
            const { data } = await axios.post(`${backendUrl}/api/projects`, newProject, { 
                headers: { token } 
            });
            if (data.success) {
                toast.success("Project Created Successfully!");
                handleCloseModal();
                fetchProjects();
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setSubmitting(false);
        }
    };

    // --- CONFIRM & EXECUTE DELETE ---
    const confirmDeleteProject = async () => {
        if (!deleteProjectId) return;

        setDeleting(true);
        try {
            const { data } = await axios.delete(`${backendUrl}/api/projects/${deleteProjectId}`, {
                headers: { token }
            });

            if (data.success) {
                toast.success("Project deleted successfully!");
                setProjects(prev => prev.filter(proj => proj._id !== deleteProjectId));
                setDeleteProjectId(null);
            } else {
                toast.error(data.message || "Failed to delete project");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete project");
        } finally {
            setDeleting(false);
        }
    };

    if (!user && !loading) {
        return (
            <div className="text-center mt-20 text-xl font-medium dark:text-white">
                Please login to view your projects.
            </div>
        );
    }

    return (
        <Motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-7xl mx-auto py-6 sm:py-10 px-4 min-h-[80vh]"
        >
            {/* Top Bar Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <button onClick={() => navigate('/')} className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                            &larr; Back to Home
                        </button>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">My Projects</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Manage and collaborate on your design workspace
                    </p>
                </div>
                <button
                    onClick={() => setShowModal(true)} 
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-full transition-all shadow-md shadow-blue-500/20 font-medium w-full sm:w-auto justify-center"
                >
                    <FolderPlus size={18} /> New Project
                </button>
            </div>

            {/* Grid Content */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {Array.from({ length: 8 }).map((_, idx) => (
                        <SkeletonCard key={idx} />
                    ))}
                </div>
            ) : projects.length === 0 ? (
                <Motion.div 
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 px-4 border-2 border-dashed dark:border-gray-700 rounded-2xl bg-gray-50/50 dark:bg-gray-800/30 text-center"
                >
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-full mb-4 text-blue-600 dark:text-blue-400">
                        <FolderOpen size={48} strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-1">No Projects Found</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-6">
                        You haven't created any projects yet. Start by creating your first design space.
                    </p>
                    <button 
                        onClick={() => setShowModal(true)}
                        className="bg-blue-600 text-white px-6 py-2.5 rounded-full hover:bg-blue-700 transition font-medium shadow-md"
                    >
                        Create First Project
                    </button>
                </Motion.div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {projects.map((proj) => {
                        // ⏱️ Formats Date + Time (e.g., "12 Oct 2024, 02:30 PM")
                        const formattedDateTime = proj.updatedAt || proj.createdAt
                            ? new Date(proj.updatedAt || proj.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true
                              })
                            : 'Recently';

                        return (
                            <Motion.div 
                                key={proj._id} 
                                whileHover={{ y: -4 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => navigate(`/project/${proj._id}`)}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md border border-gray-200 dark:border-gray-700 cursor-pointer overflow-hidden flex flex-col h-64 transition-all group relative"
                            >
                                <div className="h-32 bg-gray-100 dark:bg-gray-900 flex items-center justify-center border-b border-gray-100 dark:border-gray-700/60 overflow-hidden relative">
                                    {proj.coverImage ? (
                                        <img 
                                            src={proj.coverImage} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                                            alt={proj.title} 
                                        />
                                    ) : (
                                        <FolderOpen size={40} className="text-gray-300 dark:text-gray-600 group-hover:scale-110 transition-transform duration-300" />
                                    )}

                                    <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-full capitalize">
                                        {proj.category || 'General'}
                                    </span>

                                    {/* Delete Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDeleteProjectId(proj._id);
                                        }}
                                        title="Delete Project"
                                        className="absolute top-2 left-2 p-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 shadow-md backdrop-blur-sm flex items-center justify-center"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>

                                <div className="p-4 flex flex-col flex-1 justify-between">
                                    <div>
                                        <h3 className="font-semibold text-gray-800 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                            {proj.title}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                            {proj.description || 'No description provided.'}
                                        </p>
                                    </div>

                                    <div className="mt-auto pt-3 border-t border-gray-100 dark:border-gray-700/50 flex justify-between items-center text-xs text-gray-400">
                                        <span className="flex items-center gap-1 font-medium text-gray-600 dark:text-gray-300">
                                            <Users size={12} className="text-blue-500" /> 
                                            {(proj.collaborators?.length || 0) + 1} Member{(proj.collaborators?.length || 0) > 0 ? 's' : ''}
                                        </span>
                                        <span className="flex items-center gap-1 text-[11px]">
                                            <Calendar size={11} />
                                            {formattedDateTime}
                                        </span>
                                    </div>
                                </div>
                            </Motion.div>
                        );
                    })}
                </div>
            )}

            {/* --- 1. CREATE PROJECT MODAL --- */}
            <AnimatePresence>
                {showModal && (
                    <Motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
                    >
                        <Motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white dark:bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border dark:border-gray-700 relative"
                        >
                            <div className="flex justify-between items-center mb-5">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create New Project</h2>
                                <button 
                                    onClick={handleCloseModal}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-lg transition"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                                        Project Title <span className="text-red-500">*</span>
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. Gaming Poster Design" 
                                        required 
                                        value={newProject.title} 
                                        onChange={e => setNewProject({...newProject, title: e.target.value})} 
                                        className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:border-blue-500 text-sm transition" 
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                                        Category
                                    </label>
                                    <select 
                                        value={newProject.category} 
                                        onChange={e => setNewProject({...newProject, category: e.target.value})}
                                        className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:border-blue-500 text-sm transition cursor-pointer"
                                    >
                                        {CATEGORIES.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                                        Description (Optional)
                                    </label>
                                    <textarea 
                                        placeholder="Brief details about this project..." 
                                        value={newProject.description} 
                                        onChange={e => setNewProject({...newProject, description: e.target.value})} 
                                        className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:border-blue-500 text-sm resize-none h-20 transition" 
                                    />
                                </div>

                                <div className="flex justify-end gap-3 mt-3">
                                    <button 
                                        type="button" 
                                        onClick={handleCloseModal} 
                                        disabled={submitting}
                                        className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={submitting}
                                        className="px-5 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-medium flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" /> Creating...
                                            </>
                                        ) : (
                                            "Create Project"
                                        )}
                                    </button>
                                </div>
                            </form>
                        </Motion.div>
                    </Motion.div>
                )}
            </AnimatePresence>

            {/* --- 2. CUSTOM DELETE CONFIRMATION MODAL --- */}
            <AnimatePresence>
                {deleteProjectId && (
                    <Motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={(e) => e.target === e.currentTarget && !deleting && setDeleteProjectId(null)}
                    >
                        <Motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white dark:bg-gray-800 p-6 rounded-2xl w-full max-w-sm shadow-2xl border dark:border-gray-700 text-center relative"
                        >
                            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle size={24} />
                            </div>

                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Project?</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
                                Are you sure you want to delete this project? This action cannot be undone.
                            </p>

                            <div className="flex gap-3 justify-center">
                                <button 
                                    type="button" 
                                    onClick={() => setDeleteProjectId(null)} 
                                    disabled={deleting}
                                    className="w-full py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition font-medium"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="button" 
                                    onClick={confirmDeleteProject} 
                                    disabled={deleting}
                                    className="w-full py-2.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded-xl transition font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {deleting ? <Loader2 size={16} className="animate-spin" /> : "Delete"}
                                </button>
                            </div>
                        </Motion.div>
                    </Motion.div>
                )}
            </AnimatePresence>
        </Motion.div>
    );
};

export default Projects;