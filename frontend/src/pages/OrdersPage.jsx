import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { ShoppingBag, Clock, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const OrdersPage = ({ isCustomer }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Simulated customer ID
  const currentCustomerId = 1;

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const url = isCustomer ? `/customers/${currentCustomerId}/orders` : '/orders';
      const res = await api.get(url);
      
      // Stored proc returns different keys than the view
      const normalizedData = res.data.map(order => ({
        order_id: order.order_id,
        customer_name: order.customer_name || 'Me',
        order_date: order.order_date,
        status: order.status,
        total_amount: order.total_amount,
        book_titles: order.book_titles // New field from DB
      }));

      setOrders(normalizedData);
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered': return <CheckCircle className="text-green-400" size={16} />;
      case 'Shipped': return <Clock className="text-accent-blue" size={16} />;
      case 'Cancelled': return <XCircle className="text-red-400" size={16} />;
      default: return <Clock className="text-yellow-400" size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Order Management</h2>
          <p className="text-gray-400">Review and track all customer orders.</p>
        </div>
      </div>

      <div className="glass-card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-800 bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Items Purchased</th>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-gray-500 animate-pulse">Loading Orders...</td>
                </tr>
              ) : orders.map((order, i) => (
                <motion.tr 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={order.order_id} 
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold text-white truncate max-w-[200px]" title={order.book_titles}>
                      {order.book_titles || `Order #${order.order_id}`}
                    </p>
                    <p className="text-[10px] text-gray-500">ID: #{order.order_id}</p>
                  </td>
                  <td className="px-6 py-4 font-medium">{order.customer_name}</td>
                  <td className="px-6 py-4 text-gray-400">{new Date(order.order_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(order.status)}
                      <span className="text-sm">{order.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-white">
                    ${Number(order.total_amount).toFixed(2)}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;
