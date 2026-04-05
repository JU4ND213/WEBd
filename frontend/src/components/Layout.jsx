import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import BackButton from './BackButton';
import { useLocation } from 'react-router-dom';

export default function Layout({ children }) {
  const location = useLocation();
  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {!isDashboard && (
            <div className="mb-6 flex items-center justify-between">
              <BackButton />
              <div className="h-px flex-1 bg-gray-200 mx-6 opacity-30 shadow-inner" />
            </div>
          )}
          <div className="animate-fade-in focus:outline-none" tabIndex="-1">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
