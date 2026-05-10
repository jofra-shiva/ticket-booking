import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { 
    ArrowLeft, 
    Send, 
    User, 
    Shield, 
    Clock, 
    CheckCircle2, 
    XCircle,
    Paperclip,
    Loader2,
    Hash,
    MoreVertical,
    Activity,
    Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TicketDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [sending, setSending] = useState(false);
    const [updating, setUpdating] = useState(false);
    const socket = useRef(null);
    const chatEndRef = useRef(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ticketRes, commentsRes] = await Promise.all([
                    API.get(`/tickets/${id}`),
                    API.get(`/comments/${id}`)
                ]);
                setTicket(ticketRes.data);
                setComments(commentsRes.data);
            } catch (error) {
                toast.error('Failed to load ticket details');
                navigate('/dashboard');
            }
        };
        fetchData();

        // Socket.io initialization
        socket.current = io('http://localhost:5000');
        socket.current.emit('join_ticket', id);

        socket.current.on('receive_comment', (data) => {
            setComments((prev) => [...prev, data]);
        });

        return () => {
            socket.current.disconnect();
        };
    }, [id, navigate]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [comments]);

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSending(true);
        try {
            const res = await API.post(`/comments/${id}`, { text: newComment });
            const commentData = res.data;
            
            // Emit to socket
            socket.current.emit('send_comment', {
                ticketId: id,
                ...commentData
            });

            setComments([...comments, commentData]);
            setNewComment('');
        } catch (error) {
            toast.error('Failed to send message');
        } finally {
            setSending(false);
        }
    };

    const handleStatusUpdate = async (newStatus) => {
        setUpdating(true);
        try {
            const res = await API.put(`/tickets/${id}`, { status: newStatus });
            setTicket(res.data);
            toast.success(`Ticket status updated to ${newStatus}`);
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    if (!ticket) return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] gap-4">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Accessing Ticket Data</p>
        </div>
    );

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Resolved': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10';
            case 'Closed': return 'bg-slate-50 text-slate-500 border-slate-100 ring-slate-500/10';
            case 'In Progress': return 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10';
            default: return 'bg-blue-50 text-blue-600 border-blue-100 ring-blue-500/10';
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Navigation & Status Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <motion.button 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-all font-bold group"
                >
                    <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 group-hover:shadow-md transition-all">
                        <ArrowLeft size={18} />
                    </div>
                    Back to Workspace
                </motion.button>

                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Status</span>
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-black text-xs uppercase tracking-tight shadow-sm ${getStatusStyles(ticket.status)}`}>
                            {ticket.status === 'Resolved' && <CheckCircle2 size={14} />}
                            {ticket.status === 'Closed' && <XCircle size={14} />}
                            {(ticket.status === 'In Progress' || ticket.status === 'Open') && <Clock size={14} className="animate-pulse" />}
                            {ticket.status}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Content Area: Chat & Info */}
                <div className="lg:col-span-3 space-y-8">
                    {/* Ticket Header Card */}
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card rounded-[2.5rem] p-8 border border-white/40 overflow-hidden relative"
                    >
                        <div className="absolute top-0 right-0 p-8">
                            <Hash size={40} className="text-slate-50 opacity-10" />
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="bg-primary-50 text-primary-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary-100">
                                {ticket.category}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                ID: #{ticket._id.slice(-8)}
                            </span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
                            {ticket.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 font-bold text-xs shadow-sm">
                                    {ticket.user?.name?.charAt(0)}
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight leading-none">Reporter</p>
                                    <p className="text-xs font-bold text-slate-900 mt-1">{ticket.user?.name}</p>
                                </div>
                            </div>
                            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shadow-sm">
                                    <Clock size={14} />
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight leading-none">Opened</p>
                                    <p className="text-xs font-bold text-slate-900 mt-1">{new Date(ticket.createdAt).toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Chat Section */}
                    <div className="glass-card rounded-[2.5rem] flex flex-col h-[700px] border border-white/40 overflow-hidden shadow-2xl shadow-slate-200/50">
                        <div className="p-6 border-b border-slate-100/50 bg-slate-50/30 backdrop-blur-md flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <Activity size={18} className="text-primary-600" />
                                <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest">Communication Log</h3>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Sync</span>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar bg-mesh-pattern/5">
                            {/* Original Description as first message */}
                            <div className="flex gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center text-white shadow-lg shadow-primary-200 shrink-0">
                                    <User size={24} />
                                </div>
                                <div className="bg-white p-6 rounded-3xl rounded-tl-none shadow-sm border border-slate-100 max-w-[90%] lg:max-w-[80%]">
                                    <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest mb-2">Original Request</p>
                                    <p className="text-slate-700 text-sm font-medium leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
                                    <p className="text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-tight">
                                        {new Date(ticket.createdAt).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>

                            {/* Comments Stream */}
                            <AnimatePresence>
                                {comments.map((comment) => (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        key={comment._id} 
                                        className={`flex gap-4 ${comment.user?.role !== 'user' ? 'flex-row-reverse text-right' : ''}`}
                                    >
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${
                                            comment.user?.role !== 'user' 
                                            ? 'bg-slate-900 text-white shadow-slate-200' 
                                            : 'bg-primary-50 text-primary-600 shadow-primary-50'
                                        }`}>
                                            {comment.user?.role !== 'user' ? <Shield size={24} /> : <User size={24} />}
                                        </div>
                                        <div className={`p-6 rounded-3xl max-w-[90%] lg:max-w-[80%] relative ${
                                            comment.user?.role !== 'user' 
                                            ? 'bg-slate-900 text-white rounded-tr-none' 
                                            : 'bg-white text-slate-700 rounded-tl-none shadow-sm border border-slate-100'
                                        }`}>
                                            <div className={`flex items-center gap-2 mb-2 ${comment.user?.role !== 'user' ? 'justify-end' : ''}`}>
                                                <p className="text-[10px] font-black uppercase tracking-widest">
                                                    {comment.user?.name}
                                                </p>
                                                {comment.user?.role !== 'user' && (
                                                    <span className="text-[9px] bg-primary-500 text-white px-2 py-0.5 rounded-full font-black uppercase">Staff</span>
                                                )}
                                            </div>
                                            <p className="text-sm font-medium leading-relaxed">{comment.text}</p>
                                            <p className={`text-[9px] mt-4 font-bold uppercase tracking-tight ${comment.user?.role !== 'user' ? 'text-slate-400' : 'text-slate-300'}`}>
                                                {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                            <div ref={chatEndRef} />
                        </div>

                        {/* Message Input Area */}
                        <div className="p-6 bg-white border-t border-slate-100/50">
                            {ticket.status === 'Closed' ? (
                                <div className="bg-slate-50 p-6 rounded-3xl text-center border-2 border-dashed border-slate-200 flex flex-col items-center gap-2">
                                    <Lock size={20} className="text-slate-400" />
                                    <p className="text-slate-500 font-bold text-sm uppercase tracking-tight">Archive Mode: Conversation Locked</p>
                                </div>
                            ) : (
                                <form onSubmit={handleAddComment} className="relative group">
                                    <textarea
                                        rows="1"
                                        placeholder="Add to communication log..."
                                        className="w-full pl-6 pr-32 py-5 bg-slate-50 border-2 border-transparent rounded-[2rem] focus:bg-white focus:border-primary-500/20 focus:ring-4 focus:ring-primary-500/5 outline-none transition-all resize-none font-medium text-slate-900 placeholder:text-slate-400 no-scrollbar"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleAddComment(e);
                                            }
                                        }}
                                    ></textarea>
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                        <button type="button" className="p-3 text-slate-300 hover:text-primary-600 transition-colors">
                                            <Paperclip size={22} />
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={sending || !newComment.trim()}
                                            className="bg-primary-600 text-white px-6 py-3 rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 disabled:opacity-50 flex items-center gap-2"
                                        >
                                            {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                            <span className="font-black text-xs uppercase tracking-widest hidden sm:block">Transmit</span>
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>

                {/* Info Sidebar Area */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Quick Stats Sidebar */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-8 rounded-[2.5rem] border border-white/40 shadow-xl shadow-slate-200/40"
                    >
                        <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-8 border-b border-slate-100 pb-4">Metadata</h3>
                        <div className="space-y-8">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Priority Vector</p>
                                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-tight ring-1 ring-inset ${
                                    ticket.priority === 'Urgent' ? 'bg-rose-50 text-rose-600 ring-rose-500/20' : 
                                    ticket.priority === 'High' ? 'bg-orange-50 text-orange-600 ring-orange-500/20' : 'bg-amber-50 text-amber-600 ring-amber-500/20'
                                }`}>
                                    <Activity size={14} />
                                    {ticket.priority}
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Primary Categorization</p>
                                <p className="text-sm font-black text-slate-900">{ticket.category}</p>
                            </div>
                            <div className="pt-6 border-t border-slate-100">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Stakeholder</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-black text-sm">
                                        {ticket.user?.name?.charAt(0)}
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-black text-slate-900 truncate">{ticket.user?.name}</p>
                                        <p className="text-[10px] font-bold text-slate-400 truncate">{ticket.user?.email}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Operational Controls (Admin Only) */}
                    {user?.role !== 'user' && (
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="glass-card p-8 rounded-[2.5rem] border border-white/40 shadow-xl shadow-slate-200/40"
                        >
                            <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-6">Workflow Control</h3>
                            <div className="space-y-3">
                                {['Open', 'In Progress', 'Resolved', 'Closed'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => handleStatusUpdate(status)}
                                        disabled={updating || ticket.status === status}
                                        className={`w-full text-left px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-between group ${
                                            ticket.status === status 
                                            ? 'bg-primary-600 text-white shadow-xl shadow-primary-200 ring-4 ring-primary-500/10' 
                                            : 'bg-slate-50 text-slate-500 hover:bg-white hover:shadow-lg hover:text-slate-900 border border-transparent hover:border-slate-100'
                                        }`}
                                    >
                                        {status}
                                        {ticket.status === status ? (
                                            <CheckCircle2 size={16} />
                                        ) : (
                                            <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Close Control (User Only) */}
                    {user?.role === 'user' && ticket.status !== 'Closed' && (
                        <motion.button
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={() => handleStatusUpdate('Closed')}
                            className="w-full bg-rose-50 text-rose-600 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all border border-rose-100 hover:shadow-2xl hover:shadow-rose-200 group"
                        >
                            <span className="flex items-center justify-center gap-2">
                                <XCircle size={18} />
                                Terminate Request
                            </span>
                        </motion.button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetails;
