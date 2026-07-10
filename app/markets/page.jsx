"use client";

import React, { useState, useEffect } from 'react';
import Link from "next/link";

export default function MarketPage() {
  // Live Price Stream Metrics States
  const [marketData, setMarketData] = useState({
    btc: { name: 'Bitcoin', symbol: 'BTC', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
    eth: { name: 'Ethereum', symbol: 'ETH', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
    bnb: { name: 'BNB', symbol: 'BNB', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
    sol: { name: 'Solana', symbol: 'SOL', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
    xrp: { name: 'Ripple', symbol: 'XRP', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
    pi: { name: 'Pi Network', symbol: 'PI', price: 0, change: 0, high: 0, low: 0, volume: 0, marketCap: 0 },
  });
  const [loading, setLoading] = useState(true);
  
  // Market Search & Tab Category Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // Options: "all" | "layer1" | "ecosystem"

  // Fetch live asset statistics metrics from CoinGecko baseline channels
  useEffect(() => {
    async function fetchMarketPagePrices() {
      try {
        const response = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple,pi-network&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_24hr_high=true&include_24hr_low=true&include_market_cap=true'
        );
        if (!response.ok) throw new Error('Network price metrics rejected');
        const data = await response.json();

        setMarketData({
          btc: { name: 'Bitcoin', symbol: 'BTC', category: 'layer1', price: data.bitcoin?.usd || 0, change: data.bitcoin?.usd_24h_change || 0, high: data.bitcoin?.usd_24h_high || 0, low: data.bitcoin?.usd_24h_low || 0, volume: data.bitcoin?.usd_24h_vol || 0, marketCap: data.bitcoin?.usd_market_cap || 0 },
          eth: { name: 'Ethereum', symbol: 'ETH', category: 'layer1', price: data.ethereum?.usd || 0, change: data.ethereum?.usd_24h_change || 0, high: data.ethereum?.usd_24h_high || 0, low: data.ethereum?.usd_24h_low || 0, volume: data.ethereum?.usd_24h_vol || 0, marketCap: data.ethereum?.usd_market_cap || 0 },
          bnb: { name: 'BNB', symbol: 'BNB', category: 'layer1', price: data.binancecoin?.usd || 0, change: data.binancecoin?.usd_24h_change || 0, high: data.binancecoin?.usd_24h_high || 0, low: data.binancecoin?.usd_24h_low || 0, volume: data.binancecoin?.usd_24h_vol || 0, marketCap: data.binancecoin?.usd_market_cap || 0 },
          sol: { name: 'Solana', symbol: 'SOL', category: 'layer1', price: data.solana?.usd || 0, change: data.solana?.usd_24h_change || 0, high: data.solana?.usd_24h_high || 0, low: data.solana?.usd_24h_low || 0, volume: data.solana?.usd_24h_vol || 0, marketCap: data.solana?.usd_market_cap || 0 },
          xrp: { name: 'Ripple', symbol: 'XRP', category: 'layer1', price: data.ripple?.usd || 0, change: data.ripple?.usd_24h_change || 0, high: data.ripple?.usd_24h_high || 0, low: data.ripple?.usd_24h_low || 0, volume: data.ripple?.usd_24h_vol || 0, marketCap: data.ripple?.usd_market_cap || 0 },
          pi: { name: 'Pi Network', symbol: 'PI', category: 'ecosystem', price: data['pi-network']?.usd || 0, change: data['pi-network']?.usd_24h_change || 0, high: data['pi-network']?.usd_24h_high || 0, low: data['pi-network']?.usd_24h_low || 0, volume: data['pi-network']?.usd_24h_vol || 0, marketCap: data['pi-network']?.usd_market_cap || 0 },
        });
        setLoading(false);
      } catch (error) {
        console.error("Pricing interface update block error:", error);
        setLoading(false);
      }
    }

    fetchMarketPagePrices();
    const metricsInterval = setInterval(fetchMarketPagePrices, 30000);
    return () => clearInterval(metricsInterval);
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: value < 1 ? 4 : 2,
      maximumFractionDigits: value < 1 ? 4 : 2
    }).format(value);
  };

  const formatLargeNumbers = (value) => {
    if (!value || value === 0) return "$0.00";
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return formatCurrency(value);
  };

  const renderPercentage = (value) => {
    const isPositive = value >= 0;
    return (
      <span className={`font-sans font-medium tracking-tight ${isPositive ? "text-[#0ecb81]" : "text-[#f6465d]"}`}>
        {isPositive ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`}
      </span>
    );
  };

  // Process search filters and structural category checks concurrently
  const filteredAssets = Object.values(marketData).filter((token) => {
    const matchesSearch = token.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          token.symbol.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || token.category === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] font-sans min-h-screen selection:bg-[#f0b90b]/30 tracking-normal antialiased">
      
      {/* HEADER SECTION METRICS CARD ROW */}
      <section className="bg-[#161a1e] border-b border-[#2b3139] py-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div className="bg-[#0b0e11] border border-[#2b3139] p-4 rounded-xl">
            <span className="text-[11px] uppercase tracking-wider text-[#9096a2] font-semibold font-sans">24h Market Volume</span>
            <p className="text-xl font-bold text-white mt-1 font-sans tracking-tight">
              {loading ? "---" : formatLargeNumbers(Object.values(marketData).reduce((acc, t) => acc + t.volume, 0))}
            </p>
            <span className="text-[10px] text-[#0ecb81] block mt-1 font-sans font-medium">▲ Decentralized Flow Active</span>
          </div>

          <div className="bg-[#0b0e11] border border-[#2b3139] p-4 rounded-xl">
            <span className="text-[11px] uppercase tracking-wider text-[#9096a2] font-semibold font-sans">Dominant Asset Pair</span>
            <p className="text-xl font-bold text-[#f0b90b] mt-1 font-sans tracking-tight">BTC / USD</p>
            <span className="text-[10px] text-[#9096a2] block mt-1 font-sans">Slippage Tolerance: sub-0.01%</span>
          </div>

          <div className="bg-[#0b0e11] border border-[#2b3139] p-4 rounded-xl">
            <span className="text-[11px] uppercase tracking-wider text-[#9096a2] font-semibold font-sans">Network Gas State</span>
            <p className="text-xl font-bold text-white mt-1 font-sans tracking-tight">14 Gwei</p>
            <span className="text-[10px] text-[#0ecb81] block mt-1 font-sans font-medium">Optimized Speed Standard</span>
          </div>

          <div className="bg-[#0b0e11] border border-[#2b3139] p-4 rounded-xl">
            <span className="text-[11px] uppercase tracking-wider text-[#9096a2] font-semibold font-sans">Node Synchronization</span>
            <p className="text-xl font-bold text-[#0ecb81] mt-1 font-sans tracking-tight">100% Operational</p>
            <span className="text-[10px] text-[#474d57] block mt-1 font-sans">SSL Certificate Encrypted</span>
          </div>

        </div>
      </section>

      {/* SEARCH AND MAIN TRACKING INTERFACE SECTION */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Title Block and Realtime Controls Layout */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between pb-6 mb-8 gap-6 border-b border-[#2b3139]/60">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-sans">Live Cryptosphere Quotes</h1>
            <p className="text-sm text-[#9096a2] mt-1 font-sans">Analyze asset performance spreads, historical caps, and cross-chain metrics.</p>
          </div>

          {/* Search Bar Input Container */}
          <div className="w-full lg:w-80 relative">
            <input 
              type="text"
              placeholder="Search assets (e.g. BTC, PI...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#161a1e] border border-[#2b3139] rounded-xl p-3 pl-10 text-sm font-sans text-white focus:outline-none focus:border-[#f0b90b] placeholder-[#474d57] transition shadow-inner"
            />
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#474d57]">🔍</span>
          </div>
        </div>

        {/* Tab Filters Switcher Bar */}
        <div className="flex items-center space-x-2 mb-6 border-b border-[#2b3139] pb-px">
          <button 
            onClick={() => setActiveTab("all")}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition duration-200 font-sans ${activeTab === "all" ? "border-[#f0b90b] text-[#f0b90b]" : "border-transparent text-[#9096a2] hover:text-white"}`}
          >
            All Markets
          </button>
          <button 
            onClick={() => setActiveTab("layer1")}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition duration-200 font-sans ${activeTab === "layer1" ? "border-[#f0b90b] text-[#f0b90b]" : "border-transparent text-[#9096a2] hover:text-white"}`}
          >
            Core Layer-1 Networks
          </button>
          <button 
            onClick={() => setActiveTab("ecosystem")}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition duration-200 font-sans ${activeTab === "ecosystem" ? "border-[#f0b90b] text-[#f0b90b]" : "border-transparent text-[#9096a2] hover:text-white"}`}
          >
            Ecosystem Tokens
          </button>
        </div>

        {/* DATA CONTAINER ASSET GRID/TABLE INTERFACE */}
        <div className="w-full bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2b3139] bg-[#0b0e11]/60 text-xs text-[#9096a2] font-semibold uppercase font-sans tracking-wider">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Current Price</th>
                  <th className="px-6 py-4">24h Variance</th>
                  <th className="px-6 py-4 hidden sm:table-cell">24h High / Low Range</th>
                  <th className="px-6 py-4 hidden md:table-cell">Global Market Capitalization</th>
                  <th className="px-6 py-4 text-right">Execution Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3139] text-[14px]">
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-sm text-[#474d57] font-sans tracking-wide">
                      No live asset parameters match your filter configuration criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((token) => (
                    <tr key={token.symbol} className="hover:bg-[#2b3139]/30 transition duration-150 group">
                      
                      {/* Name Matrix Column */}
                      <td className="px-6 py-5 flex items-center space-x-3">
                        <div className="w-8 h-8 bg-[#0b0e11] border border-[#2b3139] rounded-lg flex items-center justify-center font-bold text-white text-xs font-sans">
                          {token.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <span className="font-bold text-white tracking-wide block font-sans">{token.name}</span>
                          <span className="text-[11px] text-[#9096a2] uppercase font-sans font-medium">{token.symbol} / USD</span>
                        </div>
                      </td>

                      {/* Current Fair Value Price Column */}
                      <td className="px-6 py-5 font-bold text-white font-sans tracking-tight">
                        {loading ? <div className="h-4 w-20 bg-[#2b3139] animate-pulse rounded" /> : formatCurrency(token.price)}
                      </td>

                      {/* Percent Shifts Status Bar */}
                      <td className="px-6 py-5">
                        {loading ? <div className="h-4 w-12 bg-[#2b3139] animate-pulse rounded" /> : renderPercentage(token.change)}
                      </td>

                      {/* Combined Daily Boundary Ranges */}
                      <td className="px-6 py-5 font-sans text-xs text-[#9096a2] hidden sm:table-cell tracking-tight">
                        {loading ? (
                          '---'
                        ) : (
                          <div className="space-y-0.5">
                            <div className="text-white font-medium">H: {formatCurrency(token.high)}</div>
                            <div className="text-[#474d57]">L: {formatCurrency(token.low)}</div>
                          </div>
                        )}
                      </td>

                      {/* Market Value Capital Metric */}
                      <td className="px-6 py-5 font-sans text-[#9096a2] hidden md:table-cell tracking-tight">
                        {loading ? '---' : formatLargeNumbers(token.marketCap)}
                      </td>

                      {/* Trade Button Routing Operations Link */}
                      <td className="px-6 py-5 text-right">
                        <Link 
                          href={`/trade?pair=${token.symbol.toLowerCase()}`}
                          className="inline-block bg-[#2b3139] border border-transparent text-white text-xs px-4 py-2 rounded-xl font-bold transition duration-200 uppercase tracking-wide font-sans hover:bg-[#f0b90b] hover:text-[#0b0e11] hover:shadow-md"
                        >
                          Trade Node
                        </Link>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BOTTOM METRICS WARNING BLOCK NOTICE */}
        <div className="mt-6 bg-[#161a1e] border border-[#2b3139] rounded-2xl p-4 flex items-start space-x-3">
          <span className="text-base text-[#f0b90b] mt-0.5 font-sans">⚠️</span>
          <p className="text-xs text-[#9096a2] leading-relaxed font-normal font-sans">
            <strong className="text-white font-sans">Risk Exposure Framework Protocol:</strong> Digital asset values are exposed to heightened localized volatility curves. Execution metrics are computed processing multiple decentralized data feeds continuously. Please review localized slippage thresholds prior to routing transaction keys.
          </p>
        </div>

      </section>
    </main>
  );
}