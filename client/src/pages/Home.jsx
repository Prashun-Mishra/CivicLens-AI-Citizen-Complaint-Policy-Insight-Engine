import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';

const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: 'easeOut' }
};

const stagger = {
    animate: {
        transition: {
            staggerChildren: 0.15
        }
    }
};

const Home = () => {
    return (
        <div className="min-h-screen gradient-bg">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-4 overflow-hidden">
                {/* Floating decorative elements */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl animate-float" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-float-delayed" />
                <div className="absolute top-40 right-20 w-48 h-48 bg-teal-500/5 rounded-full blur-3xl animate-float" />

                <div className="relative z-10 max-w-6xl mx-auto text-center">
                    <motion.div {...fadeInUp}>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card-light text-sm text-blue-300 mb-8">
                            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                            AI-Powered Civic Intelligence Platform
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight mb-6"
                    >
                        Transforming Citizen
                        <br />
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-teal-400 bg-clip-text text-transparent">
                            Complaints into Policy
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.3 }}
                        className="text-lg sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed"
                    >
                        Empowering smart city governance with AI-driven sentiment analysis,
                        automated complaint clustering, and real-time policy recommendations.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                    >
                        <Link to="/register">
                            <button className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold text-base hover:from-blue-600 hover:to-purple-700 transition-all shadow-xl hover:shadow-blue-500/25 hover:-translate-y-0.5">
                                Report an Issue
                            </button>
                        </Link>
                        <Link to="/login">
                            <button className="px-8 py-3.5 rounded-xl glass-card text-white/80 font-semibold text-base hover:text-white hover:bg-white/10 transition-all">
                                View Dashboard →
                            </button>
                        </Link>
                    </motion.div>

                    {/* Stats bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.7 }}
                        className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto"
                    >
                        <StatItem value="AI" label="Powered Analysis" />
                        <StatItem value="24/7" label="Monitoring" />
                        <StatItem value="Real-time" label="Insights" />
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="relative py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            Intelligent <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Civic Solutions</span>
                        </h2>
                        <p className="text-white/40 text-lg max-w-xl mx-auto">
                            Leveraging artificial intelligence to bridge the gap between citizens and government.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={stagger}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: true }}
                        className="grid grid-cols-1 md:grid-cols-3 gap-6"
                    >
                        <FeatureCard
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                            }
                            title="Sentiment Analysis"
                            description="AI analyzes the emotional tone of every complaint to prioritize urgent issues and understand citizen sentiment patterns."
                            color="blue"
                        />
                        <FeatureCard
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                            }
                            title="Smart Clustering"
                            description="Automatically groups similar complaints to identify root causes, detect patterns, and allocate resources efficiently."
                            color="purple"
                        />
                        <FeatureCard
                            icon={
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                            }
                            title="Policy Insights"
                            description="Generates actionable policy recommendations from aggregated complaint data, helping governments make data-driven decisions."
                            color="teal"
                        />
                    </motion.div>
                </div>
            </section>

            {/* How It Works */}
            <section className="relative py-20 px-4">
                <div className="max-w-5xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
                        <p className="text-white/40 text-lg">Simple process, powerful results</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { step: '01', title: 'Submit', desc: 'Citizens file complaints with text, images, or audio' },
                            { step: '02', title: 'Analyze', desc: 'AI processes sentiment, severity, and category' },
                            { step: '03', title: 'Cluster', desc: 'Similar issues are grouped for pattern detection' },
                            { step: '04', title: 'Act', desc: 'Admins get actionable policy recommendations' }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.15 }}
                                className="text-center"
                            >
                                <div className="text-4xl font-black bg-gradient-to-b from-blue-400/40 to-transparent bg-clip-text text-transparent mb-3">
                                    {item.step}
                                </div>
                                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                                <p className="text-white/40 text-sm">{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative py-20 px-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="max-w-3xl mx-auto glass-card p-12 text-center relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5" />
                    <div className="relative z-10">
                        <h2 className="text-3xl font-bold mb-4">Ready to Transform Your City?</h2>
                        <p className="text-white/50 mb-8 max-w-lg mx-auto">
                            Join CivicLens AI and help build smarter, more responsive governance.
                        </p>
                        <Link to="/register">
                            <button className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold hover:from-blue-600 hover:to-purple-700 transition-all shadow-xl hover:shadow-blue-500/25">
                                Create Free Account
                            </button>
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 px-4">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-white/30 text-sm">© 2026 CivicLens AI. Built for Smart City Governance.</p>
                    <div className="flex gap-6">
                        <span className="text-white/30 text-sm hover:text-white/60 cursor-pointer transition-colors">Privacy</span>
                        <span className="text-white/30 text-sm hover:text-white/60 cursor-pointer transition-colors">Terms</span>
                        <span className="text-white/30 text-sm hover:text-white/60 cursor-pointer transition-colors">Contact</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const StatItem = ({ value, label }) => (
    <div className="text-center">
        <div className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{value}</div>
        <div className="text-xs text-white/40 mt-1">{label}</div>
    </div>
);

const FeatureCard = ({ icon, title, description, color }) => {
    const gradients = {
        blue: 'from-blue-500/10 to-blue-500/0 hover:from-blue-500/15',
        purple: 'from-purple-500/10 to-purple-500/0 hover:from-purple-500/15',
        teal: 'from-teal-500/10 to-teal-500/0 hover:from-teal-500/15'
    };
    const iconColors = {
        blue: 'text-blue-400',
        purple: 'text-purple-400',
        teal: 'text-teal-400'
    };
    const glows = {
        blue: 'glow-blue',
        purple: 'glow-purple',
        teal: 'glow-teal'
    };

    return (
        <motion.div
            variants={fadeInUp}
            whileHover={{ y: -6 }}
            className={`glass-card p-8 bg-gradient-to-b ${gradients[color]} transition-all duration-300 group cursor-default ${glows[color]}`}
        >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color === 'blue' ? 'from-blue-500/20 to-blue-600/10' : color === 'purple' ? 'from-purple-500/20 to-purple-600/10' : 'from-teal-500/20 to-teal-600/10'} flex items-center justify-center mb-5 ${iconColors[color]} group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <h3 className="text-lg font-bold mb-3">{title}</h3>
            <p className="text-white/40 text-sm leading-relaxed">{description}</p>
        </motion.div>
    );
};

export default Home;
