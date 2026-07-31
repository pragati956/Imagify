import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
    ArrowLeft, 
    Image as ImageIcon, 
    History, 
    Users, 
    Activity, 
    Sparkles, 
    Download, 
    UserPlus, 
    Clock, 
    AlertCircle, 
    Loader2 
} from 'lucide-react';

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
    const [memberRole, setMemberRole] = useState('Editor');
    const [isInviting, setIsInviting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState(null);

    const fetchWorkspaceData = useCallback(async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/projects/${id}`, { 
                headers: { token } 
            });
            if (data.success) {
                setProject(data.project);
                setAssets(data.assets || []);
                setPrompts(data.prompts || []);
                setActivities(data.activity || []);
            } else {
                toast.error(data.message || "Failed to load workspace");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to load workspace");
        } finally {
            setIsLoading(false);
        }
    }, [backendUrl, id, token]);

    useEffect(() => {
        if (token && id) {
            fetchWorkspaceData();
        }
    }, [token, id, fetchWorkspaceData]);

    const handleGenerate = async () => {
        if (!newPrompt.trim() || isGenerating) return;
        setIsGenerating(true);
        try {
            const result = await generateImage(newPrompt, null, null, id);
            if (result) {
                toast.success("Added to project!");
                setNewPrompt('');
                await fetchWorkspaceData();
            }
        } catch (err) {
            toast.error("Generation failed. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        if (!memberEmail.trim()) {
            toast.error('Enter a valid email address');
            return;
        }

        setIsInviting(true);
        try {
            const { data } = await axios.post(
                `${backendUrl}/api/projects/${id}/members`,
                { email: memberEmail.trim(), role: memberRole },
                { headers: { token } }
            );

            if (data.success) {
                toast.success(data.message || 'Member added');
                setMemberEmail('');
                setMemberRole('Editor');
                fetchWorkspaceData();
            } else {
                toast.error(data.message || 'Failed to add member');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message || 'Failed to add member');
        } finally {
            setIsInviting(false);
        }
    };

    // Helper to safely trigger cross-origin downloads
    const handleDownload = async (imageUrl, assetId) => {
        setDownloadingId(assetId);
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `project-asset-${assetId || Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
        } catch (error) {
            // Fallback to opening image in new tab if CORS prevents direct blob fetch
            window.open(imageUrl, '_blank');
        } finally {
            setDownloadingId(null);
        }
    };

    const ownerId = String(project?.owner?._id || project?.owner || '');
    const currentUserId = String(user?._id || '');
    const isOwner = ownerId && currentUserId && ownerId === currentUserId;

    const navTabs = [
        { name: 'Images', icon: ImageIcon },
        { name: 'Prompt History', icon: History },
        { name: 'Members', icon: Users },
        { name: 'Activity', icon: Activity },
    ];

    // Skeleton Loader Component for Initial Load
    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto py-8 px-4 flex flex-col items-center justify-center min-h-[70vh] gap-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Loading Workspace...</p>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="max-w-7xl mx-auto py-12 px-4 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Workspace Not Found</h3>
                <p className="text-sm text-gray-500 mt-1 mb-6">The project you are looking for doesn't exist or you lack access permissions.</p>
                <button 
                    onClick={() => navigate('/projects')} 
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                    <ArrowLeft size={16} /> Return to Projects
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 flex flex-col lg:flex-row gap-6 min-h-[85vh]">
            
            {/* Sidebar / Navigation Tabs */}
            <div className="w-full lg:w-64 flex flex-col shrink-0">
                {/* Back Link */}
                <button 
                    type="button"
                    onClick={() => navigate('/projects')} 
                    className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition w-fit"
                >
                    <ArrowLeft size={16} /> Back to Projects
                </button>

                {/* Project Title */}
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 lg:mb-6 px-1 truncate" title={project.title}>
                    {project.title}
                </h2>
                
                {/* Scrollable Navigation on Mobile, Vertical Stack on Desktop */}
                <div className="flex lg:flex-col gap-1 sm:gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none border-b border-gray-200 dark:border-gray-800 lg:border-b-0">
                    {navTabs.map(({ name, icon: Icon }) => (
                        <button 
                            key={name}
                            type="button"
                            onClick={() => setActiveTab(name)}
                            className={`whitespace-nowrap px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all flex items-center gap-2.5 shrink-0 ${
                                activeTab === name 
                                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 font-semibold shadow-sm' 
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60'
                            }`}
                        >
                            <Icon size={18} className="shrink-0" />
                            <span>{name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Workspace Area */}
            <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-4 sm:p-6 flex flex-col min-w-0">
                
                {/* TAB 1: IMAGES / GENERATION */}
                {activeTab === 'Images' && (
                    <div className="flex flex-col h-full">
                        {/* Prompt Input Box */}
                        <div className="flex flex-col sm:flex-row gap-3 mb-6 sm:mb-8">
                            <textarea 
                                value={newPrompt}
                                onChange={(e) => setNewPrompt(e.target.value)}
                                placeholder="What do you want to create for this project?" 
                                rows={2}
                                className="flex-1 border border-gray-300 dark:border-gray-700 dark:bg-gray-950 dark:text-white rounded-xl p-3.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition resize-none"
                            />
                            <button 
                                type="button"
                                disabled={!newPrompt.trim() || isGenerating} 
                                onClick={handleGenerate} 
                                className="bg-blue-600 text-white px-6 py-3 sm:py-0 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition shrink-0 text-sm"
                            >
                                {isGenerating ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        <span>Generating...</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={18} />
                                        <span>Generate</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Image Gallery Grid */}
                        {assets.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 overflow-y-auto max-h-[65vh] pr-1">
                                {assets.map((asset, idx) => (
                                    <div 
                                        key={asset._id || idx} 
                                        className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 aspect-square shadow-sm"
                                    >
                                        <img 
                                            src={asset.imageUrl} 
                                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                                            alt={asset.prompt || "Project Asset"} 
                                            loading="lazy"
                                        />
                                        
                                        {/* Action Overlay: Always partially visible on mobile, hover effect on desktop */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent md:opacity-0 md:group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                            <p className="text-white text-xs line-clamp-2 mb-2 font-light drop-shadow-sm">
                                                {asset.prompt}
                                            </p>
                                            <button 
                                                type="button"
                                                onClick={() => handleDownload(asset.imageUrl, asset._id)} 
                                                disabled={downloadingId === asset._id}
                                                aria-label="Download asset"
                                                className="bg-white/20 hover:bg-white/40 active:scale-95 text-white w-fit p-2 rounded-lg backdrop-blur-md transition flex items-center justify-center"
                                            >
                                                {downloadingId === asset._id ? (
                                                    <Loader2 size={16} className="animate-spin" />
                                                ) : (
                                                    <Download size={16} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl my-auto">
                                <ImageIcon className="w-12 h-12 text-gray-400 mb-2 stroke-1" />
                                <p className="text-gray-700 dark:text-gray-300 font-medium text-sm">No assets generated yet</p>
                                <p className="text-gray-500 dark:text-gray-500 text-xs mt-1 max-w-xs">Enter a prompt above to create your first visual asset for this project.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 2: PROMPT HISTORY */}
                {activeTab === 'Prompt History' && (
                    <div className="space-y-3 overflow-y-auto max-h-[70vh] pr-1">
                        {prompts.length > 0 ? (
                            prompts.map((p, index) => (
                                <div 
                                    key={p._id || index} 
                                    className="p-4 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50/50 dark:bg-gray-950/50 hover:border-gray-300 dark:hover:border-gray-700 transition"
                                >
                                    <p className="text-xs sm:text-sm dark:text-white font-medium leading-relaxed">
                                        {p.enhancedPrompt || p.prompt}
                                    </p>
                                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-gray-200/60 dark:border-gray-800/60 text-xs text-gray-500 dark:text-gray-400">
                                        <span className="truncate">Created by: <strong className="text-gray-700 dark:text-gray-300">{p.createdBy || 'Unknown'}</strong></span>
                                        <button 
                                            type="button"
                                            onClick={() => {
                                                setNewPrompt(p.prompt); 
                                                setActiveTab('Images');
                                            }} 
                                            className="text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
                                        >
                                            <Sparkles size={14} /> Reuse Prompt
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center text-gray-500 border border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                                <History className="w-10 h-10 mx-auto text-gray-400 mb-2 stroke-1" />
                                <p className="text-sm font-medium">No prompt history found.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: ACTIVITY FEED */}
                {activeTab === 'Activity' && (
                    <div className="overflow-y-auto max-h-[70vh] pr-1">
                        {activities.length > 0 ? (
                            <div className="space-y-4 relative before:absolute before:left-4 sm:before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-800">
                                {activities.map((act, idx) => (
                                    <div key={act._id || idx} className="relative flex items-start gap-4 pl-1">
                                        <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-white dark:border-gray-900 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-sm shrink-0 z-10">
                                            <Activity size={16} />
                                        </div>
                                        <div className="flex-1 p-3.5 sm:p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <span className="font-semibold text-gray-900 dark:text-white text-xs sm:text-sm">
                                                    {act.user || 'Collaborator'}
                                                </span>
                                                <time className="text-[11px] text-gray-400 flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {act.timestamp ? new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                                                </time>
                                            </div>
                                            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm leading-relaxed">
                                                {act.action}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-gray-500 border border-dashed border-gray-200 dark:border-gray-800 rounded-xl">
                                <Activity className="w-10 h-10 mx-auto text-gray-400 mb-2 stroke-1" />
                                <p className="text-sm font-medium">No activity recorded yet.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 4: MEMBERS & COLLABORATORS */}
                {activeTab === 'Members' && (
                    <div className="space-y-6 overflow-y-auto max-h-[70vh] pr-1">
                        <div className="flex items-center justify-between gap-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                            <div>
                                <h3 className="text-base sm:text-lg font-semibold dark:text-white">Workspace Members</h3>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">People with access to collaborate on this project.</p>
                            </div>
                            <span className="px-2.5 py-1 text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full shrink-0">
                                {1 + (project.collaborators?.length || 0)} members
                            </span>
                        </div>

                        {/* List of Members */}
                        <div className="space-y-3">
                            {/* Owner */}
                            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 border border-blue-200 dark:border-blue-900/50 rounded-xl bg-blue-50/30 dark:bg-blue-950/20">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                                        {(project.owner?.name || 'O').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-xs sm:text-sm dark:text-white truncate">{project.owner?.name || 'Owner'}</p>
                                        <p className="text-xs text-gray-500 truncate">{project.owner?.email || 'Project Owner'}</p>
                                    </div>
                                </div>
                                <span className="text-xs font-semibold px-2.5 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 rounded-md shrink-0">
                                    Owner
                                </span>
                            </div>

                            {/* Collaborators */}
                            {(project.collaborators || []).map((member, idx) => {
                                const initial = (member.user?.name || member.user?.email || 'M').charAt(0).toUpperCase();
                                return (
                                    <div key={member._id || member.user?._id || idx} className="p-3.5 sm:p-4 flex items-center justify-between gap-3 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50/50 dark:bg-gray-950/50">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold text-xs sm:text-sm dark:text-white truncate">
                                                    {member.user?.name || member.user?.email || 'Collaborator'}
                                                </p>
                                                <p className="text-xs text-gray-500 truncate">{member.user?.email || 'Shared User'}</p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400 px-2.5 py-1 bg-gray-200/60 dark:bg-gray-800/60 rounded-md shrink-0">
                                            {member.role || 'Viewer'}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Invite Form (Owner Only) */}
                        {isOwner && (
                            <form onSubmit={handleAddMember} className="p-4 sm:p-5 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50/80 dark:bg-gray-950/80 space-y-3 mt-4">
                                <div>
                                    <h4 className="text-xs sm:text-sm font-semibold dark:text-white flex items-center gap-2">
                                        <UserPlus size={16} /> Invite New Member
                                    </h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">As owner, you can invite team members to this project workspace.</p>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr,120px] gap-2.5">
                                    <input
                                        type="email"
                                        required
                                        value={memberEmail}
                                        onChange={(e) => setMemberEmail(e.target.value)}
                                        placeholder="colleague@example.com"
                                        className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-xs sm:text-sm dark:bg-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                                    />
                                    <select
                                        value={memberRole}
                                        onChange={(e) => setMemberRole(e.target.value)}
                                        className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-xs sm:text-sm dark:bg-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                                    >
                                        <option value="Editor">Editor</option>
                                        <option value="Viewer">Viewer</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isInviting || !memberEmail.trim()}
                                    className="bg-blue-600 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition w-full sm:w-auto flex items-center justify-center gap-2"
                                >
                                    {isInviting ? (
                                        <>
                                            <Loader2 size={16} className="animate-spin" />
                                            <span>Adding...</span>
                                        </>
                                    ) : (
                                        'Add Member'
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectWorkspace;