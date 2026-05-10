import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, AlertCircle, Loader2, Sparkles, MessageSquarePlus } from 'lucide-react';
import { motion } from 'framer-motion';

const CreateTicket = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Technical',
        priority: 'Medium'
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.post('/tickets', formData);
            toast.success('Ticket created successfully');
            navigate('/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create ticket');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <motion.button 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 transition-all font-bold group"
            >
                <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:shadow-md transition-all">
                    <ArrowLeft size={18} />
                </div>
                Back to Workspace
            </motion.button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Info Sidebar */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-1 space-y-6"
                >
                    <div className="glass-card p-6 rounded-3xl border-l-4 border-l-primary-500">
                        <div className="bg-primary-50 text-primary-600 w-12 h-12 rounded-2xl flex items-center justify-center mb-4">
                            <Sparkles size={24} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-2">New Request</h2>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed">
                            Tell us what's on your mind. Our expert team is ready to assist you with any technical or general inquiries.
                        </p>
                    </div>

                    <div className="glass-card p-6 rounded-3xl border-l-4 border-l-amber-500">
                        <div className="bg-amber-50 text-amber-600 w-12 h-12 rounded-2xl flex items-center justify-center mb-4">
                            <AlertCircle size={24} />
                        </div>
                        <h2 className="text-xl font-black text-slate-900 mb-2">Safety First</h2>
                        <p className="text-slate-500 text-sm font-medium leading-relaxed">
                            For your security, never share passwords or sensitive billing information directly in ticket descriptions.
                        </p>
                    </div>
                </motion.div>

                {/* Form Main */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2"
                >
                    <div className="glass-card rounded-[2.5rem] border border-white/40 overflow-hidden">
                        <div className="bg-slate-900 p-10 text-white relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/20 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                            <div className="relative flex items-center gap-4">
                                <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                                    <MessageSquarePlus size={28} />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-black tracking-tight">Open Ticket</h1>
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Issue Registration Portal</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="p-10 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Classification</label>
                                    <select
                                        name="category"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-bold text-slate-900"
                                        value={formData.category}
                                        onChange={handleChange}
                                    >
                                        <option>Technical</option>
                                        <option>Billing</option>
                                        <option>General</option>
                                        <option>Feature Request</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-slate-700 ml-1">Priority Level</label>
                                    <select
                                        name="priority"
                                        className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-bold text-slate-900"
                                        value={formData.priority}
                                        onChange={handleChange}
                                    >
                                        <option>Low</option>
                                        <option>Medium</option>
                                        <option>High</option>
                                        <option>Urgent</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Issue Summary</label>
                                <input
                                    name="title"
                                    type="text"
                                    required
                                    placeholder="What's happening?"
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-bold text-slate-900 placeholder:text-slate-400"
                                    value={formData.title}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-700 ml-1">Detailed Log</label>
                                <textarea
                                    name="description"
                                    required
                                    rows="6"
                                    placeholder="Describe the steps to reproduce or details of the request..."
                                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 resize-none"
                                    value={formData.description}
                                    onChange={handleChange}
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary-600 text-white py-5 rounded-2xl font-black hover:bg-primary-700 transition-all shadow-2xl shadow-primary-200 flex items-center justify-center gap-3 group disabled:opacity-70 mt-4"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={24} />
                                ) : (
                                    <>
                                        <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                        Launch Ticket
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default CreateTicket;
