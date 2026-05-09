import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

export default function Layout() {
  const navigate = useNavigate();
  
  // Lazy initialization - load user from localStorage saat mount
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-700 text-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold">AjuSurat</Link>
          
          <nav className="flex items-center gap-6">
            {!user ? (
              <>
                <Link to="/" className="hover:underline">Beranda</Link>
                <Link to="/submit" className="hover:underline">Ajukan Surat</Link>
                <Link to="/track" className="hover:underline">Lacak Status</Link>
                <Link to="/login" className="bg-white text-blue-700 px-4 py-1.5 rounded font-medium hover:bg-blue-50">
                  Login Petugas
                </Link>
              </>
            ) : (
              <>
                <Link to="/admin" className="hover:underline">Dashboard</Link>
                <span className="text-blue-100">
                  {user.full_name} ({user.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 px-4 py-1.5 rounded font-medium hover:bg-red-600"
                >
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      
      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-4">
        <div className="container mx-auto px-4 text-center text-sm">
          AjuSurat © 2026 — Sistem Pengajuan Surat Online Kelurahan Jatisari
        </div>
      </footer>
    </div>
  );
}