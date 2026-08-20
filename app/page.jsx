"use client";

import React, { useState, useEffect } from 'react';
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Home() {
  const { data: session, status: sessionStatus } = useSession();
  
  // Market Ticker Pricing States
  const [marketData, setMarketData] = useState({
    btc: { name: 'Bitcoin', symbol: 'BTC', price: 0, change: 0, high: 0, volume: 0 },
    eth: { name: 'Ethereum', symbol: 'ETH', price: 0, change: 0, high: 0, volume: 0 },
    bnb: { name: 'BNB', symbol: 'BNB', price: 0, change: 0, high: 0, volume: 0 },
    sol: { name: 'Solana', symbol: 'SOL', price: 0, change: 0, high: 0, volume: 0 },
    xrp: { name: 'Ripple', symbol: 'XRP', price: 0, change: 0, high: 0, volume: 0 },
    pi: { name: 'Pi Network', symbol: 'PI', price: 0, change: 0, high: 0, volume: 0 },
  });
  const [loading, setLoading] = useState(true);

  // User Balances State
  const [userBalances, setUserBalances] = useState({
    USD: 0.00, 
    BTC: 0.0000,
    ETH: 0.0000,
  });

  // Deposit Modal Workflow UI States
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("USD");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Conversion rates baseline mapping
  const standardConversionRates = { USD: 1, NGN: 1500, GHS: 15, KES: 130, ZAR: 18 };

  // Fetch Flutterwave inline script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.flutterwave.com/v3.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Fetch live asset prices from CoinGecko engine
  useEffect(() => {
    async function fetchLandingPrices() {
      try {
        const response = await fetch(
          'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple,pi-network&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_24hr_high=true'
        );
        if (!response.ok) throw new Error('Data fetch failed');
        const data = await response.json();

        setMarketData({
          btc: { name: 'Bitcoin', symbol: 'BTC', price: data.bitcoin?.usd || 0, change: data.bitcoin?.usd_24h_change || 0, high: data.bitcoin?.usd_24h_high || 0, volume: data.bitcoin?.usd_24h_vol || 0 },
          eth: { name: 'Ethereum', symbol: 'ETH', price: data.ethereum?.usd || 0, change: data.ethereum?.usd_24h_change || 0, high: data.ethereum?.usd_24h_high || 0, volume: data.ethereum?.usd_24h_vol || 0 },
          bnb: { name: 'BNB', symbol: 'BNB', price: data.binancecoin?.usd || 0, change: data.binancecoin?.usd_24h_change || 0, high: data.binancecoin?.usd_24h_high || 0, volume: data.binancecoin?.usd_24h_vol || 0 },
          sol: { name: 'Solana', symbol: 'SOL', price: data.solana?.usd || 0, change: data.solana?.usd_24h_change || 0, high: data.solana?.usd_24h_high || 0, volume: data.solana?.usd_24h_vol || 0 },
          xrp: { name: 'Ripple', symbol: 'XRP', price: data.ripple?.usd || 0, change: data.ripple?.usd_24h_change || 0, high: data.ripple?.usd_24h_high || 0, volume: data.ripple?.usd_24h_vol || 0 },
          pi: { name: 'Pi Network', symbol: 'PI', price: data['pi-network']?.usd || 0, change: data['pi-network']?.usd_24h_change || 0, high: data['pi-network']?.usd_24h_high || 0, volume: data['pi-network']?.usd_24h_vol || 0 },
        });
        setLoading(false);
      } catch (error) {
        console.error("Error updates on metrics engine:", error);
        setLoading(false);
      }
    }

    fetchLandingPrices();
    const interval = setInterval(fetchLandingPrices, 30000); 
    return () => clearInterval(interval);
  }, []);

  // Flutterwave Interactive Deposit Gateway Trigger
  const handleFlutterwavePayment = () => {
    if (!depositAmount || isNaN(depositAmount) || parseFloat(depositAmount) <= 0) {
      alert("Please specify a valid deposit amount.");
      return;
    }

    const parsedAmount = parseFloat(depositAmount);
    const currentRate = standardConversionRates[selectedCurrency] || 1;
    const amountInUSD = parsedAmount / currentRate;

    // Minimum deposit requirement set to 5 USD
    if (amountInUSD < 5) {
      const neededMinAmount = 5 * currentRate;
      alert(`Minimum deposit requirement is $5.00 USD value. For ${selectedCurrency}, please enter at least ${neededMinAmount} ${selectedCurrency}.`);
      return;
    }

    if (!window.FlutterwaveCheckout) {
      alert("Payment gateway interface loading... Please try again in a few seconds.");
      return;
    }

    setIsProcessingPayment(true);
    const referenceId = `maz-${Date.now()}`;

    window.FlutterwaveCheckout({
      public_key: process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY,
      tx_ref: referenceId,
      amount: parsedAmount,
      currency: selectedCurrency,
      payment_options: "card, banktransfer, account, ussd",
      customer: {
        email: session?.user?.email || "witneyd.da@gmail.com",
        name: session?.user?.name || "Mazchain Guest Trader",
      },
      customizations: {
        title: "mazChain Wallet Core",
        description: `Deposit Funding into System Account Portfolio`,
        logo: "https://mazchain.com/Mlogo.png",
      },
      callback: function (data) {
        setIsProcessingPayment(false);
        setShowBuyModal(false);
        
        if (data.status === "successful" || data.status === "completed") {
          // Calculate 1.5% fee for admin and credit the remainder to user
          const adminFee = amountInUSD * 0.015;
          const creditedAmount = amountInUSD - adminFee;
          
          setUserBalances(prev => ({
            ...prev,
            USD: prev.USD + creditedAmount
          }));

          alert(`Transaction Successful! Your account has been credited with $${creditedAmount.toFixed(2)} USD (1.5% service fee applied).`);
          setDepositAmount("");
        } else {
          alert("Payment routing declined or closed prematurely.");
        }
      },
      onclose: function () {
        setIsProcessingPayment(false);
      },
    });
  };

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

  const topAssets = Object.values(marketData);

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] min-h-screen selection:bg-[#f0b90b]/30 tracking-normal antialiased" style={{ fontFamily: 'Arial, sans-serif' }}>

       {/* Background Image Container */}

      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-8 pointer-events-none">

        <div className="relative w-full h-full max-w-[600px] max-h-[600px]">
          <Image 
            src="/mazcahinlogo.jpg" 
            alt="Background" 
            fill 
            className="object-contain"
            priority
          />
        </div>
      </div>
      
      {/* SECTION 1: HERO CONTAINER & WALLET SNAPSHOT */}
      <section className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-start overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-[#f0b90b]/5 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="space-y-6 z-10">
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-5 shadow-xl max-w-md">
            <div className="flex items-center justify-between border-b border-[#2b3139] pb-3 mb-3">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-[#f0b90b]" />
                <span className="text-xs uppercase font-bold tracking-wider text-[#9096a2]">Live Balance Dashboard</span>
              </div>
              {session?.user && (
                <span className="text-[10px] font-mono bg-slate-800 text-amber-300 px-2 py-0.5 rounded border border-slate-700">
                  Verified Node
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#474d57] font-semibold">Total Fiat Value Balance</p>
                <p className="text-3xl font-mono font-bold text-white mt-1">
                  {formatCurrency(userBalances.USD)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#2b3139]/60 text-xs font-mono">
                <div className="bg-[#0b0e11] p-2 rounded border border-[#2b3139]">
                  <span className="text-[#9096a2] block mb-0.5">BTC Wallet</span>
                  <span className="text-white font-bold">{userBalances.BTC.toFixed(4)} BTC</span>
                </div>
                <div className="bg-[#0b0e11] p-2 rounded border border-[#2b3139]">
                  <span className="text-[#9096a2] block mb-0.5">ETH Wallet</span>
                  <span className="text-white font-bold">{userBalances.ETH.toFixed(4)} ETH</span>
                </div>
              </div>

              <button 
                onClick={() => setShowBuyModal(true)}
                className="max-md:py-1 max-md:px-3 w-full mt-2 bg-[#0ecb81] hover:bg-[#10dc8c] text-[#0b0e11] font-bold py-2.5 px-4 rounded-xl text-center text-xs tracking-wide transition shadow-md flex items-center justify-center space-x-1"
              >
                <span>⚡</span>
                <span>Buy Crypto / Deposit via Flutterwave</span>
              </button>
            </div>
          </div>

          <div className="inline-flex items-center space-x-2 bg-[#161a1e] border border-[#2b3139] px-3 py-1.5 rounded-full text-xs text-[#9096a2]">
            <span className="w-2 h-2 rounded-full bg-[#0ecb81] animate-pulse" />
            <span>Real-time Secure Node Broadcast Active</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Buy, Trade, and Hold Crypto on <span className="text-[#f0b90b]">mazChain</span>
          </h1>
          <p className="text-sm sm:text-base text-[#9096a2] max-w-[500px] leading-relaxed font-normal">
            Trade in global markets with very fast transactions. Connect your personal crypto wallet and start growing your digital assets today.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
            <Link href="/connect" className="bg-[#f0b90b] text-[#0b0e11] hover:bg-[#f8d153] px-8 py-4 rounded-xl font-bold text-center transition shadow-lg text-sm tracking-wide">
              Connect Wallet
            </Link>
            <a href="/livemarket" className="bg-[#161a1e] text-white hover:bg-[#2b3139]/70 border border-[#2b3139] px-8 py-4 rounded-xl font-semibold text-center transition text-sm tracking-wide">
              View Live Markets
            </a>
          </div>
        </div>

        <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 shadow-2xl relative z-10 lg:w-[90%] justify-self-center w-full lg:mt-0 mt-6">
          <div className="flex items-center justify-between border-b border-[#2b3139] pb-4 mb-4">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-[#f6465d]" />
              <span className="w-3 h-3 rounded-full bg-[#f0b90b]" />
              <span className="w-3 h-3 rounded-full bg-[#0ecb81]" />
            </div>
            <div className="text-xs text-[#474d57] font-mono tracking-wider">SECURE TRADING MATRIX</div>
          </div>
          
          <div className="space-y-4">
            {topAssets.slice(0, 3).map((token) => (
              <div key={token.symbol} className="bg-[#0b0e11] border border-[#2b3139] rounded-xl p-4 flex items-center justify-between animate-fadeIn">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#161a1e] border border-[#2b3139] rounded-lg flex items-center justify-center font-bold text-white text-sm">
                    {token.symbol}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-wide">{token.name}</h4>
                    <span className="text-xs text-[#9096a2] uppercase font-mono">{token.symbol} / USD</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white font-mono">
                    {loading ? '---' : formatCurrency(token.price)}
                  </p>
                  <p className="text-xs mt-0.5">{loading ? '---' : renderPercentage(token.change)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: LIVE METRICS TICKER ROW */}
      <section id="markets" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-[#2b3139]">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Market Overview</h2>
            <p className="text-xs text-[#9096a2] mt-1">Live Assets updates.</p>
          </div>
          <div className="h-px bg-[#2b3139] flex-grow mx-8 hidden lg:block" />
          <div className="text-xs text-[#9096a2] font-mono whitespace-nowrap bg-[#161a1e] px-3 py-1.5 border border-[#2b3139] rounded">
            DATA INTERVAL REFRESH: <span className="text-[#f0b90b] font-bold">30S</span>
          </div>
        </div>

        <div className="w-full bg-[#161a1e] border border-[#2b3139] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2b3139] bg-[#0b0e11]/60 text-xs text-[#9096a2] font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Asset Pair</th>
                  <th className="px-6 py-4">Last Price</th>
                  <th className="px-6 py-4">24h Change</th>
                  <th className="px-6 py-4 hidden sm:table-cell">24h High</th>
                  <th className="px-6 py-4 hidden md:table-cell">24h Total Volume</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3139] text-sm">
                {topAssets.map((token) => (
                  <tr key={token.symbol} className="hover:bg-[#2b3139]/30 transition duration-150 group">
                    <td className="px-6 py-5 flex items-center space-x-3">
                      <span className="font-bold text-white tracking-wide">{token.symbol}</span>
                      <span className="text-xs text-[#474d57]">/</span>
                      <span className="text-xs text-[#9096a2] font-normal">{token.name}</span>
                    </td>
                    <td className="px-6 py-5 font-mono font-semibold text-white">
                      {loading ? <div className="h-4 w-16 bg-[#2b3139] animate-pulse rounded" /> : formatCurrency(token.price)}
                    </td>
                    <td className="px-6 py-5 font-mono">
                      {loading ? <div className="h-4 w-12 bg-[#2b3139] animate-pulse rounded" /> : renderPercentage(token.change)}
                    </td>
                    <td className="px-6 py-5 font-mono text-[#9096a2] hidden sm:table-cell">
                      {loading ? '---' : formatCurrency(token.high)}
                    </td>
                    <td className="px-6 py-5 font-mono text-[#9096a2] hidden md:table-cell">
                      {loading ? '---' : formatLargeNumbers(token.volume)}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link href="/trade" className="bg-[#2b3139] group-hover:bg-[#f0b90b] group-hover:text-[#0b0e11] text-white text-xs px-4 py-2 rounded font-bold transition duration-200 uppercase tracking-wider">
                        Trade
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: FEATURES GRID */}
      <section className="bg-[#161a1e]/40 border-t border-b border-[#2b3139] py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-[600px] mx-auto mb-16 space-y-3">
            <h2 className="text-3xl font-bold text-white tracking-tight">Engineered for Modern Web3 Trading</h2>
            <p className="text-sm text-[#9096a2] leading-relaxed font-normal">
              Experience security protocols, liquidity matching engines, and non-custodial operations all nested under one core architecture.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl space-y-4 hover:border-[#474d57] transition">
              <div className="w-12 h-12 bg-[#f0b90b]/10 rounded-xl flex items-center justify-center text-[#f0b90b]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">Non-Custodial Security</h3>
              <p className="text-xs sm:text-sm text-[#9096a2] leading-relaxed font-normal">
                Your keys, your assets. Mazchain never collects your personal private keys. Your assets remain secure inside your authorized extensions.
              </p>
            </div>

            <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl space-y-4 hover:border-[#474d57] transition">
              <div className="w-12 h-12 bg-[#0ecb81]/10 rounded-xl flex items-center justify-center text-[#0ecb81]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">Ultra-Low Latency Execution</h3>
              <p className="text-xs sm:text-sm text-[#9096a2] leading-relaxed font-normal">
                Orders are processed instantaneously using smart order routing pipelines to catch perfect spread fills with zero slippage drops.
              </p>
            </div>

            <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl space-y-4 hover:border-[#474d57] transition">
              <div className="w-12 h-12 bg-[#3B99FC]/10 rounded-xl flex items-center justify-center text-[#3B99FC]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">Real-Time Auditing</h3>
              <p className="text-xs sm:text-sm text-[#9096a2] leading-relaxed font-normal">
                Track full state changes cleanly with explicit metrics formatting, protecting against localized price gaps or outdated stream data.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC OVERLAY DEPOSIT MODAL */}
      {showBuyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#161a1e] border border-[#2b3139] w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setShowBuyModal(false)}
              className="absolute top-4 right-4 text-[#9096a2] hover:text-white font-bold font-mono text-lg"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold text-white mb-2 tracking-wide">Fund Trading Portfolio</h3>
            <p className="text-xs sm:text-sm text-[#9096a2] mb-6 font-normal leading-relaxed">Deposit via Flutterwave secure billing engine. Minimum deposit value is $5.00 USD equivalent.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#9096a2] font-bold mb-2">Select Payment Currency</label>
                <select 
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#f0b90b] font-medium"
                >
                  <option value="USD">USD - United States Dollar</option>
                  <option value="NGN">NGN - Nigerian Naira</option>
                  <option value="GHS">GHS - Ghanaian Cedi</option>
                  <option value="KES">KES - Kenyan Shilling</option>
                  <option value="ZAR">ZAR - South African Rand</option>
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#9096a2] font-bold mb-2">Deposit Amount</label>
                <div className="relative">
                  <input 
                    type="number"
                    placeholder="0.00"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 pl-4 pr-16 text-sm text-white font-mono focus:outline-none focus:border-[#f0b90b]"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold font-mono text-xs text-[#f0b90b]">
                    {selectedCurrency}
                  </span>
                </div>
              </div>

              <button
                onClick={handleFlutterwavePayment}
                disabled={isProcessingPayment}
                className="w-full mt-4 bg-[#f0b90b] hover:bg-[#f8d153] disabled:bg-[#2b3139] text-[#0b0e11] font-bold py-3 px-4 rounded-xl text-sm transition shadow-lg flex items-center justify-center space-x-2 tracking-wide uppercase"
              >
                {isProcessingPayment ? (
                  <span>Processing Checkout Interface...</span>
                ) : (
                  <>
                    <span>🔒</span>
                    <span>Authorize Secure Payment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}