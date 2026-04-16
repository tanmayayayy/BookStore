import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Library, ArrowRight, Shield, Zap, Database } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background selection:bg-accent-purple/30">
      {/* Nav */}
      <nav className="flex justify-between items-center px-6 md:px-12 py-6 absolute top-0 w-full z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-accent rounded-lg flex items-center justify-center">
            <Library className="text-white" size={20} />
          </div>
          <span className="font-bold text-xl tracking-tight">BookStore</span>
        </div>
        <div className="hidden lg:flex gap-8 text-sm font-medium text-gray-400">
          <a href="#platform" className="hover:text-white transition-colors">Platform</a>
          <a href="#data" className="hover:text-white transition-colors">Data</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          <a href="#customers" className="hover:text-white transition-colors">Customers</a>
          <a href="#resources" className="hover:text-white transition-colors">Resources</a>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/admin/dashboard" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">Admin Login</Link>
          <Link to="/customer/store" className="bg-white text-black px-6 py-2 rounded-full text-sm font-bold hover:bg-gray-200 transition-all shadow-lg">
            BROWSE STORE
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 px-6 md:px-12 overflow-hidden">
        {/* Background Radial Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent-blue/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-accent-purple/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-1 text-left"
          >
            <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-[1.1] tracking-tighter">
              Save on Books. <br />
              <span className="text-white/90">Create library magic.</span>
            </h1>
            
            <div className="flex flex-col md:flex-row items-start md:items-center gap-12 mt-12">
              <div className="max-w-md">
                <p className="text-lg text-gray-400 leading-relaxed">
                  Drive down procurement costs, delight your stakeholders, and procure books faster with our optimized SQL engine.
                </p>
                <div className="flex gap-4 mt-8">
                  <Link to="/admin/dashboard" className="px-8 py-4 rounded-full bg-gradient-accent text-white font-bold hover:opacity-90 transition-all shadow-lg shadow-accent-blue/30">
                    ADMIN PORTAL
                  </Link>
                  <Link to="/customer/store" className="px-8 py-4 rounded-full border border-gray-600 font-bold hover:bg-white/5 transition-all text-sm flex items-center gap-2">
                    READER PORTAL <ArrowRight size={16} />
                  </Link>
                </div>
              </div>

              {/* Stats Card (Floating) */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ 
                  opacity: 1, 
                  y: [0, -10, 0],
                }}
                transition={{ 
                  opacity: { duration: 0.8 },
                  y: { repeat: Infinity, duration: 4, ease: "easeInOut" }
                }}
                className="bg-white rounded-2xl p-6 text-black shadow-2xl relative"
              >
                <div className="absolute -top-3 left-6 flex items-center gap-1 px-3 py-1 bg-[#8B5CF6] text-white text-[10px] font-bold rounded-md uppercase tracking-widest">
                  NEW PURCHASE <Zap size={10} fill="currentColor" />
                </div>
                <div className="flex items-center gap-12">
                  <div>
                    <p className="text-gray-500 text-sm font-medium">Harry P. just saved 51%</p>
                    <h2 className="text-5xl font-bold mt-1 tracking-tighter">$52,756</h2>
                  </div>
                  <div className="flex items-center gap-2 text-[#2ECC71] font-bold text-2xl">
                    <Database size={28} />
                    <span>SQL-DB</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="platform" className="px-6 py-24 bg-[#0B0F19]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { 
              icon: <Database className="text-accent-blue" size={32} />, 
              title: "Frictionless Schema", 
              desc: "Engineered with 3NF standards to ensure zero data redundancy and maximum integrity." 
            },
            { 
              icon: <Shield className="text-accent-purple" size={32} />, 
              title: "Procurement Magic", 
              desc: "Automated stock management and price constraints handled directly at the database layer." 
            },
            { 
              icon: <Zap className="text-yellow-400" size={32} />, 
              title: "Instant Analytics", 
              desc: "Optimized indexing and stored procedures for sub-millisecond query execution." 
            }
          ].map((f, i) => (
            <div key={i} className="group cursor-default">
              <div className="mb-8 p-4 bg-white/5 rounded-2xl inline-block group-hover:bg-white/10 transition-colors">{f.icon}</div>
              <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="py-12 px-10 border-t border-white/5 text-center text-gray-500 text-sm">
        <p>&copy; 2026 Online Book Store Database System. Built for academic excellence.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
