"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function PlatformPage() {
  // Financial states initialized to zero
  const [platformBalance, setPlatformBalance] = useState(0.00);
  const [totalDepositFees, setTotalDepositFees] = useState(0.00);
  const [totalWithdrawalFees, setTotalWithdrawalFees] = useState(0.00);
  const [totalRevenue, setTotalRevenue] = useState(0.00);
  const [todayFees, setTodayFees] = useState(0.00);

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
            <h1 className="text-2xl font-bold text-white">Platform Financials</h1>
            <p className="text-sm text-[#9096a2]">Live overview of platform balances and fee performance</p>
          </header>

          {/* Financial Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Platform Balance</p>
              <p className="text-xl font-bold text-white mt-2 font-mono">${platformBalance.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Today's Fees</p>
              <p className="text-xl font-bold text-[#f0b90b] mt-2 font-mono">${todayFees.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Total Deposit Fees</p>
              <p className="text-xl font-bold text-[#0ecb81] mt-2 font-mono">${totalDepositFees.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Total Withdrawal Fees</p>
              <p className="text-xl font-bold text-[#f0b90b] mt-2 font-mono">${totalWithdrawalFees.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Total Revenue</p>
              <p className="text-xl font-bold text-white mt-2 font-mono">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}