"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { 
  FaShieldAlt, 
  FaExchangeAlt, 
  FaChevronDown, 
  FaInfoCircle,
  FaCheckCircle,
  FaExclamationTriangle,
  FaCog
} from 'react-icons/fa';
import { 
  FiArrowUpRight, 
  FiArrowDownRight,
  FiMaximize2,
  FiMinimize2,
  FiEye,
  FiEyeOff
} from 'react-icons/fi';
import { MdOutlineAnalytics } from 'react-icons/md';

// Supported asset pairs configuration (Selecting alternatives is fully optional)
const SUPPORTED_COINS = {
  'BTC-PERP': { name: 'Bitcoin', basePrice: 64250.00, step: 0.5, unit: 'BTC' },
  'ETH-PERP': { name: 'Ethereum', basePrice: 3450.00, step: 0.1, unit: 'ETH' },
  'SOL-PERP': { name: 'Solana', basePrice: 145.25, step: 0.05, unit: 'SOL' },
  'BNB-PERP': { name: 'BNB', basePrice: 585.50, step: 0.1, unit: 'BNB' },
  'XRP-PERP': { name: 'Ripple', basePrice: 0.4950, step: 0.0001, unit: 'XRP' },
  'ADA-PERP': { name: 'Cardano', basePrice: 0.3820, step: 0.0001, unit: 'ADA' },
  'AVAX-PERP': { name: 'Avalanche', basePrice: 28.40, step: 0.01, unit: 'AVAX' },
  'DOT-PERP': { name: 'Polkadot', basePrice: 5.75, step: 0.001, unit: 'DOT' },
  'LINK-PERP': { name: 'Chainlink', basePrice: 13.90, step: 0.01, unit: 'LINK' }
};

// Bitget Expanded Timeframe list config
const TIMEFRAMES = ['1s', '1m', '5m', '15m', '1H', '4H', '1D', '1W', '1M', '3M'];

export default function FuturesTradingPage() {
  // Navigation & Ecosystem States - Defaults cleanly to BTC-PERP
  const [symbol, setSymbol] = useState('BTC-PERP');
  const [marginMode, setMarginMode] = useState('Cross'); 
  const [leverage, setLeverage] = useState(20);
  const [orderType, setOrderType] = useState('Limit'); 
  const [activeTab, setActiveTab] = useState('Positions');
  const [activeTimeframe, setActiveTimeframe] = useState('15m');
  
  // Toolbar Utilities Utility States
  const [showMetrics, setShowMetrics] = useState(true);
  const [chartTheme, setChartTheme] = useState('midnight'); // midnight, neon, classic
  const [isFullscreen, setIsFullscreen] = useState(false);
  const chartWrapperRef = useRef(null);

  // Available Account capital simulation
  const [availableMargin, setAvailableMargin] = useState(14250.85);
  
  // Transaction notifications system states
  const [txNotification, setTxNotification] = useState(null);

  // Safeguard fallback state resolution logic
  const currentCoinConfig = SUPPORTED_COINS[symbol] || SUPPORTED_COINS['BTC-PERP'];
  const [currentPrice, setCurrentPrice] = useState(currentCoinConfig.basePrice);

  useEffect(() => {
    setCurrentPrice(currentCoinConfig.basePrice);
    setTxNotification(null);
  }, [symbol, currentCoinConfig]);

  // Handle live ticker price oscillations micro-simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrice(prev => {
        const delta = (Math.random() - 0.5) * (currentCoinConfig.basePrice * 0.0006);
        return parseFloat((prev + delta).toFixed(symbol.includes('XRP') || symbol.includes('ADA') ? 4 : 2));
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [symbol, currentCoinConfig]);

  // Handle manual fullscreen exits gracefully via native escape hooks
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === chartWrapperRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Fullscreen management logic
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      chartWrapperRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  };

  // Cycle through custom sub-chart themes
  const cycleTheme = () => {
    const themes = ['midnight', 'neon', 'classic'];
    const nextIndex = (themes.indexOf(chartTheme) + 1) % themes.length;
    setChartTheme(themes[nextIndex]);
  };

  // Dynamic calculation for chart size sizing constraints depending on selected Timeframe
  const getChartScaleStyles = () => {
    const tfIndex = TIMEFRAMES.indexOf(activeTimeframe);
    const heightPercent = 40 + (tfIndex * 6); // 40% height to 94% height
    const gapSpacing = tfIndex <= 2 ? 'gap-0.5' : tfIndex <= 5 ? 'gap-1.5' : 'gap-3';
    const bodyWidth = tfIndex <= 2 ? 'w-2' : tfIndex <= 5 ? 'w-4' : 'w-7';

    return { heightPercent, gapSpacing, bodyWidth };
  };

  const chartScale = getChartScaleStyles();

  // Price layout presentation helper utilities
  const formatPrice = (val) => {
    const num = parseFloat(val);
    if (isNaN(num)) return '0.00';
    return num.toLocaleString(undefined, { 
      minimumFractionDigits: symbol.includes('XRP') || symbol.includes('ADA') ? 4 : 2,
      maximumFractionDigits: symbol.includes('XRP') || symbol.includes('ADA') ? 4 : 2
    });
  };

  // Derived calculations for market feeds
  const marketStats = {
    markPrice: formatPrice(currentPrice),
    indexPrice: formatPrice(currentPrice - (currentCoinConfig.basePrice * 0.00004)),
    fundingRate: '+0.0125%',
    countdown: '05:24:12',
    volume24h: symbol === 'BTC-PERP' ? '$1.42B' : symbol === 'ETH-PERP' ? '$680.4M' : '$210.5M',
    change24h: '+3.45%'
  };

  const [activePositions, setActivePositions] = useState([
    {
      symbol: 'BTC-PERP',
      type: 'Long',
      size: '0.250 BTC',
      entryPrice: '63,100.00',
      markPrice: '64,248.50',
      liqPrice: '60,210.00',
      margin: '790.50 USDT',
      pnl: '+287.12 USDT',
      pnlPercent: '(+36.32%)',
    }
  ]);

  // Formik & Yup Verification Pipeline Engine
  const formik = useFormik({
    initialValues: {
      orderPrice: currentCoinConfig.basePrice.toString(),
      sizeAmount: ''
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      orderPrice: Yup.number()
        .typeError('Price parameters must be valid numeric metrics')
        .positive('Execution price values must exceed zero assets')
        .required('Target price required for limit clearing logs'),
      sizeAmount: Yup.number()
        .typeError('Size allocation volume metrics must be numeric values')
        .positive('Order sizing must contain structural positive volume')
        .required('Size amount is required to calculate exposure margins')
        .test('margin-check', 'Insufficient balance for this sizing leverage matrix', function(value) {
          if (!value) return false;
          const targetPrice = orderType === 'Limit' ? parseFloat(this.parent.orderPrice) : currentPrice;
          if (isNaN(targetPrice)) return false;
          
          const notionalValue = value * targetPrice;
          const requiredInitialMargin = notionalValue / leverage;
          return requiredInitialMargin <= availableMargin;
        })
    }),
    onSubmit: (values) => {}
  });

  // Simulated execution processing for buying/selling workflows
  const handleExecution = async (direction) => {
    setTxNotification(null);
    const validationErrors = await formik.validateForm();
    
    if (Object.keys(validationErrors).length > 0) {
      formik.setTouched({ orderPrice: true, sizeAmount: true });
      setTxNotification({
        status: 'error',
        message: validationErrors.sizeAmount || validationErrors.orderPrice || 'Execution parameters failed checks.'
      });
      return;
    }

    const targetPrice = orderType === 'Limit' ? parseFloat(formik.values.orderPrice) : currentPrice;
    const amountNum = parseFloat(formik.values.sizeAmount);
    const costBasis = (amountNum * targetPrice) / leverage;

    setAvailableMargin(prev => prev - costBasis);
    
    const newPosition = {
      symbol: symbol,
      type: direction === 'long' ? 'Long' : 'Short',
      size: `${amountNum.toFixed(3)} ${currentCoinConfig.unit}`,
      entryPrice: formatPrice(targetPrice),
      markPrice: formatPrice(currentPrice),
      liqPrice: formatPrice(direction === 'long' ? targetPrice * 0.92 : targetPrice * 1.08),
      margin: `${costBasis.toFixed(2)} USDT`,
      pnl: '0.00 USDT',
      pnlPercent: '(0.00%)'
    };

    setActivePositions(prev => [newPosition, ...prev]);
    setTxNotification({
      status: 'success',
      message: `Order filled successfully! Entered ${direction.toUpperCase()} exposure for ${newPosition.size}.`
    });
    
    formik.setFieldValue('sizeAmount', '');
    formik.setFieldTouched('sizeAmount', false);
  };

  const currentNotional = (parseFloat(formik.values.sizeAmount) || 0) * (orderType === 'Limit' ? parseFloat(formik.values.orderPrice) || 0 : currentPrice);
  const currentRequiredMargin = currentNotional / leverage;

  const themeClasses = {
    midnight: { bg: 'bg-slate-950/40', grid: 'border-slate-900/40', text: 'text-slate-500' },
    neon: { bg: 'bg-zinc-950/90 border-zinc-800', grid: 'border-zinc-900/80', text: 'text-zinc-600' },
    classic: { bg: 'bg-neutral-900/30 border-neutral-800', grid: 'border-neutral-800/40', text: 'text-neutral-500' }
  }[chartTheme];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans tracking-normal antialiased">
      
      {/* Top Ticker & Coin Navigation Layer */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-6">
          <div className="relative group">
            {/* Added type="button" to prevent form submission/bubble routing redirects */}
            <button type="button" className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-3 py-2 rounded-lg font-bold tracking-wide transition-colors">
              <span>{symbol}</span>
              <FaChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            <div className="absolute left-0 mt-1 hidden group-focus-within:block group-hover:block w-56 max-h-80 overflow-y-auto bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-50">
              {Object.keys(SUPPORTED_COINS).map((coin) => (
                <button
                  key={coin}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setSymbol(coin);
                  }}
                  className={`w-full text-left px-4 py-2.5 transition-colors text-xs font-semibold block ${symbol === coin ? 'bg-slate-800 text-emerald-400' : 'hover:bg-slate-800 text-slate-300'}`}
                >
                  {coin} <span className="text-[10px] text-slate-500 font-normal">({SUPPORTED_COINS[coin].name})</span>
                </button>
              ))}
            </div>
          </div>
          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-semibold">Perpetual</span>
        </div>

        <div className="flex flex-wrap gap-6 items-center">
          <div>
            <p className="text-slate-400 font-medium">Mark Price</p>
            <p className="text-sm font-semibold text-emerald-400 font-mono">{marketStats.markPrice}</p>
          </div>
          <div className="hidden sm:block">
            <p className="text-slate-400 font-medium">Index Price</p>
            <p className="font-semibold text-slate-200 font-mono">{marketStats.indexPrice}</p>
          </div>
          <div>
            <p className="text-slate-400 font-medium">24h Change</p>
            <p className="font-semibold text-emerald-400 font-mono">{marketStats.change24h}</p>
          </div>
          <div className="hidden md:block">
            <p className="text-slate-400 font-medium">Funding / Countdown</p>
            <p className="font-semibold text-amber-400 font-mono">{marketStats.fundingRate} <span className="text-slate-400 font-normal">/ {marketStats.countdown}</span></p>
          </div>
          <div className="hidden lg:block">
            <p className="text-slate-400 font-medium">24h Volume</p>
            <p className="font-semibold text-slate-200 font-mono">{marketStats.volume24h}</p>
          </div>
        </div>
      </header>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1600px] mx-auto">
        
        {/* Left Columns Container Area */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          
          {/* Authentic Bitget Pro Chart Component Wrapper */}
          <div 
            ref={chartWrapperRef}
            className={`bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50 w-screen h-screen rounded-none' : 'min-h-[460px]'}`}
          >
            
            {/* Bitget Advanced Ticker Controls Toolbar */}
            <div className="bg-slate-950 px-4 py-2 flex flex-wrap items-center justify-between gap-y-2 border-b border-slate-800 text-[11px] font-medium text-slate-400">
              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto scrollbar-none">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setActiveTimeframe(tf)}
                    className={`px-2 py-1 rounded transition-colors tracking-wide font-mono ${
                      activeTimeframe === tf 
                        ? 'bg-slate-800 text-white font-bold border border-slate-700/60' 
                        : 'hover:text-slate-200'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
                <div className="w-[1px] h-3 bg-slate-800 mx-1"></div>
                <button type="button" className="px-2 py-1 hover:text-slate-200 flex items-center gap-1">Indicators</button>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  type="button"
                  onClick={() => setShowMetrics(!showMetrics)} 
                  title={showMetrics ? "Hide Price Axes" : "Show Price Axes"} 
                  className={`p-1 transition-colors ${showMetrics ? 'text-emerald-400 hover:text-emerald-300' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {showMetrics ? <FiEye className="w-3.5 h-3.5" /> : <FiEyeOff className="w-3.5 h-3.5" />}
                </button>
                <button 
                  type="button"
                  onClick={cycleTheme} 
                  title={`Change Layout Theme (Current: ${chartTheme})`} 
                  className="hover:text-white p-1 transition-colors text-slate-400"
                >
                  <FaCog className={`w-3.5 h-3.5 ${chartTheme !== 'midnight' ? 'text-amber-400' : ''}`} />
                </button>
                <button 
                  type="button"
                  onClick={toggleFullscreen} 
                  title={isFullscreen ? "Exit Fullscreen" : "Maximize Screen Area"} 
                  className="hover:text-white p-1 transition-colors text-slate-400"
                >
                  {isFullscreen ? <FiMinimize2 className="w-3.5 h-3.5 text-emerald-400" /> : <FiMaximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Simulated Live Bitget K-Line Engine Space */}
            <div className={`p-4 flex-1 flex flex-col justify-between relative select-none transition-all duration-300 ${themeClasses.bg}`}>
              
              {/* Bitget Left Data Stats Panel Overlay */}
              <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-x-3 gap-y-1 bg-slate-900/90 backdrop-blur-sm border border-slate-800/80 px-2.5 py-1.5 rounded-md text-[10px] text-slate-400 font-mono shadow-xl">
                <span className="text-slate-200 font-semibold">{symbol}</span>
                <span>MA(5): <span className="text-amber-400">{formatPrice(currentPrice - (currentCoinConfig.basePrice * 0.00001))}</span></span>
                <span>MA(10): <span className="text-cyan-400">{formatPrice(currentPrice + (currentCoinConfig.basePrice * 0.0002))}</span></span>
                <span>MA(30): <span className="text-purple-400">{formatPrice(currentPrice - (currentCoinConfig.basePrice * 0.0005))}</span></span>
              </div>

              {/* Bitget Right Fixed Axis Ticker Metrics */}
              <div className={`absolute right-0 top-0 bottom-8 border-l border-slate-900/50 w-20 flex flex-col justify-between text-[9px] font-mono text-right pr-2 pointer-events-none z-10 py-6 transition-opacity duration-300 ${themeClasses.text} ${showMetrics ? 'opacity-100' : 'opacity-0'}`}>
                <div>{formatPrice(currentPrice + (currentCoinConfig.basePrice * 0.0005))}</div>
                <div>{formatPrice(currentPrice + (currentCoinConfig.basePrice * 0.0002))}</div>
                <div className="text-emerald-400 font-bold bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">{formatPrice(currentPrice)}</div>
                <div>{formatPrice(currentPrice - (currentCoinConfig.basePrice * 0.0002))}</div>
                <div>{formatPrice(currentPrice - (currentCoinConfig.basePrice * 0.0005))}</div>
              </div>

              {/* K-Line Stream Main Graphic Viewport Grid */}
              <div 
                className={`flex-1 w-full flex items-end justify-between pt-12 relative transition-all duration-300 ${chartScale.gapSpacing} ${showMetrics ? 'pr-20' : 'pr-4'}`}
                style={{ height: `${chartScale.heightPercent}%` }}
              >
                
                {/* Simulated Charting Horizontal Calibration Gridlines */}
                <div className={`absolute inset-x-0 top-0 border-b ${themeClasses.grid}`}></div>
                <div className={`absolute inset-x-0 top-1/4 border-b ${themeClasses.grid}`}></div>
                <div className={`absolute inset-x-0 top-1/2 border-b ${themeClasses.grid}`}></div>
                <div className={`absolute inset-x-0 top-3/4 border-b ${themeClasses.grid}`}></div>

                {/* Tracking Target Laser Crosshair Simulation */}
                <div className="absolute inset-x-0 top-[45%] border-b border-dashed border-slate-700/50 pointer-events-none"></div>
                <div className="absolute left-[72%] inset-y-0 border-l border-dashed border-slate-700/50 pointer-events-none"></div>

                {/* Bitget Format Candlesticks array */}
                {[
                  { down: false, open: 20, close: 60, high: 80, low: 10 },
                  { down: true, open: 60, close: 30, high: 75, low: 15 },
                  { down: false, open: 30, close: 45, high: 55, low: 20 },
                  { down: false, open: 45, close: 85, high: 95, low: 40 },
                  { down: true, open: 85, close: 40, high: 90, low: 30 },
                  { down: false, open: 40, close: 55, high: 70, low: 35 },
                  { down: true, open: 55, close: 25, high: 65, low: 10 },
                  { down: false, open: 25, close: 70, high: 85, low: 15 },
                  { down: Math.random() > 0.5, open: 40, close: 65, high: 90, low: 20, isLive: true }
                ].map((candle, i) => (
                  <div key={i} className={`flex-1 flex flex-col items-center justify-end h-full relative ${candle.isLive ? 'animate-pulse' : ''}`}>
                    
                    {/* Shadow Wicks */}
                    <div 
                      className={`absolute w-[1px] ${candle.down ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ 
                        height: `${candle.high - candle.low}%`, 
                        bottom: `${candle.low}%` 
                      }}
                    ></div>

                    {/* Candle Real Solid Body block */}
                    <div 
                      className={`relative z-10 rounded-[1px] transition-all duration-300 ${chartScale.bodyWidth} ${
                        candle.down 
                          ? 'bg-rose-500 hover:bg-rose-400 border border-rose-600' 
                          : 'bg-emerald-500 hover:bg-emerald-400 border border-emerald-600'
                      }`}
                      style={{ 
                        height: `${Math.abs(candle.close - candle.open)}%`, 
                        bottom: `${Math.min(candle.open, candle.close)}%` 
                      }}
                    ></div>
                    
                  </div>
                ))}
              </div>

              {/* Bitget Time Coordinate Axis System */}
              <div className={`h-6 border-t border-slate-900 flex justify-between items-center text-[9px] font-mono mt-2 pt-1 ${showMetrics ? 'pr-20' : 'pr-4'} ${themeClasses.text}`}>
                <span>08:30</span>
                <span>10:15</span>
                <span>12:00</span>
                <span>13:45</span>
                <span>15:30</span>
                <span className="text-slate-400">Live Stream ({activeTimeframe})</span>
              </div>
            </div>

            <div className="bg-slate-950 px-4 py-2 border-t border-slate-800/80 flex justify-between items-center text-[10px] text-slate-500 font-mono">
              <span>Bitget Pro Core Engine Node</span>
              <span className="flex items-center gap-1.5"><FaShieldAlt className="w-3 h-3 text-emerald-500" /> Layer Latency: 1.2ms</span>
            </div>
          </div>

          {/* Positions Records Desk */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 flex gap-4">
              {`Positions (${activePositions.length}),Open Orders (0),Order History`.split(',').map((tab) => {
                const isTabActive = tab.startsWith(activeTab);
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab.split(' ')[0])}
                    className={`py-3 text-xs font-semibold tracking-wide border-b-2 px-1 transition-colors ${
                      isTabActive ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="p-4 overflow-x-auto">
              {activeTab === 'Positions' && activePositions.length > 0 ? (
                <table className="w-full text-left text-xs min-w-[600px]">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-800/50 pb-2">
                      <th className="pb-2 font-medium">Market</th>
                      <th className="pb-2 font-medium">Size</th>
                      <th className="pb-2 font-medium">Entry / Mark</th>
                      <th className="pb-2 font-medium">Liq. Price</th>
                      <th className="pb-2 font-medium">Margin Allocation</th>
                      <th className="pb-2 font-medium text-right">Unrealized PnL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/30">
                    {activePositions.map((pos, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                        <td className="py-3 font-semibold flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${pos.type === 'Long' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                          {pos.symbol} <span className={`text-[10px] ${pos.type === 'Long' ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'} px-1 rounded font-sans`}>{pos.type}</span>
                        </td>
                        <td className="py-3 font-mono text-slate-200">{pos.size}</td>
                        <td className="py-3 font-mono text-slate-300">
                          {pos.entryPrice} <span className="text-slate-500 text-[10px]">/ {pos.markPrice}</span>
                        </td>
                        <td className="py-3 font-mono text-rose-400 font-semibold">{pos.liqPrice}</td>
                        <td className="py-3 font-mono text-slate-300">{pos.margin}</td>
                        <td className="py-3 font-mono text-right text-emerald-400 font-bold">
                          {pos.pnl} <span className="text-[10px] font-medium block text-slate-400">{pos.pnlPercent}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-8 text-center text-slate-500 text-xs uppercase tracking-wider font-mono">No entries open in this account framework layer.</div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Execution Terminal Form Module */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            
            {/* Real-time Validation & Execution Alerts Module Header Banner */}
            {txNotification && (
              <div className={`p-3 rounded-lg flex items-start gap-2.5 text-xs font-medium border ${
                txNotification.status === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-800/50 text-rose-300'
              }`}>
                {txNotification.status === 'success' ? (
                  <FaCheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <FaExclamationTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed">{txNotification.message}</span>
              </div>
            )}

            {/* Margin Type & Leverage Selectors */}
            <div className="grid grid-cols-2 gap-2">
              <button 
                type="button"
                onClick={() => setMarginMode(marginMode === 'Cross' ? 'Isolated' : 'Cross')}
                className="bg-slate-950 border border-slate-800 hover:border-slate-700 p-2.5 rounded-lg text-xs flex justify-between items-center transition-all"
              >
                <span className="text-slate-400">Margin Layer</span>
                <span className="font-bold text-slate-200 flex items-center gap-1">{marginMode} <FaChevronDown className="w-2.5 h-2.5" /></span>
              </button>
              
              <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-xs flex justify-between items-center">
                <span className="text-slate-400">Leverage</span>
                <span className="font-bold text-amber-400 font-mono">{leverage}x</span>
              </div>
            </div>

            {/* Custom Leverage Sizing Range Inputs */}
            <div className="px-1">
              <input 
                type="range" min="1" max="125" value={leverage} 
                onChange={(e) => setLeverage(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1 bg-slate-800 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                <span>1x</span><span>25x</span><span>50x</span><span>75x</span><span>100x</span><span>125x</span>
              </div>
            </div>

            {/* Order Type Selectors Tabs */}
            <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
              {['Limit', 'Market'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setOrderType(type);
                    setTxNotification(null);
                  }}
                  className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors ${
                    orderType === type ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Formik Form Container Block */}
            <form onSubmit={formik.handleSubmit} className="flex flex-col gap-3 text-xs">
              {orderType === 'Limit' && (
                <div>
                  <div className={`bg-slate-950 border rounded-lg p-2.5 flex justify-between items-center transition-colors ${formik.touched.orderPrice && formik.errors.orderPrice ? 'border-rose-500' : 'border-slate-800 focus-within:border-slate-700'}`}>
                    <span className="text-slate-500 font-medium">Order Price</span>
                    <div className="text-right">
                      <input 
                        type="text" 
                        name="orderPrice"
                        value={formik.values.orderPrice} 
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        className="bg-transparent text-right font-mono text-slate-100 font-semibold focus:outline-none w-28"
                      />
                      <span className="text-slate-500 ml-1.5 font-semibold text-[10px]">USDT</span>
                    </div>
                  </div>
                  {formik.touched.orderPrice && formik.errors.orderPrice && (
                    <p className="text-rose-500 text-[10px] mt-1 ml-1 font-medium">{formik.errors.orderPrice}</p>
                  )}
                </div>
              )}

              <div>
                <div className={`bg-slate-950 border rounded-lg p-2.5 flex justify-between items-center transition-colors ${formik.touched.sizeAmount && formik.errors.sizeAmount ? 'border-rose-500' : 'border-slate-800 focus-within:border-slate-700'}`}>
                  <span className="text-slate-500 font-medium">Size Amount</span>
                  <div className="text-right">
                    <input 
                      type="text" 
                      placeholder="0.00" 
                      name="sizeAmount"
                      value={formik.values.sizeAmount} 
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="bg-transparent text-right font-mono text-slate-100 font-semibold focus:outline-none w-28 placeholder-slate-700"
                    />
                    <span className="text-slate-500 ml-1.5 font-semibold text-[10px]">{currentCoinConfig?.unit}</span>
                  </div>
                </div>
                {formik.touched.sizeAmount && formik.errors.sizeAmount && (
                  <p className="text-rose-500 text-[10px] mt-1 ml-1 font-medium">{formik.errors.sizeAmount}</p>
                )}
              </div>
            </form>

            {/* Account Metrics Dynamic Displays */}
            <div className="text-[11px] text-slate-400 flex flex-col gap-1.5 border-t border-b border-slate-800/60 py-3 font-medium">
              <div className="flex justify-between">
                <span>Available Margin Pool</span>
                <span className="text-slate-200 font-mono">{availableMargin.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT</span>
              </div>
              <div className="flex justify-between">
                <span>Order Notional Value</span>
                <span className="text-slate-200 font-mono">{currentNotional.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT</span>
              </div>
              <div className="flex justify-between">
                <span>Required Execution Margin</span>
                <span className="text-slate-300 font-bold font-mono">{currentRequiredMargin.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDT</span>
              </div>
            </div>

            {/* Buy / Long and Sell / Short Order Execution Blocks */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                type="button"
                onClick={() => handleExecution('long')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl flex flex-col items-center justify-center gap-0.5 shadow-lg shadow-emerald-950/20 active:scale-[0.99] transition-all"
              >
                <span className="text-xs tracking-wide uppercase flex items-center gap-1">Buy / Long <FiArrowUpRight className="w-3.5 h-3.5" /></span>
              </button>

              <button
                type="button"
                onClick={() => handleExecution('short')}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl flex flex-col items-center justify-center gap-0.5 shadow-lg shadow-rose-950/20 active:scale-[0.99] transition-all"
              >
                <span className="text-xs tracking-wide uppercase flex items-center gap-1">Sell / Short <FiArrowDownRight className="w-3.5 h-3.5" /></span>
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}