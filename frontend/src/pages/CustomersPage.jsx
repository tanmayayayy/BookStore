import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { User, Mail, Phone, ExternalLink, X, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [orderHistory, setOrderHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data);
    } catch (err) {
      console.error("Failed to fetch customers", err);
    } finally {
      setLoading(false);
    }
  };

  const viewHistory = async (customer) => {
    setSelectedCustomer(customer);
    setIsModalOpen(true);
    setHistoryLoading(true);
    try {
      const res = await api.get(`/customers/${customer.customer_id}/orders`);
      setOrderHistory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Customers</h2>
        <p className="text-gray-400">Manage registered customers and their interactions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 text-center text-gray-500">Loading Customers...</div>
        ) : customers.map((customer, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            key={customer.customer_id} 
            className="glass-card flex flex-col items-center text-center group"
          >
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 group-hover:bg-accent-blue/10 transition-colors">
              <User size={32} className="text-gray-400 group-hover:text-accent-blue transition-colors" />
            </div>
            <h3 className="text-xl font-bold mb-1">{customer.name}</h3>
            <p className="text-sm text-gray-500 mb-4 font-mono uppercase tracking-tighter">ID: #{customer.customer_id}</p>
            
            <div className="w-full space-y-3 mt-4 border-t border-gray-800 pt-4">
              <div className="flex items-center gap-3 text-gray-400 text-sm">
                <Mail size={16} className="text-accent-blue" />
                <span>{customer.email}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400 text-sm">
                <Phone size={16} className="text-accent-blue" />
                <span>{customer.phone || 'No phone listed'}</span>
              </div>
            </div>

            <button 
              onClick={() => viewHistory(customer)}
              className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-white/5 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors"
            >
              View Order History <ExternalLink size={14} />
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="glass-card w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold">Order History</h3>
                  <p className="text-sm text-gray-400">{selectedCustomer?.name}</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {historyLoading ? (
                   <p className="text-center py-10 text-gray-500 animate-pulse">Fetching records...</p>
                ) : orderHistory.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">
                    <ShoppingBag className="mx-auto mb-2 opacity-20" size={48} />
                    <p>No orders found for this customer.</p>
                  </div>
                ) : orderHistory.map((order) => (
                  <div key={order.order_id} className="p-4 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                    <div>
                      <p className="font-mono text-accent-blue text-sm">#{order.order_id}</p>
                      <p className="text-xs text-gray-500">{new Date(order.order_date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${Number(order.total_amount).toFixed(2)}</p>
                      <p className="text-xs text-accent-purple">{order.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomersPage;
