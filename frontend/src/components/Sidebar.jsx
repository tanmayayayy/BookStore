import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  ShoppingCart, 
  CreditCard, 
  ShoppingBag,
  Library 
} from 'lucide-react';

const Sidebar = ({ isAdmin }) => {
  const adminLinks = [
    { to: '/admin/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/admin/books', icon: <BookOpen size={20} />, label: 'Books' },
    { to: '/admin/customers', icon: <Users size={20} />, label: 'Customers' },
    { to: '/admin/orders', icon: <ShoppingCart size={20} />, label: 'Orders' },
  ];

  const customerLinks = [
    { to: '/customer/store', icon: <Library size={20} />, label: 'Browse Store' },
    { to: '/customer/my-orders', icon: <ShoppingBag size={20} />, label: 'My Orders' },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  return (
    <aside className="w-72 border-r border-gray-800 flex flex-col bg-background/50 backdrop-blur-xl">
      <Link to="/" className="p-8 flex items-center gap-3 group hover:opacity-80 transition-all">
        <div className="w-10 h-10 bg-gradient-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent-blue/40 rotate-3 group-hover:rotate-0 transition-transform">
          <Library className="text-white" size={24} />
        </div>
        <h1 className="text-2xl font-black tracking-tighter text-white uppercase">
          {isAdmin ? 'Admin Panel' : 'Reader Portal'}
        </h1>
      </Link>
      
      <nav className="flex-1 px-4 space-y-1.5 mt-8">
        <p className="px-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">
          {isAdmin ? 'Administration' : 'Member Services'}
        </p>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => 
              `nav-link group relative ${isActive ? 'nav-link-active' : ''}`
            }
          >
            {link.icon}
            <span className="font-medium">{link.label}</span>
            <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-accent-blue opacity-0 group-[.nav-link-active]:opacity-100 transition-opacity"></div>
          </NavLink>
        ))}
      </nav>

      <div className="p-6">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">DBMS Mode</p>
          <div className="flex items-center gap-2 text-sm text-green-400">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            Raw SQL Active
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
