"use client";

import React, { useState, useEffect } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "@/config/firebase"; 

export default function ProofOfReserves() {
  const [assets, setAssets] = useState([
    { asset: "BTC", amount: 0, valueUsd: 0, color: "#f7931a" },
    { asset: "ETH", amount: 0, valueUsd: 0, color: "#627eea" },
    { asset: "USDT", amount: 0, valueUsd: 0, color: "#26a17b" },
    { asset: "MAZ", amount: 0, valueUsd: 0, color: "#f0b90b" },
  ]);

  useEffect(() => {
    // Real-time listener for live updates from Firestore
    const q = query(collection(db, "reserve_assets"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const updatedAssets = assets.map(defaultAsset => {
        const found = snapshot.docs.find(doc => doc.data().asset === defaultAsset.asset);
        return found ? { ...defaultAsset, ...found.data() } : defaultAsset;
      });
      setAssets(updatedAssets);
    });

    return () => unsubscribe();
  }, []);

  const totalValue = assets.reduce((acc, curr) => acc + curr.valueUsd, 0);

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="max-w-[1440px] mx-auto">
        
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-4">
            Proof of <span className="text-[#f0b90b]">Reserves</span>
          </h1>
          <p className="text-[#9096a2] max-w-xl text-sm leading-relaxed">
            Real-time, verifiable data on liquidity and collateral backing.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl">
            <h3 className="text-[#9096a2] text-xs uppercase tracking-widest mb-2">Total Reserve Value</h3>
            <p className="text-3xl font-bold text-white">${totalValue.toLocaleString()}</p>
          </div>
          <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl">
            <h3 className="text-[#9096a2] text-xs uppercase tracking-widest mb-2">Collateral Ratio</h3>
            <p className="text-3xl font-bold text-[#0ecb81]">100%+</p>
          </div>
          <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl">
            <h3 className="text-[#9096a2] text-xs uppercase tracking-widest mb-2">Last Sync</h3>
            <p className="text-3xl font-bold text-white">Live</p>
          </div>
        </div>

        <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#474d57] text-[10px] uppercase tracking-widest border-b border-[#2b3139]">
                <th className="px-8 py-4">Asset</th>
                <th className="px-8 py-4">Balance</th>
                <th className="px-8 py-4">Value (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2b3139]">
              {assets.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#1e2329] transition-colors">
                  <td className="px-8 py-6 font-bold text-white flex items-center">
                    <span className="w-2 h-2 rounded-full mr-3" style={{ backgroundColor: item.color }} />
                    {item.asset}
                  </td>
                  <td className="px-8 py-6 font-mono text-white">{item.amount.toLocaleString()}</td>
                  <td className="px-8 py-6 text-white">${item.valueUsd.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}