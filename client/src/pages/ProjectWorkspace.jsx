import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { 
    Home, FolderOpen, Image as ImageIcon, History, Users, 
    Activity, Sparkles, Download, UserPlus, AlertCircle, 
    Loader2, Shield, LogOut, Trash2, X, AlertTriangle, Calendar,
    MessageSquare, ChevronUp, Minimize2
} from 'lucide-react';
import { io } from 'socket.io-client';
import Chatbox from '../components/common/Chatbox';

const ProjectWorkspace = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { backendUrl, token, generateImage, user } = useContext(AppContext);
    
    const [project, setProject] = useState(null);
    const [assets, setAssets] = useState([]);
    const [prompts, setPrompts] = useState([]);
    const [activities, setActivities] = useState([]);
    const [activeTab, setActiveTab] = useState('Images');
    
    const [newPrompt, setNewPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [memberEmail, setMemberEmail] = useState('');
    const [memberRole, setMemberRole] = useState('Viewer');
    const [isInviting, setIsInviting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // --- Fold / Unfold Chat State ---
    const [isChatFolded, setIsChatFolded] = useState(false);

    const socketRef = useRef(null);

    // --- State for Reconfirmation Modal ---
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        title: '',
        message: '',
        icon: null,
        confirmText: '',
        onConfirm: null,
        loading: false
    });

    const closeConfirmModal = () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false, onConfirm: null, loading: false }));
    };

    // Helper to format date strings smoothly
    const formatDate = (dateString) => {
        if (!dateString) return null;
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const fetchWorkspaceData = useCallback(async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/projects/${id}`, { headers: { token } });
            if (data.success) {
                setProject(data.project);
                setAssets(data.assets || []);
                setPrompts(data.prompts || []);
                setActivities(data.activity || []);
            } else {
                toast.error(data.message || "Failed to load workspace");
                navigate('/projects');
            }
        } catch (error) {
            toast.error("Error fetching project details");
            navigate('/projects');
        } finally {
            setIsLoading(false);
        }
    }, [backendUrl, id, token, navigate]);

    useEffect(() => {
        if (!token || !id) return;

        fetchWorkspaceData();

        // Connect to Project Workspace Socket
        socketRef.current = io(backendUrl, { auth: { token } });
        socketRef.current.emit("join_project_workspace", { projectId: id });

        return () => {
            if (socketRef.current) {
                socketRef.current.emit("leave_project_workspace", { projectId: id });
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [token, id, fetchWorkspaceData, backendUrl]);

    // Close modal on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && confirmModal.isOpen) closeConfirmModal();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [confirmModal.isOpen]);

    // Handle Image Generation
    const handleGenerate = async () => {
        if (!newPrompt.trim() || isGenerating) return;
        setIsGenerating(true);
        const result = await generateImage(newPrompt, null, null, id);
        if (result) {
            toast.success("Added to project!");
            setNewPrompt('');
            await fetchWorkspaceData();
        }
        setIsGenerating(false);
    };

    // Invite Member (Owner & Editor)
    const handleAddMember = async (e) => {
        e.preventDefault();
        if (!memberEmail.trim()) return toast.error('Enter a valid email address');
        setIsInviting(true);
        try {
            const { data } = await axios.post(`${backendUrl}/api/projects/${id}/invite`, 
                { email: memberEmail.trim(), role: memberRole }, 
                { headers: { token } }
            );
            if (data.success) {
                toast.success(data.message);
                setMemberEmail('');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send invite');
        } finally {
            setIsInviting(false);
        }
    };

    // Change Role (Owner Only)
    const handleRoleChange = async (memberId, newRole) => {
        try {
            const { data } = await axios.patch(`${backendUrl}/api/projects/${id}/members/${memberId}/role`, 
                { role: newRole }, 
                { headers: { token } }
            );
            if (data.success) fetchWorkspaceData();
        } catch (error) {
            toast.error("Failed to update role");
        }
    };

    // --- Executional API Functions for Modal ---

    const executeRemoveMember = async (memberId) => {
        setConfirmModal(prev => ({ ...prev, loading: true }));
        try {
            const { data } = await axios.delete(`${backendUrl}/api/projects/${id}/members/${memberId}`, { headers: { token } });
            if (data.success) {
                toast.success("Member removed");
                fetchWorkspaceData();
                closeConfirmModal();
            }
        } catch (error) {
            toast.error("Failed to remove member");
            setConfirmModal(prev => ({ ...prev, loading: false }));
        }
    };

    const executeLeaveProject = async () => {
        setConfirmModal(prev => ({ ...prev, loading: true }));
        try {
            const { data } = await axios.delete(`${backendUrl}/api/projects/${id}/leave`, { headers: { token } });
            if (data.success) {
                toast.success("You left the project");
                navigate('/projects');
                closeConfirmModal();
            }
        } catch (error) {
            toast.error("Failed to leave project");
            setConfirmModal(prev => ({ ...prev, loading: false }));
        }
    };

    const executeDeleteProject = async () => {
        setConfirmModal(prev => ({ ...prev, loading: true }));
        try {
            const { data } = await axios.delete(`${backendUrl}/api/projects/${id}`, { headers: { token } });
            if (data.success) {
                toast.success(data.message || "Project deleted successfully");
                navigate('/projects');
                closeConfirmModal();
            } else {
                toast.error(data.message);
                setConfirmModal(prev => ({ ...prev, loading: false }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete project");
            setConfirmModal(prev => ({ ...prev, loading: false }));
        }
    };

    // --- Triggers for Modal ---

    const requestRemoveMember = (memberId, memberName) => {
        setConfirmModal({
            isOpen: true,
            title: 'Remove Member?',
            message: `Are you sure you want to remove ${memberName} from the project? They will lose all access immediately.`,
            icon: <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />,
            confirmText: 'Remove Member',
            onConfirm: () => executeRemoveMember(memberId),
            loading: false
        });
    };

    const requestLeaveProject = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Leave Project?',
            message: 'Are you sure you want to leave this project? You will lose access immediately and will need to be re-invited to rejoin.',
            icon: <LogOut className="w-6 h-6 text-orange-600 dark:text-orange-400" />,
            confirmText: 'Leave Project',
            onConfirm: executeLeaveProject,
            loading: false
        });
    };

    const requestDeleteProject = () => {
        setConfirmModal({
            isOpen: true,
            title: 'Permanently Delete Project?',
            message: 'This action cannot be undone. This will permanently delete the project, all generated assets, prompt history, and chat messages.',
            icon: <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />,
            confirmText: 'Delete Permanently',
            onConfirm: executeDeleteProject,
            loading: false
        });
    };

    if (isLoading) return <div className="max-w-7xl mx-auto py-8 px-4 flex flex-col items-center justify-center min-h-[70vh]"><Loader2 className="w-10 h-10 text-blue-600 animate-spin" /></div>;
    if (!project) return null;

    const currentUserId = String(user?._id || '');
    const isOwner = String(project.owner?._id || '') === currentUserId;
    const isEditor = project.collaborators?.some(c => String(c.user?._id || '') === currentUserId && c.role === 'Editor');
    const canGenerate = isOwner || isEditor;

    return (
        <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 flex flex-col lg:flex-row gap-6 min-h-[85vh]">
            
            {/* Sidebar / Navigation Tabs */}
            <div className="w-full lg:w-64 flex flex-col shrink-0">
                
                {/* TOP NAVIGATION */}
                <div className="flex flex-col gap-2 mb-6 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl border border-gray-200 dark:border-gray-700">
                    <button onClick={() => navigate('/')} className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition w-fit">
                        <Home size={16} /> Home Page
                    </button>
                    <button onClick={() => navigate('/projects')} className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition w-fit">
                        <FolderOpen size={16} /> My Projects
                    </button>
                </div>

                {/* PROJECT TITLE & HEADER */}
                <div className="flex items-center justify-between mb-4 lg:mb-6 px-1">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">{project.title}</h2>
                    {isOwner && (
                        <button onClick={requestDeleteProject} title="Delete Project" className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 p-2 rounded-lg transition">
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
                
                {/* TABS */}
                <div className="flex lg:flex-col gap-1 sm:gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
                    {[{name: 'Images', icon: ImageIcon}, {name: 'Prompt History', icon: History}, {name: 'Members', icon: Users}, {name: 'Activity', icon: Activity}].map(({ name, icon: Icon }) => (
                        <button 
                            key={name} onClick={() => setActiveTab(name)}
                            className={`whitespace-nowrap px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2.5 shrink-0 ${activeTab === name ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 shadow-sm' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60'}`}
                        >
                            <Icon size={18} /> <span>{name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Workspace Area */}
            <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-4 sm:p-6 flex flex-col min-w-0">
                
                {/* TAB: IMAGES */}
                {activeTab === 'Images' && (
                    <div className="flex flex-col h-full">
                        {canGenerate ? (
                            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                                <textarea value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)} placeholder="What do you want to create for this project?" className="flex-1 border dark:border-gray-700 dark:bg-gray-950 dark:text-white rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/40 resize-none h-20"/>
                                <button disabled={!newPrompt.trim() || isGenerating} onClick={handleGenerate} className="bg-blue-600 text-white px-6 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2">
                                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />} Generate
                                </button>
                            </div>
                        ) : (
                            <div className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300 rounded-xl text-sm flex items-center gap-2">
                                <AlertCircle size={16} /> You have Viewer access. You cannot generate images in this project.
                            </div>
                        )}
                        
                        {assets.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto pr-1">
                                {assets.map(asset => (
                                    <div key={asset._id} className="relative group rounded-xl overflow-hidden border dark:border-gray-800 bg-gray-50 dark:bg-gray-950 aspect-square shadow-sm">
                                        <img src={asset.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="" loading="lazy" />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2 text-white text-[10px]">
                                            <p className="line-clamp-2 mb-2">{asset.prompt}</p>
                                            <a href={asset.imageUrl} download className="bg-white/20 p-2 rounded-md w-fit"><Download size={14}/></a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 italic text-center my-auto py-10">No assets generated yet</p>
                        )}
                    </div>
                )}

                {/* TAB: PROMPT HISTORY */}
                {activeTab === 'Prompt History' && (
                    <div className="space-y-4 overflow-y-auto max-h-[70vh] pr-1">
                        {prompts.length > 0 ? (
                            prompts.map(p => (
                                <div key={p._id} className="p-4 border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-950">
                                    <p className="text-sm dark:text-white font-medium">{p.prompt}</p>
                                    <span className="text-[10px] text-gray-500 mt-2 block">{new Date(p.createdAt).toLocaleString()}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 italic text-center py-10">No prompt history found</p>
                        )}
                    </div>
                )}

                {/* TAB: MEMBERS */}
                {activeTab === 'Members' && (
                    <div className="space-y-6">
                        {(isOwner || isEditor) && (
                            <form onSubmit={handleAddMember} className="p-4 border dark:border-gray-700 rounded-xl bg-blue-50/50 dark:bg-blue-900/10">
                                <h3 className="text-sm font-semibold dark:text-white flex items-center gap-2 mb-3"><UserPlus size={16} className="text-blue-600"/> Send Join Request</h3>
                                <div className="flex flex-col sm:flex-row gap-2.5">
                                    <input type="email" required value={memberEmail} onChange={e => setMemberEmail(e.target.value)} placeholder="User's registered email" className="flex-1 border dark:border-gray-700 rounded-lg px-3 py-2 text-sm dark:bg-gray-900 dark:text-white outline-none focus:border-blue-500" />
                                    <select value={memberRole} onChange={e => setMemberRole(e.target.value)} className="border dark:border-gray-700 rounded-lg px-3 py-2 text-sm dark:bg-gray-900 dark:text-white outline-none">
                                        <option value="Editor">Editor</option>
                                        <option value="Viewer">Viewer</option>
                                    </select>
                                    <button type="submit" disabled={isInviting} className="bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">Invite</button>
                                </div>
                            </form>
                        )}

                        <div className="space-y-3">
                            {/* OWNER */}
                            <div className="p-3.5 flex items-center justify-between border dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold">O</div>
                                    <div>
                                        <p className="font-semibold text-sm dark:text-white">{project.owner?.name}</p>
                                        <p className="text-xs text-gray-500">{project.owner?.email}</p>
                                        {project.createdAt && (
                                            <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 flex items-center gap-1">
                                                <Calendar size={11} /> Joined {formatDate(project.createdAt)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/50 px-3 py-1 rounded-full flex items-center gap-1"><Shield size={12} /> Owner</span>
                            </div>

                            {/* COLLABORATORS */}
                            {project.collaborators?.map((collab) => {
                                const joinDate = collab.joinedAt || collab.createdAt || project.createdAt;
                                return (
                                    <div key={collab.user?._id || Math.random()} className="p-3.5 flex items-center justify-between border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                                                {collab.user?.name?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm dark:text-white">{collab.user?.name}</p>
                                                <p className="text-xs text-gray-500">{collab.user?.email}</p>
                                                {joinDate && (
                                                    <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 flex items-center gap-1">
                                                        <Calendar size={11} /> Joined {formatDate(joinDate)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3">
                                            {isOwner ? (
                                                <>
                                                    <select value={collab.role} onChange={(e) => handleRoleChange(collab.user._id, e.target.value)} className="text-xs border dark:border-gray-700 rounded p-1 dark:bg-gray-800 dark:text-white">
                                                        <option value="Editor">Editor</option>
                                                        <option value="Viewer">Viewer</option>
                                                    </select>
                                                    <button onClick={() => requestRemoveMember(collab.user._id, collab.user.name)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 p-1.5 rounded"><Trash2 size={14}/></button>
                                                </>
                                            ) : (
                                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-200 dark:bg-gray-700 px-2.5 py-1 rounded-md">{collab.role}</span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        {/* OWNER DELETE BUTTON / COLLABORATOR LEAVE BUTTON */}
                        {isOwner ? (
                            <button onClick={requestDeleteProject} className="mt-8 flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700 bg-red-50 dark:bg-red-950/40 px-4 py-2 rounded-lg transition mx-auto border border-red-200 dark:border-red-900/50">
                                <Trash2 size={16}/> Delete Project
                            </button>
                        ) : (
                            <button onClick={requestLeaveProject} className="mt-8 flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-900/10 px-4 py-2 rounded-lg transition mx-auto border border-red-100 dark:border-red-900/30">
                                <LogOut size={16}/> Leave Project
                            </button>
                        )}
                    </div>
                )}
                
                {/* TAB: ACTIVITY */}
                {activeTab === 'Activity' && (
                    <div className="space-y-3 overflow-y-auto max-h-[70vh] pr-1">
                        {activities.length > 0 ? (
                            activities.map(a => (
                                <div key={a._id || Math.random()} className="text-xs dark:text-gray-300 p-2.5 border-b dark:border-gray-800 flex justify-between items-center gap-4">
                                    <span><strong>{a.user}</strong>: {a.action}</span>
                                    <span className="text-[11px] text-gray-400 whitespace-nowrap">
                                        {new Date(a.createdAt || a.timestamp).toLocaleString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                            hour12: true
                                        })}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-400 italic text-center py-10">No recent activity</p>
                        )}
                    </div>
                )}
            </div>

            {/* LIVE WORKSPACE CHATBOX WITH FOLD/UNFOLD TOGGLE */}
            <div className="flex flex-col shrink-0 transition-all duration-300 w-full lg:w-80 xl:w-96">
                {isChatFolded ? (
                    <button 
                        onClick={() => setIsChatFolded(false)}
                        className="flex items-center gap-2.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-2xl shadow-lg font-medium text-sm transition-all self-start lg:self-auto border border-blue-500/30"
                    >
                        <MessageSquare size={18} />
                        <span>Workspace Chat</span>
                        <ChevronUp size={16} className="ml-1" />
                    </button>
                ) : (
                    <div className="relative flex flex-col h-[650px] min-h-[550px] lg:h-full rounded-2xl overflow-hidden">
                        {/* Fold Button properly positioned inside the blue header */}
                        <button
                            onClick={() => setIsChatFolded(true)}
                            title="Fold Chat"
                            className="absolute top-3.5 right-3.5 z-20 p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-all backdrop-blur-sm"
                        >
                            <Minimize2 size={16} />
                        </button>

                        <Chatbox 
                            socket={socketRef.current} 
                            roomIdentifier={id} 
                            isPersistent={true} 
                            user={user} 
                            backendUrl={backendUrl}
                            token={token}
                            mode="panel"
                        />
                    </div>
                )}
            </div>

            {/* --- RECONFIRMATION MODAL --- */}
            <AnimatePresence>
                {confirmModal.isOpen && (
                    <Motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
                        onClick={(e) => e.target === e.currentTarget && !confirmModal.loading && closeConfirmModal()}
                    >
                        <Motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white dark:bg-gray-800 p-6 rounded-2xl w-full max-w-md shadow-2xl border dark:border-gray-700 relative"
                        >
                            <div className="flex flex-col items-center text-center">
                                <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-950/50 flex items-center justify-center mb-4 border border-red-100 dark:border-red-900">
                                    {confirmModal.icon}
                                </div>
                                
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{confirmModal.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">{confirmModal.message}</p>
                                
                                <div className="flex gap-3 w-full">
                                    <button 
                                        onClick={closeConfirmModal}
                                        disabled={confirmModal.loading}
                                        className="flex-1 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700/50 transition disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={confirmModal.onConfirm}
                                        disabled={confirmModal.loading}
                                        className="flex-1 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition flex items-center justify-center gap-2 disabled:opacity-60"
                                    >
                                        {confirmModal.loading ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" /> Processing...
                                            </>
                                        ) : (
                                            confirmModal.confirmText
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button 
                                onClick={closeConfirmModal} 
                                disabled={confirmModal.loading}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>
                        </Motion.div>
                    </Motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProjectWorkspace;