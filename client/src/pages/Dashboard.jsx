import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
    Plus, 
    Search, 
    Filter, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    ChevronRight,
    BarChart3,
    ArrowUpRight,
    MessageSquare,
    Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const ticketsRes = await API.get('/tickets');
                setTickets(ticketsRes.data);
                
                if (user?.role !== 'user') {
                    const statsRes = await API.get('/admin/stats');
                    setStats(statsRes.data);
                }
            } catch (error) {
                console.error('Error fetching data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);

    const filteredTickets = tickets.filter(ticket => {
        const matchesFilter = filter === 'All' || ticket.status === filter;
        const matchesSearch = ticket.title.toLowerCase().includes(search.toLowerCase()) || 
                             ticket.category.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusStyles = (status) => {
        switch (status) {
            case 'Open': return 'bg-blue-50 text-blue-600 border-blue-100 ring-blue-500/10';
            case 'In Progress': return 'bg-amber-50 text-amber-600 border-amber-100 ring-amber-500/10';
            case 'Resolved': return 'bg-emerald-50 text-emerald-600 border-emerald-100 ring-emerald-500/10';
            case 'Closed': return 'bg-slate-50 text-slate-500 border-slate-100 ring-slate-500/10';
            default: return 'bg-gray-50 text-gray-500';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Urgent': return 'text-rose-500 bg-rose-50';
            case 'High': return 'text-orange-500 bg-orange-50';
            case 'Medium': return 'text-amber-500 bg-amber-50';
            default: return 'text-emerald-500 bg-emerald-50';
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] gap-4">
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Loading Workspace</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            {/* Hero Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 mb-2"
                    >
                        <Zap size={16} className="text-primary-600 fill-primary-600" />
                        <span className="text-xs font-bold text-primary-600 uppercase tracking-widest">Active Workspace</span>
                    </motion.div>
                    <motion.h1 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl font-black text-slate-900 tracking-tight"
                    >
                        {user?.role === 'user' ? 'My Support Hub' : 'Operation Command'}
                    </motion.h1>
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-500 mt-2 font-medium"
                    >
                        Welcome back, <span className="text-slate-900 font-bold">{user?.name}</span>. You have {filteredTickets.length} tickets to review.
                    </motion.p>
                </div>
                {user?.role === 'user' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Link 
                            to="/create-ticket"
                            className="inline-flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 group"
                        >
                            <Plus size={22} className="group-hover:rotate-90 transition-transform" />
                            Create New Ticket
                        </Link>
                    </motion.div>
                )}
            </div>

            {/* Stats Section */}
            {user?.role !== 'user' && stats && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Total Volume', value: stats.totalTickets, icon: BarChart3, color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-100' },
                        { label: 'Pending Action', value: stats.openTickets, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100' },
                        { label: 'In Execution', value: stats.inProgressTickets, icon: Zap, color: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-100' },
                        { label: 'Resolved', value: stats.resolvedTickets, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' },
                    ].map((stat, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`glass-card p-6 rounded-3xl border-b-4 ${stat.border} flex flex-col justify-between h-40 group hover:-translate-y-1 transition-all`}
                        >
                            <div className="flex justify-between items-start">
                                <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                                    <stat.icon size={24} />
                                </div>
                                <ArrowUpRight size={20} className="text-slate-300 group-hover:text-slate-900 transition-colors" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">{stat.label}</p>
                                <p className="text-3xl font-black text-slate-900">{stat.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Filters & Search Toolbar */}
            <div className="glass-card p-3 rounded-[2.5rem] mb-10 flex flex-col lg:flex-row gap-3 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search workspace..."
                        className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-full focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full lg:w-auto p-1 overflow-x-auto no-scrollbar">
                    {['All', 'Open', 'In Progress', 'Resolved', 'Closed'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-6 py-3 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                                filter === s 
                                ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Ticket Grid/List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredTickets.length > 0 ? (
                        filteredTickets.map((ticket, i) => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.2 }}
                                key={ticket._id}
                                className="group relative"
                            >
                                <Link to={`/tickets/${ticket._id}`} className="block">
                                    <div className="glass-card p-6 rounded-[2rem] border border-white/40 hover:border-primary-200 hover:shadow-2xl hover:shadow-primary-100 transition-all h-full flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ring-1 ring-inset ${getStatusStyles(ticket.status)}`}>
                                                        {ticket.status}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                                                        #{ticket._id.slice(-6)}
                                                    </span>
                                                </div>
                                                <div className={`px-3 py-1.5 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 ${getPriorityColor(ticket.priority)}`}>
                                                    <AlertCircle size={12} />
                                                    {ticket.priority}
                                                </div>
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 group-hover:text-primary-600 transition-colors mb-3 line-clamp-1">{ticket.title}</h3>
                                            <div className="flex items-center gap-3 text-slate-400 mb-6">
                                                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                                                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{ticket.category}</span>
                                                </div>
                                                <span className="text-[11px] font-bold">•</span>
                                                <span className="text-[11px] font-bold uppercase tracking-tight">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100/50">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 font-bold text-xs">
                                                    {ticket.user?.name?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight leading-none">Reporter</p>
                                                    <p className="text-[11px] font-bold text-slate-900 mt-1">{ticket.user?.name || 'Unknown'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 text-primary-600 font-bold text-xs group-hover:gap-2 transition-all">
                                                Details <ChevronRight size={14} />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-full py-24 text-center glass-card rounded-[3rem] border-2 border-dashed border-slate-200"
                        >
                            <div className="bg-slate-50 w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <MessageSquare size={40} className="text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900">Quiet Workspace</h3>
                            <p className="text-slate-500 mt-2 font-medium max-w-xs mx-auto">No tickets found matching your criteria. Start a new request to get help.</p>
                            {user?.role === 'user' && (
                                <Link to="/create-ticket" className="mt-8 inline-flex items-center gap-2 bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100">
                                    <Plus size={20} />
                                    Raise Ticket
                                </Link>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;
