"use client"
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function MarketsPage() {
  const [marketData, setMarketData] = useState({
    btc: { name: 'Bitcoin', symbol: 'BTC', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    eth: { name: 'Ethereum', symbol: 'ETH', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    bnb: { name: 'BNB', symbol: 'BNB', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    sol: { name: 'Solana', symbol: 'SOL', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    xrp: { name: 'Ripple', symbol: 'XRP', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    doge: { name: 'Dogecoin', symbol: 'DOGE', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    ada: { name: 'Cardano', symbol: 'ADA', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    trx: { name: 'TRON', symbol: 'TRX', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
    pi: { name: 'Pi Network', symbol: 'PI', price: 0, change: 0, high: 0, low: 0, volume: 0, cap: 0 },
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLiveMarketTerminal() {
      try {
        const response = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple,dogecoin,cardano,tron,pi-network&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_24hr_high=true&include_24hr_low=true&include_market_cap=true'
        );
        if (!response.ok) throw new Error('Terminal live feed rejected connection.');
        const data = await response.json();

        setMarketData({
          btc: { name: 'Bitcoin', symbol: 'BTC', price: data.bitcoin?.usd || 0, change: data.bitcoin?.usd_24h_change || 0, high: data.bitcoin?.usd_24h_high || 0, low: data.bitcoin?.usd_24h_low || 0, volume: data.bitcoin?.usd_24h_vol || 0, cap: data.bitcoin?.usd_market_cap || 0 },
          eth: { name: 'Ethereum', symbol: 'ETH', price: data.ethereum?.usd || 0, change: data.ethereum?.usd_24h_change || 0, high: data.ethereum?.usd_24h_high || 0, low: data.ethereum?.usd_24h_low || 0, volume: data.ethereum?.usd_24h_vol || 0, cap: data.ethereum?.usd_market_cap || 0 },
          bnb: { name: 'BNB', symbol: 'BNB', price: data.binancecoin?.usd || 0, change: data.binancecoin?.usd_24h_change || 0, high: data.binancecoin?.usd_24h_high || 0, low: data.binancecoin?.usd_24h_low || 0, volume: data.binancecoin?.usd_24h_vol || 0, cap: data.binancecoin?.usd_market_cap || 0 },
          sol: { name: 'Solana', symbol: 'SOL', price: data.solana?.usd || 0, change: data.solana?.usd_24h_change || 0, high: data.solana?.usd_24h_high || 0, low: data.solana?.usd_24h_low || 0, volume: data.solana?.usd_24h_vol || 0, cap: data.solana?.usd_market_cap || 0 },
          xrp: { name: 'Ripple', symbol: 'XRP', price: data.ripple?.usd || 0, change: data.ripple?.usd_24h_change || 0, high: data.ripple?.usd_24h_high || 0, low: data.ripple?.usd_24h_low || 0, volume: data.ripple?.usd_24h_vol || 0, cap: data.ripple?.usd_market_cap || 0 },
          doge: { name: 'Dogecoin', symbol: 'DOGE', price: data.dogecoin?.usd || 0, change: data.dogecoin?.usd_24h_change || 0, high: data.dogecoin?.usd_24h_high || 0, low: data.dogecoin?.usd_24h_low || 0, volume: data.dogecoin?.usd_24h_vol || 0, cap: data.dogecoin?.usd_market_cap || 0 },
          ada: { name: 'Cardano', symbol: 'ADA', price: data.cardano?.usd || 0, change: data.cardano?.usd_24h_change || 0, high: data.cardano?.usd_24h_high || 0, low: data.cardano?.usd_24h_low || 0, volume: data.cardano?.usd_24h_vol || 0, cap: data.cardano?.usd_market_cap || 0 },
          trx: { name: 'TRON', symbol: 'TRX', price: data.tron?.usd || 0, change: data.tron?.usd_24h_change || 0, high: data.tron?.usd_24h_high || 0, low: data.tron?.usd_24h_low || 0, volume: data.tron?.usd_24h_vol || 0, cap: data.tron?.usd_market_cap || 0 },
          pi: { name: 'Pi Network', symbol: 'PI', price: data['pi-network']?.usd || 0, change: data['pi-network']?.usd_24h_change || 0, high: data['pi-network']?.usd_24h_high || 0, low: data['pi-network']?.usd_24h_low || 0, volume: data['pi-network']?.usd_24h_vol || 0, cap: data['pi-network']?.usd_market_cap || 0 },
        });
        setLoading(false);
      } catch (error) {
        console.error("Error pooling terminal parameters: ", error);
        setLoading(false);
      }
    }

    fetchLiveMarketTerminal();
    const interval = setInterval(fetchLiveMarketTerminal, 30000);
    return () => clearInterval(interval);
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
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return formatCurrency(value);
  };

  const renderPercentage = (value) => {
    const isPositive = value >= 0;
    return (
      <span className={isPositive ? "text-[#0ecb81] font-medium" : "text-[#f6465d] font-medium"}>
        {isPositive ? `+${value.toFixed(2)}%` : `${value.toFixed(2)}%`}
      </span>
    );
  };

  const filteredAssets = Object.values(marketData).filter(token => 
    token.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    token.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] font-sans min-h-screen pb-24 selection:bg-[#f0b90b]/30">
      
      {/* HEADER SECTION */}
      <header className="border-b border-[#2b3139] bg-[#161a1e]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 md:space-x-3 overflow-hidden">
            <Link href="/" className="flex items-center space-x-2 group flex-shrink-0">
              <img src="/mlogo.png" alt="M Logo" className="h-7 w-auto md:h-8 object-contain" />
              <span className="text-white font-bold text-base md:text-lg tracking-tight group-hover:text-[#f0b90b] transition">mazChain</span>
            </Link>
            <span className="text-[#474d57] text-sm flex-shrink-0">/</span>
            <span className="text-[10px] md:text-xs font-semibold text-[#9096a2] uppercase tracking-wider bg-[#0b0e11] px-2 py-0.5 md:px-2.5 md:py-1 border border-[#2b3139] rounded truncate">
              Markets Terminal
            </span>
          </div>
        </div>
      </header>

      {/* MONITOR CONTROL LAYOUT */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10 pb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#2b3139] pb-6 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Live Cryptosphere Markets</h1>
            <p className="text-xs text-[#9096a2] mt-1">Real-time non-custodial decentralized indices carrying current spot value calculations.</p>
          </div>

          {/* Search Input Filter Container */}
          <div className="relative w-full md:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#474d57]">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Filter asset or ticker..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#161a1e] border border-[#2b3139] focus:border-[#f0b90b] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#474d57] focus:outline-none transition"
            />
          </div>
        </div>

        {/* RESPONSIVE LAYOUT CONTAINER ENGINE */}
        {filteredAssets.length > 0 ? (
          <>
            {/* 1. MOBILE & TABLET CARD DISPLAY ARCHITECTURE (Hidden on Desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
              {filteredAssets.map((token) => (
                <div key={token.symbol} className="bg-[#161a1e] border border-[#2b3139] rounded-xl p-4 flex flex-col justify-between space-y-4 hover:border-[#474d57] transition">
                  {/* Top Identifier Bar */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-8 h-8 bg-[#0b0e11] border border-[#2b3139] rounded-lg flex items-center justify-center font-bold text-white text-xs">
                        {token.symbol}
                      </div>
                      <div>
                        <span className="font-bold text-white text-sm block">{token.symbol} / USD</span>
                        <span className="text-[11px] text-[#9096a2]">{token.name}</span>
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs">
                      {renderPercentage(token.change)}
                    </div>
                  </div>

                  {/* Pricing Matrix Values */}
                  <div className="grid grid-cols-2 gap-2 bg-[#0b0e11]/40 border border-[#2b3139]/40 rounded-lg p-2.5 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-[#474d57] block uppercase font-sans font-bold">Index Price</span>
                      <span className="text-white font-semibold">
                        {loading ? '---' : formatCurrency(token.price)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#474d57] block uppercase font-sans font-bold">Market Cap</span>
                      <span className="text-[#9096a2]">
                        {loading ? '---' : formatLargeNumbers(token.cap)}
                      </span>
                    </div>
                    <div className="mt-1">
                      <span className="text-[10px] text-[#0ecb81]/50 block uppercase font-sans font-bold">24h High</span>
                      <span className="text-[#0ecb81]">
                        {loading ? '---' : formatCurrency(token.high)}
                      </span>
                    </div>
                    <div className="mt-1">
                      <span className="text-[10px] text-[#f6465d]/50 block uppercase font-sans font-bold">24h Low</span>
                      <span className="text-[#f6465d]">
                        {loading ? '---' : formatCurrency(token.low)}
                      </span>
                    </div>
                  </div>

                  {/* Operation Action Trigger Row */}
                  <Link href="/trade" className="w-full text-center bg-[#2b3139] hover:bg-[#f0b90b] hover:text-[#0b0e11] text-xs py-2.5 rounded-lg font-bold transition duration-200 shadow-sm block">
                    Trade {token.symbol}
                  </Link>
                </div>
              ))}
            </div>

            {/* 2. FULL DENSE SPREADSHEET TABLE CARD (Desktop Only) */}
            <div className="hidden lg:block w-full bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden shadow-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2b3139] bg-[#0b0e11]/60 text-xs text-[#9096a2] font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4.5">Core Pair Name</th>
                    <th className="px-6 py-4.5">Last Index Price</th>
                    <th className="px-6 py-4.5">24h Spread Change</th>
                    <th className="px-6 py-4.5">24h High Matrix</th>
                    <th className="px-6 py-4.5">24h Low Matrix</th>
                    <th className="px-6 py-4.5">24h Total Volume</th>
                    <th className="px-6 py-4.5">Market Capitalization</th>
                    <th className="px-6 py-4.5 text-right">Execution Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2b3139] text-sm">
                  {filteredAssets.map((token) => (
                    <tr key={token.symbol} className="hover:bg-[#2b3139]/30 transition duration-150 group">
                      <td className="px-6 py-5 flex items-center space-x-3">
                        <div className="w-8 h-8 bg-[#0b0e11] border border-[#2b3139] rounded-lg flex items-center justify-center font-bold text-white text-xs">
                          {token.symbol}
                        </div>
                        <div>
                          <span className="font-bold text-white tracking-wide block">{token.symbol} / USD</span>
                          <span className="text-[11px] text-[#9096a2]">{token.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 font-mono font-semibold text-white">
                        {loading ? <div className="h-4 w-16 bg-[#2b3139] animate-pulse rounded" /> : formatCurrency(token.price)}
                      </td>
                      <td className="px-6 py-5 font-mono">
                        {loading ? <div className="h-4 w-12 bg-[#2b3139] animate-pulse rounded" /> : renderPercentage(token.change)}
                      </td>
                      <td className="px-6 py-5 font-mono text-[#0ecb81]">
                        {loading ? '---' : formatCurrency(token.high)}
                      </td>
                      <td className="px-6 py-5 font-mono text-[#f6465d]">
                        {loading ? '---' : formatCurrency(token.low)}
                      </td>
                      <td className="px-6 py-5 font-mono text-[#9096a2]">
                        {loading ? '---' : formatLargeNumbers(token.volume)}
                      </td>
                      <td className="px-6 py-5 font-mono text-[#9096a2]">
                        {loading ? '---' : formatLargeNumbers(token.cap)}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <Link href="/trade" className="bg-[#2b3139] group-hover:bg-[#f0b90b] group-hover:text-[#0b0e11] text-xs px-4 py-2 rounded-lg font-bold transition duration-200 shadow-sm">
                          Trade Asset
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          /* Empty Search Filter Exception Window */
          <div className="w-full bg-[#161a1e] border border-[#2b3139] rounded-2xl p-12 text-center text-sm text-[#474d57] font-medium tracking-wide">
            No verified blockchain nodes matched your filter string queries.
          </div>
        )}
      </section>

    </main>
  );
}