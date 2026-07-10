"use client"
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function GlobalTradeTerminalPage() {
  // Master Supported Assets Configuration List
  const supportedCoins = {
    btc: { name: 'Bitcoin', symbol: 'BTC', id: 'bitcoin', fallbackPrice: 67420.50 },
    eth: { name: 'Ethereum', symbol: 'ETH', id: 'ethereum', fallbackPrice: 3480.25 },
    bnb: { name: 'BNB', symbol: 'BNB', id: 'binancecoin', fallbackPrice: 585.10 },
    sol: { name: 'Solana', symbol: 'SOL', id: 'solana', fallbackPrice: 164.75 },
    xrp: { name: 'Ripple', symbol: 'XRP', id: 'ripple', fallbackPrice: 0.5420 },
    pi: { name: 'Pi Network', symbol: 'PI', id: 'pi-network', fallbackPrice: 42.15 }
  };

  const [selectedCoinKey, setSelectedCoinKey] = useState('btc');
  const [marketData, setMarketData] = useState({
    btc: { price: 0, change: 1.42 },
    eth: { price: 0, change: -0.85 },
    bnb: { price: 0, change: 2.11 },
    sol: { price: 0, change: 5.64 },
    xrp: { price: 0, change: -0.12 },
    pi: { price: 0, change: 12.35 }
  });
  
  const [loading, setLoading] = useState(true);
  const [isUsingFallback, setIsUsingFallback] = useState(false);
  
  // Interactive Form Elements
  const [tradeType, setTradeType] = useState('buy'); // buy or sell
  const [amount, setAmount] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [orderMode, setOrderMode] = useState('market'); // market or limit
  const [errorFeedback, setErrorFeedback] = useState('');
  const [successFeedback, setSuccessFeedback] = useState('');
  
  // Wallet Matrix Ledger
  const [balances, setBalances] = useState({
    usd: 50000.00,
    btc: 0.25,
    eth: 1.5,
    bnb: 4.2,
    sol: 18.0,
    xrp: 250.0,
    pi: 100.0
  });

  // Dynamic Transaction Logging Block Array
  const [transactions, setTransactions] = useState([
    { id: 1, coin: 'BTC', type: 'buy', amount: 0.05, price: 64200, status: 'completed', time: '10:42 AM' },
    { id: 2, coin: 'ETH', type: 'sell', amount: 0.5, price: 3450, status: 'completed', time: 'Yesterday' }
  ]);

  // Order Book Dynamic Simulators
  const [orderBook, setOrderBook] = useState({ asks: [], bids: [] });

  // Fetch prices for all listed assets simultaneously with custom catch state handles
  useEffect(() => {
    async function fetchAllLivePrices() {
      try {
        const ids = Object.values(supportedCoins).map(c => c.id).join(',');
        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
        );
        
        if (!response.ok) throw new Error('API server rate-limited or unavailable');
        
        const data = await response.json();
        
        const updatedMarket = {};
        Object.keys(supportedCoins).forEach(key => {
          const apiId = supportedCoins[key].id;
          updatedMarket[key] = {
            price: data[apiId]?.usd || supportedCoins[key].fallbackPrice,
            change: data[apiId]?.usd_24h_change || marketData[key].change
          };
        });

        setMarketData(updatedMarket);
        setIsUsingFallback(false);
        setLoading(false);
      } catch (error) {
        console.warn("Handshake blocked (CORS/Rate-Limit). Initializing local failover matrices safely:", error.message);
        
        const failoverMarket = {};
        Object.keys(supportedCoins).forEach(key => {
          const drift = (Math.random() - 0.5) * (supportedCoins[key].fallbackPrice * 0.001);
          failoverMarket[key] = {
            price: supportedCoins[key].fallbackPrice + drift,
            change: marketData[key].change
          };
        });
        
        setMarketData(failoverMarket);
        setIsUsingFallback(true);
        setLoading(false);
      }
    }

    fetchAllLivePrices();
    const interval = setInterval(fetchAllLivePrices, 15000); // 15s engine clock
    return () => clearInterval(interval);
  }, []);

  // Update limit field placeholder whenever currency focus changes or mode resets
  useEffect(() => {
    const currentSpot = marketData[selectedCoinKey]?.price || 0;
    if (currentSpot > 0) {
      setCustomPrice(currentSpot.toFixed(selectedCoinKey === 'xrp' ? 4 : 2));
    }
    setErrorFeedback('');
    setSuccessFeedback('');
  }, [selectedCoinKey, orderMode, tradeType]);

  // Generate localized order book depths matching selected target asset pricing structures
  useEffect(() => {
    const currentPrice = marketData[selectedCoinKey]?.price || 0;
    if (currentPrice === 0) return;
    
    const generateBook = () => {
      const asks = [];
      const bids = [];
      const factor = currentPrice * 0.0002;
      
      for (let i = 1; i <= 5; i++) {
        asks.push({
          price: currentPrice + (i * factor),
          size: (Math.random() * 2.5 + 0.05).toFixed(3)
        });
        bids.push({
          price: currentPrice - (i * factor),
          size: (Math.random() * 2.5 + 0.05).toFixed(3)
        });
      }
      setOrderBook({ asks: asks.reverse(), bids });
    };

    generateBook();
    const bookInterval = setInterval(generateBook, 4000);
    return () => clearInterval(bookInterval);
  }, [selectedCoinKey, marketData]);

  const activeCoin = supportedCoins[selectedCoinKey];
  const activeSpotPrice = marketData[selectedCoinKey]?.price || 0;
  const activeChange = marketData[selectedCoinKey]?.change || 0;
  
  const targetPrice = orderMode === 'market' ? activeSpotPrice : parseFloat(customPrice || 0);
  const totalCost = parseFloat(amount || 0) * targetPrice;

  // Process core transaction execution logic
  const handleExecuteOrder = (e) => {
    e.preventDefault();
    setErrorFeedback('');
    setSuccessFeedback('');

    const tradeVolume = parseFloat(amount);
    if (!tradeVolume || tradeVolume <= 0) {
      setErrorFeedback("Please enter a valid asset amount quantity.");
      return;
    }

    if (orderMode === 'limit' && (!customPrice || parseFloat(customPrice) <= 0)) {
      setErrorFeedback("Please specify a valid limit trigger price target.");
      return;
    }

    if (tradeType === 'buy') {
      if (totalCost > balances.usd) {
        setErrorFeedback("Insufficient funds! You do not have enough available USD balance.");
        return;
      }
      
      // Deduct USD, credit Crypto Asset
      setBalances(prev => ({
        ...prev,
        usd: prev.usd - totalCost,
        [selectedCoinKey]: prev[selectedCoinKey] + tradeVolume
      }));
      setSuccessFeedback(`Successfully purchased ${tradeVolume} ${activeCoin.symbol}!`);
    } else {
      if (tradeVolume > balances[selectedCoinKey]) {
        setErrorFeedback(`Insufficient asset reserves! You do not have enough ${activeCoin.symbol} to sell.`);
        return;
      }
      
      // Credit USD, deduct Crypto Asset
      setBalances(prev => ({
        ...prev,
        usd: prev.usd + totalCost,
        [selectedCoinKey]: prev[selectedCoinKey] - tradeVolume
      }));
      setSuccessFeedback(`Successfully sold ${tradeVolume} ${activeCoin.symbol}!`);
    }

    // Append to trade logger block matrix
    setTransactions(prev => [
      {
        id: Date.now(),
        coin: activeCoin.symbol,
        type: tradeType,
        amount: tradeVolume,
        price: targetPrice,
        status: 'completed',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      ...prev
    ]);

    // Clear user entry configuration safely
    setAmount('');
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: val < 1 ? 4 : 2,
      maximumFractionDigits: val < 1 ? 4 : 2
    }).format(val);
  };

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] font-sans min-h-screen selection:bg-[#f0b90b]/30">
      
      {/* BRAND SUBTERMINAL STICKY BANNER */}
      <header className="border-b border-[#2b3139] bg-[#161a1e]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1440px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2 group">
              <img src="/mlogo.png" alt="M Logo" className="h-7 w-auto" />
              <span className="text-white font-bold tracking-tight group-hover:text-[#f0b90b] transition">mazChain</span>
            </Link>
            <div className="h-4 w-px bg-[#2b3139]" />
            
            {/* GLOBAL COIN DROPDOWN ASSET SELECTOR */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-[#9096a2] uppercase">Market:</span>
              <select 
                value={selectedCoinKey} 
                onChange={(e) => setSelectedCoinKey(e.target.value)}
                className="bg-[#161a1e] border border-[#2b3139] text-white text-xs font-bold font-mono rounded-lg px-2.5 py-1.5 focus:border-[#f0b90b] focus:outline-none cursor-pointer transition"
              >
                {Object.keys(supportedCoins).map((key) => (
                  <option key={key} value={key}>
                    {supportedCoins[key].symbol} / USD
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {isUsingFallback && (
              <span className="hidden md:inline-block text-[10px] bg-[#f0b90b]/10 text-[#f0b90b] border border-[#f0b90b]/20 px-2.5 py-1 rounded font-mono font-bold uppercase tracking-wider animate-pulse">
                Failover Local Nodes Engaged
              </span>
            )}
            <div className="flex items-center space-x-2 text-xs border border-[#2b3139] bg-[#0b0e11] px-3 py-1.5 rounded-lg font-mono">
              <span className="text-[#9096a2]">{activeCoin.symbol}:</span>
              <span className="text-[#0ecb81] font-bold">{loading ? '---' : formatCurrency(activeSpotPrice)}</span>
              <span className={`text-[10px] ${activeChange >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                {activeChange >= 0 ? `+${activeChange.toFixed(2)}%` : `${activeChange.toFixed(2)}%`}
              </span>
            </div>
            <Link href="/markets" className="text-xs text-[#9096a2] hover:text-[#f0b90b] transition font-medium">
              Exit Terminal
            </Link>
          </div>
        </div>
      </header>

      {/* CORE WORKING TERMINAL CONTAINER */}
      <section className="max-w-[1440px] mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT COLUMN */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* USER WALLET BALANCE DISPLAY LAYOUT */}
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold text-[#9096a2] uppercase tracking-wider mb-4">Node Custody Account Matrix</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#0b0e11] border border-[#2b3139] p-3.5 rounded-xl col-span-2">
                <span className="text-[10px] text-[#9096a2] uppercase block font-semibold">Available Fiat Funding (USD)</span>
                <span className="text-xl font-mono font-black text-white mt-0.5 block">{formatCurrency(balances.usd)}</span>
              </div>
              <div className="bg-[#0b0e11] border border-[#2b3139] p-3.5 rounded-xl col-span-2 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#9096a2] uppercase block font-semibold">Target Vault ({activeCoin.symbol})</span>
                  <span className="text-lg font-mono font-bold text-[#f0b90b] mt-0.5 block">
                    {balances[selectedCoinKey]?.toFixed(4)} {activeCoin.symbol}
                  </span>
                </div>
                <div className="text-right text-[11px] font-mono text-[#474d57]">
                  Est: {formatCurrency(balances[selectedCoinKey] * activeSpotPrice)}
                </div>
              </div>
            </div>
          </div>

          {/* TRADE DISPATCH CONFIGURATION PLATFORM */}
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 shadow-xl">
            <div className="flex bg-[#0b0e11] p-1 rounded-xl border border-[#2b3139] mb-6">
              <button 
                type="button"
                onClick={() => setTradeType('buy')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${tradeType === 'buy' ? 'bg-[#0ecb81] text-[#0b0e11]' : 'text-[#9096a2] hover:text-white'}`}
              >
                Purchase {activeCoin.symbol}
              </button>
              <button 
                type="button"
                onClick={() => setTradeType('sell')}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${tradeType === 'sell' ? 'bg-[#f6465d] text-white' : 'text-[#9096a2] hover:text-white'}`}
              >
                Sell / Trade {activeCoin.symbol}
              </button>
            </div>

            <div className="flex items-center space-x-4 mb-5 text-[11px] text-[#9096a2] font-semibold border-b border-[#2b3139] pb-3">
              <button type="button" onClick={() => setOrderMode('market')} className={`pb-1 transition ${orderMode === 'market' ? 'text-[#f0b90b] border-b-2 border-[#f0b90b]' : ''}`}>
                Market Instant
              </button>
              <button type="button" onClick={() => setOrderMode('limit')} className={`pb-1 transition ${orderMode === 'limit' ? 'text-[#f0b90b] border-b-2 border-[#f0b90b]' : ''}`}>
                Limit Execution
              </button>
            </div>

            <form onSubmit={handleExecuteOrder} className="space-y-4">
              
              {/* STATUS ACTION NOTIFICATION MESSAGES */}
              {errorFeedback && (
                <div className="p-3 text-xs bg-[#f6465d]/10 border border-[#f6465d]/20 text-[#f6465d] rounded-xl font-medium">
                  {errorFeedback}
                </div>
              )}
              {successFeedback && (
                <div className="p-3 text-xs bg-[#0ecb81]/10 border border-[#0ecb81]/20 text-[#0ecb81] rounded-xl font-medium">
                  {successFeedback}
                </div>
              )}

              {orderMode === 'limit' && (
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-[#9096a2] mb-1.5 font-bold">Trigger Price (USD)</label>
                  <input
                    type="number"
                    step="any"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#2b3139] text-sm text-white font-mono rounded-xl px-4 py-3 focus:border-[#f0b90b] focus:outline-none transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-[#9096a2] mb-1.5 font-bold">Allocation Volume ({activeCoin.symbol})</label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0.000001"
                    placeholder="0.0000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#2b3139] text-sm text-white font-mono rounded-xl px-4 py-3 focus:border-[#f0b90b] focus:outline-none transition"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#474d57]">{activeCoin.symbol}</span>
                </div>
              </div>

              <div className="bg-[#0b0e11] rounded-xl p-4 border border-[#2b3139] space-y-2 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-[#474d57]">Target Routing:</span>
                  <span className="text-white capitalize">{orderMode} Order Matrix</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#474d57]">Gross Output Total:</span>
                  <span className="text-white font-bold">{formatCurrency(totalCost)}</span>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-4 rounded-xl font-bold text-sm text-center transition tracking-wide ${
                  tradeType === 'buy' 
                    ? 'bg-[#0ecb81] hover:bg-[#12b876] text-[#0b0e11]' 
                    : 'bg-[#f6465d] hover:bg-[#e03f54] text-white'
                }`}
              >
                {tradeType === 'buy' ? `Purchase ${activeCoin.symbol}` : `Sell ${activeCoin.symbol}`}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COMPONENT COLUMN */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold text-[#9096a2] uppercase tracking-wider mb-3">Live Order Depth ({activeCoin.symbol} / USD)</h3>
            
            <div className="grid grid-cols-2 text-[10px] text-[#474d57] uppercase font-bold tracking-widest pb-2 border-b border-[#2b3139] mb-2 font-mono">
              <div>Price Level (USD)</div>
              <div className="text-right">Volume Size ({activeCoin.symbol})</div>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              {orderBook.asks.map((ask, idx) => (
                <div key={`ask-${idx}`} className="grid grid-cols-2 text-[#f6465d] hover:bg-[#f6465d]/5 py-0.5 rounded px-1 transition">
                  <span>{formatCurrency(ask.price)}</span>
                  <span className="text-right text-[#eaecef]">{ask.size}</span>
                </div>
              ))}
            </div>

            <div className="my-4 py-2 border-t border-b border-[#2b3139] bg-[#0b0e11] rounded-lg text-center font-mono text-xs text-[#9096a2]">
              Global Terminal Midpoint: <span className="text-white font-bold">{formatCurrency(activeSpotPrice)}</span>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              {orderBook.bids.map((bid, idx) => (
                <div key={`bid-${idx}`} className="grid grid-cols-2 text-[#0ecb81] hover:bg-[#0ecb81]/5 py-0.5 rounded px-1 transition">
                  <span>{formatCurrency(bid.price)}</span>
                  <span className="text-right text-[#eaecef]">{bid.size}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold text-[#9096a2] uppercase tracking-wider mb-4">Node Account History activity</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-[#2b3139] text-[#474d57] font-bold uppercase text-[10px] tracking-wider pb-2">
                    <th className="pb-3">Market Ticker</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Volume Allocation</th>
                    <th className="pb-3">Strike Rate</th>
                    <th className="pb-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2b3139]/50 text-white">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#2b3139]/20 transition">
                      <td className="py-3.5 font-bold text-white">{tx.coin} / USD</td>
                      <td className={`py-3.5 capitalize font-bold ${tx.type === 'buy' ? 'text-[#0ecb81]' : 'text-[#f6465d]'}`}>
                        {tx.type}
                      </td>
                      <td className="py-3.5 font-semibold">{tx.amount} {tx.coin}</td>
                      <td className="py-3.5 text-[#9096a2]">{formatCurrency(tx.price)}</td>
                      <td className="py-3.5 text-right">
                        <span className="text-[#0ecb81] bg-[#0ecb81]/5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}