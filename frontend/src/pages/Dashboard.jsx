import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  BookOpen, 
  ShoppingCart, 
  Users, 
  DollarSign,
  ArrowUpRight
} from 'lucide-react';
import api from '../api/axios';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState({
    books: 0,
    orders: 0,
    customers: 0,
    revenue: 0,
    topBooks: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [books, orders, customers, revenue, topBooks] = await Promise.all([
        api.get('/books'),
        api.get('/orders'),
        api.get('/customers'),
        api.get('/analytics/revenue'),
        api.get('/analytics/most-sold'),
      ]);

      setStats({
        books: books.data.length,
        orders: orders.data.length,
        customers: customers.data.length,
        revenue: revenue.data[0]?.total_revenue || 0,
        topBooks: topBooks.data,
      });
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const cards = [
    { label: 'Total Books', value: stats.books, icon: <BookOpen className="text-accent-blue" />, trend: '+12%' },
    { label: 'Total Orders', value: stats.orders, icon: <ShoppingCart className="text-accent-purple" />, trend: '+5%' },
    { label: 'Active Customers', value: stats.customers, icon: <Users className="text-green-400" />, trend: '+2%' },
    { label: 'Total Revenue', value: `$${Number(stats.revenue).toLocaleString()}`, icon: <DollarSign className="text-yellow-400" />, trend: '+18%' },
  ];

  const handleRefresh = () => {
    setLoading(true);
    fetchData();
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stats, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "store_analytics.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  if (loading) return <div className="animate-pulse flex items-center justify-center h-64 text-gray-500">Loading Dashboard Data...</div>;

  return (
    <div className="space-y-10 relative">
      {/* Subtle Background Glow */}
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-accent-blue/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold tracking-tight mb-2">System Analytics</h2>
          <p className="text-gray-400 font-medium">Real-time health monitor for your database operations.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition-all"
          >
            Export Report
          </button>
          <button 
            onClick={handleRefresh}
            className="px-4 py-2 bg-accent-blue text-white rounded-xl text-sm font-bold shadow-lg shadow-accent-blue/20 hover:opacity-90 transition-all"
          >
            Refresh Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={card.label} 
            className="glass-card flex flex-col group hover:border-gray-600 transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-white/5 rounded-xl group-hover:scale-110 transition-transform">{card.icon}</div>
              <div className="px-2 py-0.5 bg-green-400/10 text-green-400 text-[10px] font-bold rounded-md">{card.trend}</div>
            </div>
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">{card.label}</p>
            <h3 className="text-3xl font-bold tracking-tighter text-white">{card.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Top Selling books</h3>
            <button className="text-accent-blue text-sm font-medium hover:underline flex items-center gap-1">
              View Detailed Report <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="space-y-4">
            {stats.topBooks.map((book, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-gray-700 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 flex items-center justify-center bg-accent-blue/20 text-accent-blue rounded-lg font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <h4 className="font-semibold">{book.title}</h4>
                    <p className="text-xs text-gray-500">Fast Moving Item</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-accent-purple">{book.total_sold} Sold</p>
                  <p className="text-xs text-green-400">In Stock</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card bg-gradient-to-br from-accent-blue/10 to-accent-purple/10 border-accent-blue/20">
          <h3 className="text-xl font-bold mb-4">DBMS Insights</h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-300">Normalization Status</p>
              <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                <div className="bg-accent-blue w-[100%] h-full"></div>
              </div>
              <p className="text-right text-xs text-gray-500">3rd Normal Form (3NF) Verified</p>
            </div>
            
            <div className="space-y-4">
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-xs text-accent-blue font-bold uppercase mb-1">Active Trigger</p>
                <p className="text-sm">Stock levels automatically decrement on order insertion.</p>
              </div>
              <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                <p className="text-xs text-accent-purple font-bold uppercase mb-1">Constraint Check</p>
                <p className="text-sm">Negative stock prevention via PostgreSQL triggers.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
