"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function UserPage() {
  // Initialized to 0 - update these via fetch/useEffect from your backend
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [suspendedUsers, setSuspendedUsers] = useState(0);

  const menuItems = [
    { name: 'Dashboard', path: '/admin' },
    { name: 'Deposit', path: '/admin/deposit' },
    { name: 'Withdrawal', path: '/admin/withdrawal' },
    { name: 'Users', path: '/admin/users' },
    { name: 'Transactions', path: '/admin/transaction' },
    { name: 'Fees', path: '/admin/fee' },
    { name: 'Platform', path: '/admin/platform' },
    { name: 'Settings', path: '/admin/settings' },
  ];

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] flex" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#2b3139] bg-[#161a1e] p-6 flex flex-col h-screen sticky top-0 shrink-0">
        <div className="mb-10">
          <h2 className="text-xl font-extrabold text-white">maz<span className="text-[#f0b90b]">Admin</span></h2>
        </div>
        <nav className="space-y-4 flex-1">
          {menuItems.map((item) => (
            <Link key={item.name} href={item.path} className="block text-sm text-[#9096a2] hover:text-[#f0b90b] transition">
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <header>
            <h1 className="text-2xl font-bold text-white">User Management</h1>
            <p className="text-sm text-[#9096a2]">Manage platform users and account statuses</p>
          </header>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Total Users</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{totalUsers}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Active Users</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{activeUsers}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Suspended</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{suspendedUsers}</p>
            </div>
          </div>

          {/* User Table Placeholder */}
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-[#2b3139]">
              <h2 className="font-bold text-white">Registered Accounts</h2>
            </div>
            <div className="text-center py-20 text-[#474d57] text-sm">
              No user data available. Connect database to populate list.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}