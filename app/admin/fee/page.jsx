"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function FeePage() {
  const [totalFeesEarned, setTotalFeesEarned] = useState(0.00);
  const [pendingFeeClaims, setPendingFeeClaims] = useState(0);
  const [currentFeeRate, setCurrentFeeRate] = useState(1.5);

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

      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <header>
            <h1 className="text-2xl font-bold text-white">Fee Management</h1>
            <p className="text-sm text-[#9096a2]">Configure system fees and view revenue reports</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Total Fees Earned</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">${totalFeesEarned.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Pending Claims</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{pendingFeeClaims}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase">Current Fee Rate</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{currentFeeRate.toFixed(2)}%</p>
            </div>
          </div>

          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6">
            <h2 className="font-bold text-white mb-6">System Fee Settings</h2>
            <div className="max-w-md space-y-4">
              <div>
                <label className="text-xs text-[#9096a2] uppercase">Adjust Global Fee (%)</label>
                <input 
                  type="number" 
                  className="w-full mt-2 bg-[#0b0e11] border border-[#2b3139] rounded p-3 text-white focus:outline-none focus:border-[#f0b90b]"
                  placeholder="1.5"
                />
              </div>
              <button className="bg-[#f0b90b] text-[#0b0e11] font-bold px-6 py-2 rounded hover:bg-[#d4a509] transition">
                Update Rate
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}