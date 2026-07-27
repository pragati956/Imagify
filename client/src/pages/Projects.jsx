import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { motion as Motion } from 'motion/react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FolderPlus, Users, Image as ImageIcon, FolderOpen } from 'lucide-react';
import { toast } from 'react-toastify';

const Projects = () => {
    const { backendUrl, token, user } = useContext(AppContext);
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newProject, setNewProject] = useState({ title: '', description: '', category: 'Poster' });

    useEffect(() => {
        if (token) fetchProjects();
    }, [token]);

    const fetchProjects = async () => {
        try {
            const { data } = await axios.get(`${backendUrl}/api/projects`, { headers: { token } });
            if (data.success) setProjects(data.projects);
        } catch (error) {
            toast.error("Failed to load projects");
        }
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post(`${backendUrl}/api/projects`, newProject, { headers: { token } });
            if (data.success) {
                toast.success("Project Created!");
                setShowModal(false);
                fetchProjects();
            }
        } catch (error) {
            toast.error(error.message);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-7xl mx-auto py-10 px-4 min-h-[80vh]">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-bold dark:text-white">My Projects</h1>
                <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-full hover:bg-blue-700 transition">
                    <FolderPlus size={18} /> New Project
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {projects.map(proj => (
                    <Motion.div 
                        key={proj._id} 
                        whileHover={{ scale: 1.02 }}
                        onClick={() => navigate(`/project/${proj._id}`)}
                        className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer overflow-hidden flex flex-col h-64"
                    >
                        <div className="h-32 bg-gray-100 dark:bg-gray-900 flex items-center justify-center border-b dark:border-gray-700">
                            {proj.coverImage ? (
                                <img src={proj.coverImage} className="w-full h-full object-cover" alt="Cover" />
                            ) : (
                                <FolderOpen size={40} className="text-gray-300 dark:text-gray-600" />
                            )}
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                            <h3 className="font-semibold text-gray-800 dark:text-white truncate">{proj.title}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{proj.category}</p>
                            <div className="mt-auto flex justify-between items-center text-xs text-gray-400">
                                <span className="flex items-center gap-1"><Users size={12}/> {(proj.collaborators?.length || 0) + 1}</span>
                                <span>{new Date(proj.updatedAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </Motion.div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4 dark:text-white">Create New Project</h2>
                        <form onSubmit={handleCreateProject} className="flex flex-col gap-4">
                            <input type="text" placeholder="Project Name (e.g. Gaming Poster)" required value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 dark:text-white outline-none focus:border-blue-500" />
                            <textarea placeholder="Description" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full border dark:border-gray-700 rounded-lg p-3 dark:bg-gray-900 dark:text-white outline-none focus:border-blue-500 resize-none h-24" />
                            <div className="flex justify-end gap-3 mt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
export default Projects;