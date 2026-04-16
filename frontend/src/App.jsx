import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import BooksPage from './pages/BooksPage';
import CustomersPage from './pages/CustomersPage';
import OrdersPage from './pages/OrdersPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        {/* ADMIN PORTAL */}
        <Route
          path="/admin/*"
          element={
            <div className="flex min-h-screen bg-background text-gray-100">
              <Sidebar isAdmin={true} />
              <div className="flex-1 flex flex-col">
                <Header />
                <main className="p-8">
                  <Routes>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="books" element={<BooksPage />} />
                    <Route path="customers" element={<CustomersPage />} />
                    <Route path="orders" element={<OrdersPage />} />
                  </Routes>
                </main>
              </div>
            </div>
          }
        />

        {/* CUSTOMER PORTAL */}
        <Route
          path="/customer/*"
          element={
            <div className="flex min-h-screen bg-background text-gray-100">
              <Sidebar isAdmin={false} />
              <div className="flex-1 flex flex-col">
                <Header isCustomer={true} />
                <main className="p-8">
                  <Routes>
                     <Route path="store" element={<BooksPage isCustomer={true} />} />
                     <Route path="my-orders" element={<OrdersPage isCustomer={true} />} />
                  </Routes>
                </main>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
