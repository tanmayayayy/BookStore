import React from 'react';
import { Bell, Search, User } from 'lucide-react';

const Header = ({ isCustomer }) => {
  const handleNotification = () => {
    alert(isCustomer 
      ? "Welcome Reader! You have 1 new recommendation based on your recent purchase." 
      : "System Alert: All database triggers and ACID parameters are functioning within normal thresholds.");
  };

  return (
    <header className="h-20 border-b border-gray-800 flex items-center justify-between px-8 bg-background/50 backdrop-blur-md sticky top-0 z-40 transition-all">
      <div className="relative w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input 
          type="text" 
          placeholder="Search books, customers..." 
          className="w-full bg-white/5 border border-gray-700 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:border-accent-blue transition-colors"
        />
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={handleNotification}
          className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors relative"
        >
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-accent-blue rounded-full border border-background animate-pulse"></span>
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-gray-800">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{isCustomer ? 'Reader Member' : 'BMS Admin'}</p>
            <p className="text-xs text-gray-500">{isCustomer ? 'Logged in as Tanmay' : 'Database Manager'}</p>
          </div>
          <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 overflow-hidden">
            {isCustomer ? (
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Tanmay" alt="Avatar" />
            ) : (
               <User size={20} className="text-gray-400" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
