"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from "@/config/firebase"; // Ensure this path matches your structure

export default function SettingsPage() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/admin/login');
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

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

        {/* Logout Button */}
        <button 
          onClick={handleLogout}
          className="w-full mt-auto text-sm text-[#ff4d4d] hover:text-[#ff7a7a] transition text-left font-medium"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1200px] mx-auto space-y-8">
          <header>
            <h1 className="text-2xl font-bold text-white">System Settings</h1>
            <p className="text-sm text-[#9096a2]">Manage global configurations and platform security</p>
          </header>

          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-8 space-y-8">
            <div className="border-b border-[#2b3139] pb-6">
              <h2 className="font-bold text-white">General Configuration</h2>
              <p className="text-xs text-[#9096a2] mt-1">Platform-wide operational settings</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-xs text-[#9096a2] uppercase">Platform Name</label>
                <input type="text" className="w-full bg-[#0b0e11] border border-[#2b3139] rounded p-3 text-white" placeholder="mazChain" />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-[#9096a2] uppercase">Maintenance Mode</label>
                <select className="w-full bg-[#0b0e11] border border-[#2b3139] rounded p-3 text-white">
                  <option>Disabled</option>
                  <option>Enabled</option>
                </select>
              </div>
            </div>

            <div className="pt-6">
              <button className="bg-[#f0b90b] text-[#0b0e11] font-bold px-8 py-3 rounded hover:bg-[#d4a509] transition">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}