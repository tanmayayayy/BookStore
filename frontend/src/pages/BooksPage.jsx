import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Search, Filter, Edit, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BooksPage = ({ isCustomer }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  
  // Simulated logged in customer for demo
  const currentCustomerId = 1;
  
  // Form State
  const [formData, setFormData] = useState({
    title: '', price: 0, stock: 0, category_id: 1, publisher_id: 1
  });

  // Helpers
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [publishers, setPublishers] = useState([]);

  useEffect(() => {
    fetchBooks();
    fetchHelpers();
  }, []);

  const fetchHelpers = async () => {
    try {
      const [a, c, p] = await Promise.all([
        api.get('/authors'),
        api.get('/categories'),
        api.get('/publishers')
      ]);
      setAuthors(a.data);
      setCategories(c.data);
      setPublishers(p.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await api.get('/books');
      setBooks(res.data);
    } catch (err) {
      console.error("Failed to fetch books", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this book?")) return;
    try {
      await api.delete(`/books/${id}`);
      fetchBooks();
    } catch (err) { alert("Error deleting book"); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await api.put(`/books/${editingBook.book_id}`, formData);
      } else {
        await api.post('/books', formData);
      }
      setIsModalOpen(false);
      setEditingBook(null);
      setFormData({ title: '', price: 0, stock: 0, category_id: 1, publisher_id: 1 });
      fetchBooks();
    } catch (err) { alert("Error saving book"); }
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      price: book.price,
      stock: book.stock,
      category_id: categories.find(c => c.name === book.category)?.category_id || 1,
      publisher_id: publishers.find(p => p.name === book.publisher)?.publisher_id || 1
    });
  };

  const handlePlaceOrder = async (book) => {
    try {
      const orderData = {
        customer_id: currentCustomerId,
        items: [{ book_id: book.book_id, quantity: 1 }]
      };
      await api.post('/orders', orderData);
      alert("Order placed successfully! Check 'My Orders' for status.");
      fetchBooks(); // Refresh to show stock change
    } catch (err) {
      alert("Order failed: " + (err.response?.data?.detail || "Low stock"));
    }
  };

  const filteredBooks = books.filter(book => 
    book.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold">{isCustomer ? 'Book Store' : 'Books Library'}</h2>
          <p className="text-gray-400">Total {books.length} publications available.</p>
        </div>
        {!isCustomer && (
          <button 
            onClick={() => { setEditingBook(null); setIsModalOpen(true); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> Add New Book
          </button>
        )}
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Search by title..." 
            className="w-full bg-card border border-gray-700 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-accent-blue"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="px-4 py-3 bg-card border border-gray-700 rounded-xl hover:bg-white/5 transition-colors">
          <Filter size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="glass-card overflow-hidden !p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-800 bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Title</th>
                <th className="px-6 py-4 font-semibold">Author</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Stock</th>
                <th className="px-6 py-4 font-semibold">Publisher</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-6 py-10 text-center text-gray-500 animate-pulse">Loading Books...</td>
                </tr>
              ) : filteredBooks.length === 0 ? (
                <tr>
                   <td colSpan="7" className="px-6 py-10 text-center text-gray-500">No books found matching your search.</td>
                </tr>
              ) : filteredBooks.map((book, i) => (
                <motion.tr 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  key={book.book_id} 
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="px-6 py-4 font-medium text-white">{book.title}</td>
                  <td className="px-6 py-4 text-gray-400">{book.authors || 'N/A'}</td>
                  <td className="px-6 py-4 text-gray-400">
                    <span className="px-2 py-1 rounded-md bg-accent-blue/10 text-accent-blue text-xs border border-accent-blue/20">
                      {book.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white font-semibold">${book.price}</td>
                  <td className="px-6 py-4 text-gray-400 font-mono">
                    <span className={`${book.stock < 10 ? 'text-red-400' : 'text-gray-400'}`}>
                      {book.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{book.publisher}</td>
                  <td className="px-6 py-4">
                    {isCustomer ? (
                      <button 
                         onClick={() => handlePlaceOrder(book)}
                         className="px-4 py-1.5 bg-accent-blue/10 text-accent-blue rounded-lg text-sm font-bold hover:bg-accent-blue hover:text-white transition-all"
                      >
                        Order Now
                      </button>
                    ) : (
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openEditModal(book)}
                          className="p-1.5 hover:bg-accent-blue/10 text-accent-blue rounded-lg transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(book.book_id)}
                          className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card w-full max-w-lg"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white"><X /></button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Book Title</label>
                  <input 
                    required type="text" value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full bg-white/5 border border-gray-700 rounded-xl p-3 focus:border-accent-blue outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Price ($)</label>
                    <input 
                      required type="number" step="0.01" value={formData.price}
                      onChange={e => setFormData({...formData, price: e.target.value})}
                      className="w-full bg-white/5 border border-gray-700 rounded-xl p-3 focus:border-accent-blue outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Stock</label>
                    <input 
                      required type="number" value={formData.stock}
                      onChange={e => setFormData({...formData, stock: e.target.value})}
                      className="w-full bg-white/5 border border-gray-700 rounded-xl p-3 focus:border-accent-blue outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                    <select 
                      value={formData.category_id}
                      onChange={e => setFormData({...formData, category_id: e.target.value})}
                      className="w-full bg-white/5 border border-gray-700 rounded-xl p-3 focus:border-accent-blue outline-none appearance-none"
                    >
                      {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Publisher</label>
                    <select 
                      value={formData.publisher_id}
                      onChange={e => setFormData({...formData, publisher_id: e.target.value})}
                      className="w-full bg-white/5 border border-gray-700 rounded-xl p-3 focus:border-accent-blue outline-none appearance-none"
                    >
                      {publishers.map(p => <option key={p.publisher_id} value={p.publisher_id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full btn-primary mt-4">
                  {editingBook ? 'Save Changes' : 'Create Book'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BooksPage;
