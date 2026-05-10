import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Ticket, User, LayoutDashboard, PlusCircle, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="glass-card sticky top-0 z-50 border-b border-white/20 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center gap-3 group">
                            <motion.div 
                                whileHover={{ rotate: 10, scale: 1.1 }}
                                className="bg-slate-900 p-2.5 rounded-2xl text-white shadow-lg shadow-primary-200 group-hover:shadow-primary-300 transition-all"
                            >
                                <Ticket size={24} />
                            </motion.div>
                            <div className="flex flex-col">
                                <span className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">SupportHub</span>
                                <span className="text-[10px] font-bold text-primary-600 uppercase tracking-widest mt-1">Enterprise</span>
                            </div>
                        </Link>
                    </div>

                    <div className="flex items-center gap-6">
                        {user ? (
                            <>
                                <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
                                    <Link 
                                        to="/dashboard" 
                                        className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                                            isActive('/dashboard') 
                                            ? 'bg-white text-slate-900 shadow-sm' 
                                            : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
                                    </Link>
                                    <Link 
                                        to="/create-ticket" 
                                        className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
                                            isActive('/create-ticket') 
                                            ? 'bg-white text-slate-900 shadow-sm' 
                                            : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                    >
                                        <PlusCircle size={16} />
                                        New Ticket
                                    </Link>
                                </div>

                                <div className="h-8 w-px bg-slate-200 hidden sm:block"></div>

                                <div className="flex items-center gap-4">
                                    <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors relative">
                                        <Bell size={20} />
                                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full border-2 border-white"></span>
                                    </button>

                                    <div className="flex items-center gap-3 pl-2 border-l border-slate-100">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-primary-100 border-2 border-white">
                                            {user.name.charAt(0)}
                                        </div>
                                        <div className="hidden lg:block">
                                            <p className="text-sm font-bold text-slate-900 leading-none">{user.name}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{user.role}</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleLogout}
                                        className="p-2.5 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                        title="Logout"
                                    >
                                        <LogOut size={18} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="text-slate-600 hover:text-slate-900 font-bold text-sm px-4">Login</Link>
                                <Link to="/register" className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 transition-all font-bold text-sm shadow-xl shadow-slate-200">
                                    Get Started
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
