import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const [userInfo, setUserInfo] = useState(null);
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('userInfo'));
        setUserInfo(user);
    }, [location]);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        setUserInfo(null);
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <motion.nav
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled
                    ? 'glass-card shadow-lg border-b border-white/5'
                    : 'bg-transparent'
            }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:shadow-blue-500/25 transition-shadow">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 16v-4M12 8h.01"/>
                            </svg>
                        </div>
                        <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                            CivicLens AI
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {!userInfo ? (
                            <>
                                <NavLink to="/" active={isActive('/')}>Home</NavLink>
                                <NavLink to="/login" active={isActive('/login')}>Login</NavLink>
                                <Link to="/register">
                                    <button className="ml-2 px-5 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-blue-500/25">
                                        Get Started
                                    </button>
                                </Link>
                            </>
                        ) : (
                            <>
                                {userInfo.role === 'Admin' || userInfo.role === 'SuperAdmin' ? (
                                    <NavLink to="/admin/dashboard" active={isActive('/admin/dashboard')}>Dashboard</NavLink>
                                ) : (
                                    <NavLink to="/dashboard" active={isActive('/dashboard')}>Dashboard</NavLink>
                                )}
                                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-white/10">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                                            {userInfo.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-medium text-white/90">{userInfo.name}</p>
                                            <p className="text-xs text-white/40">{userInfo.role}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 border border-red-500/20 hover:border-red-500/40 transition-all"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            {mobileOpen ? (
                                <path d="M6 18L18 6M6 6l12 12" strokeLinecap="round"/>
                            ) : (
                                <>
                                    <path d="M3 12h18M3 6h18M3 18h18" strokeLinecap="round"/>
                                </>
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden glass-card border-t border-white/5"
                    >
                        <div className="px-4 py-4 space-y-2">
                            {!userInfo ? (
                                <>
                                    <MobileNavLink to="/" onClick={() => setMobileOpen(false)}>Home</MobileNavLink>
                                    <MobileNavLink to="/login" onClick={() => setMobileOpen(false)}>Login</MobileNavLink>
                                    <MobileNavLink to="/register" onClick={() => setMobileOpen(false)}>Register</MobileNavLink>
                                </>
                            ) : (
                                <>
                                    <div className="flex items-center gap-2 px-3 py-2 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                                            {userInfo.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-sm">{userInfo.name}</p>
                                            <p className="text-xs text-white/40">{userInfo.role}</p>
                                        </div>
                                    </div>
                                    {userInfo.role === 'Admin' || userInfo.role === 'SuperAdmin' ? (
                                        <MobileNavLink to="/admin/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileNavLink>
                                    ) : (
                                        <MobileNavLink to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileNavLink>
                                    )}
                                    <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                                        Logout
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    );
};

const NavLink = ({ to, active, children }) => (
    <Link
        to={to}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            active
                ? 'bg-white/10 text-white'
                : 'text-white/60 hover:text-white hover:bg-white/5'
        }`}
    >
        {children}
    </Link>
);

const MobileNavLink = ({ to, onClick, children }) => (
    <Link to={to} onClick={onClick} className="block px-3 py-2 rounded-lg text-sm text-white/80 hover:bg-white/5 hover:text-white transition-colors">
        {children}
    </Link>
);

export default Navbar;
