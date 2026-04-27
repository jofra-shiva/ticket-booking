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
    BarChart3
} from 'lucide-react';
import { motion } from 'framer-motion';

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

    const getStatusColor = (status) => {
        switch (status) {
            case 'Open': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'In Progress': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'Resolved': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'Closed': return 'bg-slate-100 text-slate-700 border-slate-200';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'Urgent': return 'text-red-600';
            case 'High': return 'text-orange-600';
            case 'Medium': return 'text-amber-600';
            default: return 'text-emerald-600';
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 capitalize">
                        {user?.role === 'user' ? 'My Support Tickets' : 'Support Dashboard'}
                    </h1>
                    <p className="text-gray-500">Manage and track service requests</p>
                </div>
                {user?.role === 'user' && (
                    <Link 
                        to="/create-ticket"
                        className="inline-flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-all shadow-md shadow-primary-100"
                    >
                        <Plus size={20} />
                        New Ticket
                    </Link>
                )}
            </div>

            {/* Stats Section (Admin Only) */}
            {user?.role !== 'user' && stats && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {[
                        { label: 'Total Tickets', value: stats.totalTickets, icon: BarChart3, color: 'text-primary-600', bg: 'bg-primary-50' },
                        { label: 'Pending', value: stats.openTickets, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                        { label: 'In Progress', value: stats.inProgressTickets, icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'Resolved', value: stats.resolvedTickets, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search tickets..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
                    {['All', 'Open', 'In Progress', 'Resolved', 'Closed'].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                                filter === s 
                                ? 'bg-primary-600 text-white shadow-md shadow-primary-100' 
                                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Ticket List */}
            <div className="grid grid-cols-1 gap-4">
                {filteredTickets.length > 0 ? (
                    filteredTickets.map((ticket) => (
                        <motion.div
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            key={ticket._id}
                            className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all"
                        >
                            <Link to={`/tickets/${ticket._id}`} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(ticket.status)}`}>
                                            {ticket.status}
                                        </span>
                                        <span className="text-xs font-semibold text-gray-400">#{ticket._id.slice(-6).toUpperCase()}</span>
                                        <span className="text-xs font-medium text-gray-500">• {new Date(ticket.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{ticket.title}</h3>
                                    <div className="flex items-center gap-4 mt-2">
                                        <p className="text-sm text-gray-600 flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full bg-gray-300"></span>
                                            {ticket.category}
                                        </p>
                                        <p className={`text-sm font-semibold flex items-center gap-1 ${getPriorityColor(ticket.priority)}`}>
                                            <AlertCircle size={14} />
                                            {ticket.priority}
                                        </p>
                                        {user?.role !== 'user' && (
                                            <p className="text-sm text-gray-500 italic">By: {ticket.user?.name}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="hidden md:flex flex-col items-end">
                                        <p className="text-xs text-gray-400">Last update</p>
                                        <p className="text-sm font-medium text-gray-700">{new Date(ticket.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>
                                    <ChevronRight className="text-gray-300 group-hover:text-primary-400 group-hover:translate-x-1 transition-all" />
                                </div>
                            </Link>
                        </motion.div>
                    ))
                ) : (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                        <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Ticket size={32} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">No tickets found</h3>
                        <p className="text-gray-500">Try adjusting your filters or search terms</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
