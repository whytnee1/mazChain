"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function DepositPage() {
  // Live states initialized to zero
  const [totalVolume, setTotalVolume] = useState(0.00);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [activeGateways, setActiveGateways] = useState(0);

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
      {/* Sidebar: Sticky and fixed height */}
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

      {/* Main Content: Scrolls independently */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <header>
            <h1 className="text-2xl font-bold text-white">Deposit Management</h1>
            <p className="text-sm text-[#9096a2]">Monitor and verify incoming user deposits in real-time</p>
          </header>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Total Volume</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">${totalVolume.toFixed(2)}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Pending Requests</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{pendingRequests}</p>
            </div>
            <div className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl">
              <p className="text-xs text-[#9096a2] uppercase tracking-wider">Active Gateways</p>
              <p className="text-2xl font-bold text-white mt-2 font-mono">{activeGateways}</p>
            </div>
          </div>

          {/* Deposit Ledger */}
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-[#2b3139]">
              <h2 className="font-bold text-white">Live Deposit Ledger</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-[#0b0e11] text-[#9096a2] uppercase text-[10px] tracking-wider">
                    <th className="px-6 py-4">Transaction ID</th>
                    <th className="px-6 py-4">User Email</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Gateway</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2b3139]">
                  <tr className="text-[#474d57]">
                    <td className="px-6 py-12 text-center" colSpan="6">
                      No pending deposits at this time.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}