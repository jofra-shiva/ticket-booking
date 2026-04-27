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
    Loader2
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
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Resolved': return <CheckCircle2 className="text-emerald-500" size={20} />;
            case 'Closed': return <XCircle className="text-slate-500" size={20} />;
            case 'In Progress': return <Clock className="text-amber-500" size={20} />;
            default: return <Clock className="text-blue-500" size={20} />;
        }
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-6">
                <button 
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 text-gray-500 hover:text-primary-600 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back
                </button>
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-500">Status:</span>
                    <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-gray-100 shadow-sm">
                        {getStatusIcon(ticket.status)}
                        <span className="text-sm font-bold text-gray-700">{ticket.status}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Chat Section */}
                <div className="lg:col-span-2 flex flex-col h-[700px] bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-gray-50 bg-slate-50/50">
                        <h1 className="text-xl font-bold text-gray-900">{ticket.title}</h1>
                        <p className="text-sm text-gray-500 mt-1">Ticket ID: {ticket._id}</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {/* Original Description */}
                        <div className="flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 shrink-0">
                                <User size={20} />
                            </div>
                            <div className="bg-primary-50 p-4 rounded-2xl rounded-tl-none max-w-[85%]">
                                <p className="text-sm font-bold text-primary-900 mb-1">{ticket.user?.name}</p>
                                <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
                                <p className="text-[10px] text-primary-400 mt-2 font-medium">
                                    {new Date(ticket.createdAt).toLocaleString()}
                                </p>
                            </div>
                        </div>

                        {/* Comments */}
                        <AnimatePresence>
                            {comments.map((comment) => (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={comment._id} 
                                    className={`flex gap-4 ${comment.user?.role !== 'user' ? 'flex-row-reverse' : ''}`}
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                        comment.user?.role !== 'user' ? 'bg-amber-100 text-amber-700' : 'bg-primary-100 text-primary-700'
                                    }`}>
                                        {comment.user?.role !== 'user' ? <Shield size={20} /> : <User size={20} />}
                                    </div>
                                    <div className={`p-4 rounded-2xl max-w-[85%] ${
                                        comment.user?.role !== 'user' 
                                        ? 'bg-amber-50 rounded-tr-none border border-amber-100' 
                                        : 'bg-slate-50 rounded-tl-none border border-slate-100'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className={`text-sm font-bold ${comment.user?.role !== 'user' ? 'text-amber-900' : 'text-slate-900'}`}>
                                                {comment.user?.name}
                                            </p>
                                            {comment.user?.role !== 'user' && (
                                                <span className="text-[10px] bg-amber-200 text-amber-800 px-1.5 py-0.5 rounded font-bold uppercase">Staff</span>
                                            )}
                                        </div>
                                        <p className="text-gray-700">{comment.text}</p>
                                        <p className="text-[10px] text-gray-400 mt-2 font-medium">
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        <div ref={chatEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-gray-100">
                        {ticket.status === 'Closed' ? (
                            <div className="bg-slate-50 p-4 rounded-xl text-center text-gray-500 font-medium">
                                This ticket is closed. You can no longer send messages.
                            </div>
                        ) : (
                            <form onSubmit={handleAddComment} className="relative">
                                <textarea
                                    rows="1"
                                    placeholder="Type your reply here..."
                                    className="w-full pl-4 pr-24 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary-500 outline-none transition-all resize-none bg-slate-50"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleAddComment(e);
                                        }
                                    }}
                                ></textarea>
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                    <button type="button" className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                                        <Paperclip size={20} />
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={sending || !newComment.trim()}
                                        className="bg-primary-600 text-white p-2.5 rounded-xl hover:bg-primary-700 transition-all shadow-md shadow-primary-100 disabled:opacity-50"
                                    >
                                        {sending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Right: Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg">
                        <h3 className="font-bold text-gray-900 mb-4">Ticket Details</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Priority</p>
                                <p className={`text-sm font-bold mt-1 ${
                                    ticket.priority === 'Urgent' ? 'text-red-600' : 
                                    ticket.priority === 'High' ? 'text-orange-600' : 'text-amber-600'
                                }`}>{ticket.priority}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Category</p>
                                <p className="text-sm font-semibold text-gray-700 mt-1">{ticket.category}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Created By</p>
                                <p className="text-sm font-semibold text-gray-700 mt-1">{ticket.user?.name}</p>
                                <p className="text-xs text-gray-500">{ticket.user?.email}</p>
                            </div>
                        </div>
                    </div>

                    {user?.role !== 'user' && (
                        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-lg">
                            <h3 className="font-bold text-gray-900 mb-4">Admin Actions</h3>
                            <div className="space-y-3">
                                {['Open', 'In Progress', 'Resolved', 'Closed'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => handleStatusUpdate(status)}
                                        disabled={updating || ticket.status === status}
                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-between ${
                                            ticket.status === status 
                                            ? 'bg-primary-50 text-primary-700 border border-primary-100' 
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent'
                                        }`}
                                    >
                                        {status}
                                        {ticket.status === status && <CheckCircle2 size={16} />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {user?.role === 'user' && ticket.status !== 'Closed' && (
                        <button
                            onClick={() => handleStatusUpdate('Closed')}
                            className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-bold hover:bg-red-100 transition-all border border-red-100"
                        >
                            Close Ticket
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetails;
