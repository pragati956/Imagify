import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ArrowLeft, Image as ImageIcon, History, Users, Activity, Sparkles, Download } from 'lucide-react';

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

    useEffect(() => {
        if (token) fetchWorkspaceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token, id]);

    const fetchWorkspaceData = async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/projects/${id}`, { headers: { token } });
            if (data.success) {
                setProject(data.project);
                setAssets(data.assets);
                setPrompts(data.prompts);
                setActivities(data.activity);
            }
        } catch (error) {
            toast.error("Failed to load workspace");
        }
    };

    const handleGenerate = async () => {
        if (!newPrompt.trim()) return;
        setIsGenerating(true);
        // generateImage(prompt, referenceImage, roomId, projectId)
        const result = await generateImage(newPrompt, null, null, id);
        if (result) {
            toast.success("Added to project!");
            setNewPrompt('');
            fetchWorkspaceData(); // Refresh all logs
        }
        setIsGenerating(false);
    };

    const handleAddMember = async (e) => {
        e.preventDefault();

        if (!memberEmail.trim()) {
            toast.error('Enter a member email');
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

    const ownerId = String(project?.owner?._id || project?.owner || '');
    const currentUserId = String(user?._id || '');
    const isOwner = ownerId && currentUserId && ownerId === currentUserId;

    if (!project) return <div className="p-10 text-center dark:text-white">Loading Workspace...</div>;

    return (
        <div className="max-w-7xl mx-auto py-6 px-4 flex flex-col lg:flex-row gap-6 min-h-[85vh]">
            
            {/* Left Sidebar */}
            <div className="w-full lg:w-64 flex flex-col gap-2">
                <button onClick={() => navigate('/projects')} className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
                    <ArrowLeft size={16} /> Back to Projects
                </button>
                <h2 className="text-xl font-bold dark:text-white mb-6 px-2">{project.title}</h2>
                
                {['Images', 'Prompt History', 'Members', 'Activity'].map(tab => (
                    <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-3 ${activeTab === tab ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                    >
                        {tab === 'Images' && <ImageIcon size={18}/>}
                        {tab === 'Prompt History' && <History size={18}/>}
                        {tab === 'Members' && <Users size={18}/>}
                        {tab === 'Activity' && <Activity size={18}/>}
                        {tab}
                    </button>
                ))}
            </div>

            {/* Main Area */}
            <div className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-6 flex flex-col">
                {activeTab === 'Images' && (
                    <>
                        <div className="flex gap-4 mb-8">
                            <textarea 
                                value={newPrompt}
                                onChange={(e) => setNewPrompt(e.target.value)}
                                placeholder="What do you want to add to this project?" 
                                className="flex-1 border dark:border-gray-600 dark:bg-gray-900 dark:text-white rounded-xl p-4 resize-none outline-none focus:ring-2 focus:ring-blue-500/50"
                            />
                            <button disabled={!newPrompt.trim() || isGenerating} onClick={handleGenerate} className="bg-blue-600 text-white px-6 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                                {isGenerating ? "Generating..." : <><Sparkles size={18}/> Generate</>}
                            </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto">
                            {assets.map(asset => (
                                <div key={asset._id} className="relative group rounded-xl overflow-hidden border dark:border-gray-700 aspect-square">
                                    <img src={asset.imageUrl} className="w-full h-full object-cover" alt="Asset" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                        <p className="text-white text-xs line-clamp-2 mb-2">{asset.prompt}</p>
                                        <a href={asset.imageUrl} download className="bg-white/20 hover:bg-white/40 text-white w-fit p-2 rounded-lg backdrop-blur-sm"><Download size={16}/></a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {activeTab === 'Prompt History' && (
                    <div className="space-y-4 overflow-y-auto">
                        {prompts.map(p => (
                            <div key={p._id} className="p-4 border dark:border-gray-700 rounded-xl">
                                <p className="text-sm dark:text-white font-medium">{p.enhancedPrompt || p.prompt}</p>
                                <div className="flex justify-between items-center mt-3 text-xs text-gray-500">
                                    <span>By {p.createdBy}</span>
                                    <button onClick={() => {setNewPrompt(p.prompt); setActiveTab('Images');}} className="text-blue-500 hover:underline">Generate Again</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'Activity' && (
                    <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                        {activities.map(act => (
                            <div key={act._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 dark:bg-gray-700 dark:border-gray-800">
                                    <Activity size={16}/>
                                </div>
                                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-slate-200 bg-white shadow-sm dark:bg-gray-800 dark:border-gray-700">
                                    <div className="flex items-center justify-between space-x-2 mb-1">
                                        <div className="font-bold text-slate-900 dark:text-white text-sm">{act.user}</div>
                                        <time className="font-caveat font-medium text-indigo-500">{new Date(act.timestamp).toLocaleTimeString()}</time>
                                    </div>
                                    <div className="text-slate-500 dark:text-slate-400 text-sm">{act.action}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'Members' && (
                    <div className="space-y-4 overflow-y-auto">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-lg font-semibold dark:text-white">Workspace Members</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">People with access to this project.</p>
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                {1 + (project.collaborators?.length || 0)} total
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="p-4 flex items-center gap-4 border dark:border-gray-700 rounded-xl bg-blue-50/40 dark:bg-blue-900/10">
                                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                    {(project.owner?.name || 'O').charAt(0)}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold dark:text-white truncate">{project.owner?.name || 'Owner'}</p>
                                    <p className="text-xs text-gray-500 truncate">{project.owner?.email || 'Project owner'}</p>
                                </div>
                                <span className="text-xs font-semibold text-blue-600 dark:text-blue-300">Owner</span>
                            </div>

                            {(project.collaborators || []).length > 0 ? (
                                project.collaborators.map((member) => (
                                    <div key={member._id || member.user?._id || member.user} className="p-4 flex items-center gap-4 border dark:border-gray-700 rounded-xl">
                                        <div className="w-10 h-10 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center font-bold dark:bg-gray-700 dark:text-gray-200">
                                            {(member.user?.name || member.user?.email || 'M').charAt(0)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold dark:text-white truncate">{member.user?.name || member.user?.email || 'Collaborator'}</p>
                                            <p className="text-xs text-gray-500 truncate">{member.user?.email || 'Shared access'}</p>
                                        </div>
                                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{member.role || 'Viewer'}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 border dark:border-gray-700 rounded-xl text-sm text-gray-500 dark:text-gray-400">
                                    No collaborators yet.
                                </div>
                            )}
                        </div>

                        {isOwner && (
                            <form onSubmit={handleAddMember} className="p-4 border dark:border-gray-700 rounded-xl space-y-3">
                                <div>
                                    <h4 className="font-semibold dark:text-white">Invite a member</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Only the project owner can add collaborators.</p>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr,140px] gap-3">
                                    <input
                                        type="email"
                                        value={memberEmail}
                                        onChange={(e) => setMemberEmail(e.target.value)}
                                        placeholder="member@example.com"
                                        className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 dark:text-white outline-none focus:border-blue-500"
                                    />
                                    <select
                                        value={memberRole}
                                        onChange={(e) => setMemberRole(e.target.value)}
                                        className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 dark:text-white outline-none focus:border-blue-500"
                                    >
                                        <option value="Editor">Editor</option>
                                        <option value="Viewer">Viewer</option>
                                    </select>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isInviting}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isInviting ? 'Adding...' : 'Add Member'}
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