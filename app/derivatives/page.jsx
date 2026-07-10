"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { 
  FaShieldAlt, 
  FaChevronDown, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaChartBar,
  FaHistory
} from 'react-icons/fa';
import { 
  FiEye, 
  FiEyeOff, 
  FiArrowUpRight, 
  FiPercent,
  FiTrendingUp,
  FiTrendingDown 
} from 'react-icons/fi';
import { MdOutlineQueryStats } from 'react-icons/md';

// Firebase Client SDK Imports
import { db } from "@/config/firebase"; 
import { doc, onSnapshot, collection, addDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';

// Simulated Authenticated User ID
const CURRENT_USER_ID = "user_placeholder_id";

// Dynamic derivative contract configurations initialized with real-time defaults
const INITIAL_CONTRACT_PAIRS = {
  'BTC-PERP': { name: 'Bitcoin Perpetual', markPrice: 67240.50, fundingRate: 0.012, maintenanceMargin: 0.50, walletBalance: 0, openInterest: 0, iconColor: 'text-amber-500' },
  'ETH-PERP': { name: 'Ethereum Perpetual', markPrice: 3540.25, fundingRate: 0.008, maintenanceMargin: 0.50, walletBalance: 0, openInterest: 0, iconColor: 'text-purple-500' },
  'SOL-PERP': { name: 'Solana Perpetual', markPrice: 148.60, fundingRate: 0.025, maintenanceMargin: 1.00, walletBalance: 0, openInterest: 0, iconColor: 'text-cyan-400' },
  'PI-PERP': { name: 'Pi Network Perpetual', markPrice: 42.15, fundingRate: 0.045, maintenanceMargin: 2.00, walletBalance: 0, openInterest: 0, iconColor: 'text-violet-400' }
};

const LEVERAGE_OPTIONS = ['2x Leverage', '5x Leverage', '10x Leverage', '20x Leverage', '50x Leverage'];

export default function DerivativesPage() {
  const [hideBalances, setHideBalances] = useState(false);
  const [activeSideTab, setActiveSideTab] = useState('Long'); // Long or Short
  const [selectedPairKey, setSelectedPairKey] = useState('BTC-PERP');
  const [selectedLeverage, setSelectedLeverage] = useState('10x Leverage');
  const [isLeverageDropdownOpen, setIsLeverageDropdownOpen] = useState(false);
  const [txNotification, setTxNotification] = useState(null);

  const dropdownRef = useRef(null);

  // Dynamic Firebase-Driven States
  const [contracts, setContracts] = useState(INITIAL_CONTRACT_PAIRS);
  const [positionsHistory, setPositionsHistory] = useState([]);

  const activeContract = contracts[selectedPairKey] || contracts['BTC-PERP'];
  const totalMarginEquity = Object.values(contracts).reduce((acc, curr) => acc + (curr.walletBalance || 0), 0);
  const totalOpenInterest = Object.values(contracts).reduce((acc, curr) => acc + (curr.openInterest || 0), 0);

  // Close dropdown when clicking outside the element container
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsLeverageDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 1. Firebase Sync: Listen to user derivative margin accounts & positions
  useEffect(() => {
    if (!db || !CURRENT_USER_ID) return;

    const userDocRef = doc(db, 'users', CURRENT_USER_ID);
    
    const unsubscribeDerivatives = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.derivativeBalances) {
          setContracts(prev => {
            const updated = { ...prev };
            Object.keys(updated).forEach(key => {
              if (data.derivativeBalances[key]) {
                updated[key] = {
                  ...updated[key],
                  walletBalance: data.derivativeBalances[key].walletBalance ?? 0,
                  openInterest: data.derivativeBalances[key].openInterest ?? 0,
                  markPrice: data.derivativeBalances[key].markPrice ?? updated[key].markPrice
                };
              }
            });
            return updated;
          });
        }
      }
    }, (error) => {
      console.error("Error reading live derivative vectors:", error);
    });

    return () => unsubscribeDerivatives();
  }, []);

  // 2. Firebase Sync: Listen to chronological derivatives execution streaming history
  useEffect(() => {
    if (!db || !CURRENT_USER_ID) return;

    const positionsCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'derivative_positions');
    const positionsQuery = query(positionsCollectionRef, orderBy('timestamp', 'desc'));

    const unsubscribePositions = onSnapshot(positionsQuery, (querySnapshot) => {
      const positions = [];
      querySnapshot.forEach((doc) => {
        const docData = doc.data();
        positions.push({
          id: doc.id,
          side: docData.side,
          marginUsed: docData.marginUsed,
          contract: docData.contract,
          leverage: docData.leverage,
          entryPrice: docData.entryPrice,
          liquidationPrice: docData.liquidationPrice,
          status: docData.status || 'Open',
          date: docData.timestamp?.toDate() ? docData.timestamp.toDate().toLocaleString() : 'Processing...'
        });
      });
      setPositionsHistory(positions);
    }, (error) => {
      console.error("Error streaming active trade sequences:", error);
    });

    return () => unsubscribePositions();
  }, []);

  // Derivatives Leverage Order Form Submission via Formik
  const orderFormik = useFormik({
    initialValues: {
      marginAmount: ''
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      marginAmount: Yup.number()
        .typeError('Margin commitment quantities must be numerical values')
        .positive('Margin allocation must exceed zero')
        .required('Position margin size parameter is required')
        .test('margin-check', 'Requested order allocation size exceeds available collateral balance', function(value) {
          if (!value) return false;
          return value <= activeContract.walletBalance;
        })
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        setTxNotification(null);
        const positionsCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'derivative_positions');
        
        const levInt = parseInt(selectedLeverage) || 10;
        const mark = activeContract.markPrice;
        
        // Calculated liquidation boundary framework formulas
        let liqPrice = 0;
        const mm = activeContract.maintenanceMargin / 100;
        if (activeSideTab === 'Long') {
          liqPrice = mark * (1 - (1 / levInt) + mm);
        } else {
          liqPrice = mark * (1 + (1 / levInt) - mm);
        }

        await addDoc(positionsCollectionRef, {
          side: activeSideTab, // 'Long' or 'Short'
          marginUsed: parseFloat(values.marginAmount),
          contract: selectedPairKey,
          leverage: selectedLeverage,
          entryPrice: mark,
          liquidationPrice: parseFloat(liqPrice.toFixed(2)),
          status: 'Open',
          timestamp: serverTimestamp()
        });

        setTxNotification({
          status: 'success',
          message: `${activeSideTab === 'Long' ? 'Long Position Buy Order' : 'Short Position Sell Order'} executed successfully! ${values.marginAmount} USDT bound into ${selectedLeverage} perpetual mechanics.`
        });
        resetForm();
      } catch (err) {
        setTxNotification({
          status: 'error',
          message: 'Database matching ledger tracking sync failed. Verify API pipelines.'
        });
        console.error("Firestore order write tracking error:", err);
      }
    }
  });

  // Safe parameters extraction for total tracking values calculations
  const leverageMultiplier = parseInt(selectedLeverage) || 10;
  const inputMargin = parseFloat(orderFormik.values.marginAmount) || 0;
  const totalPositionSize = (inputMargin * leverageMultiplier).toFixed(2);

  const calculateEstimatedLiquidation = () => {
    if (!inputMargin) return '0.00';
    const mark = activeContract.markPrice;
    const mm = activeContract.maintenanceMargin / 100;
    let computed = 0;
    if (activeSideTab === 'Long') {
      computed = mark * (1 - (1 / leverageMultiplier) + mm);
    } else {
      computed = mark * (1 + (1 / leverageMultiplier) - mm);
    }
    return computed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div 
      className="min-h-screen bg-slate-950 text-slate-200 antialiased font-sans tracking-normal selection:bg-rose-500/30" 
      style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
    >
      
      {/* Top Asset Metrics Context Bar Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
        <div className="flex items-center gap-3">
          <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20 shrink-0">
            <FaChartBar className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight uppercase">Derivatives Core Engine</h1>
            <p className="text-xs text-slate-400 font-normal mt-0.5 leading-relaxed">Cross-Isolated Margin Leveraged Liquidity Protocol Portal</p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex justify-between sm:justify-end gap-6 items-center border-t border-slate-800/60 sm:border-0 pt-3 sm:pt-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold tracking-wider uppercase">
              <span>Cross Margin Collateral</span>
              <button onClick={() => setHideBalances(!hideBalances)} className="text-slate-400 hover:text-slate-200 focus:outline-none">
                {hideBalances ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-lg sm:text-xl font-bold text-white font-mono mt-0.5 tracking-tight">
              {hideBalances ? '********' : `$${(totalMarginEquity ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              <span className="text-xs text-slate-500 font-normal ml-1">USDT</span>
            </p>
          </div>
          <div className="border-l border-slate-800 pl-6">
            <span className="text-xs text-slate-400 font-semibold block tracking-wider uppercase">Total Bound Exposure</span>
            <p className="text-lg sm:text-xl font-bold text-rose-400 font-mono mt-0.5 tracking-tight">
              {hideBalances ? '********' : `$${(totalOpenInterest ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </p>
          </div>
        </div>
      </header>

      {/* Workspace Matrix Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-5 max-w-[1650px] mx-auto">
        
        {/* Left Side: Market contracts metrics desk */}
        <div className="order-2 lg:order-1 lg:col-span-7 flex flex-col gap-5">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-3.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-200 uppercase flex items-center gap-2">
                <MdOutlineQueryStats className="w-4 h-4 text-rose-400" /> Perpetual Index Assets Market Track
              </span>
              <span className="hidden sm:inline text-xs text-slate-400 font-semibold uppercase tracking-wider">Engine Status: Real-Time Sync</span>
            </div>

            <div className="p-2 sm:p-4 overflow-x-auto select-none">
              <table className="w-full text-left text-sm min-w-[500px]">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800/60 pb-2">
                    <th className="p-3 font-semibold text-xs uppercase tracking-wider">Contract Engine</th>
                    <th className="p-3 font-semibold text-xs uppercase tracking-wider">Index Mark Price</th>
                    <th className="p-3 font-semibold text-xs uppercase tracking-wider">Funding / 8h</th>
                    <th className="p-3 font-semibold text-xs uppercase tracking-wider text-right">Available Margin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {Object.keys(contracts).map((key) => {
                    const pair = contracts[key];
                    return (
                      <tr 
                        key={key} 
                        onClick={() => {
                          setSelectedPairKey(key);
                          setTxNotification(null);
                        }}
                        className={`hover:bg-slate-800/40 transition-colors cursor-pointer ${selectedPairKey === key ? 'bg-slate-800 text-white' : ''}`}
                      >
                        <td className="p-3.5 font-bold flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full ${pair.iconColor} bg-current shrink-0`}></span>
                          <span className="font-mono text-sm tracking-tight">{key}</span>
                          <span className="hidden sm:inline text-xs text-slate-400 font-normal">({pair.name})</span>
                        </td>
                        <td className="p-3.5 font-mono font-bold text-slate-100">
                          ${(pair.markPrice ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="p-3.5 font-mono text-emerald-400 font-bold">
                          {(pair.fundingRate ?? 0).toFixed(3)}%
                        </td>
                        <td className="p-3.5 font-mono text-right text-slate-200 font-medium">
                          {hideBalances ? '********' : (pair.walletBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Core Leveraged Positions Risk Matrix Terminal */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-3.5 flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
              <FaHistory className="w-4 h-4 text-slate-400" />
              <span>Active Leverage Positions Matrix Tracker</span>
            </div>
            <div className="p-3 sm:p-5">
              {positionsHistory.length > 0 ? (
                <div className="divide-y divide-slate-800/40">
                  {positionsHistory.map((pos) => (
                    <div key={pos.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between text-sm gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${pos.side === 'Long' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {pos.side === 'Long' ? <FiTrendingUp className="w-4 h-4" /> : <FiTrendingDown className="w-4 h-4" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-white font-bold font-mono text-base tracking-tight">{pos.contract}</span>
                            <span className="bg-slate-950 border border-slate-800 text-xs px-2 py-0.5 rounded text-slate-100 font-bold font-mono">{pos.leverage}</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-normal">
                            Executed: {pos.date} <span className="text-slate-700 mx-1.5">·</span> Margin Allocated: <strong className="text-slate-300 font-mono">{pos.marginUsed} USDT</strong>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex justify-between sm:justify-end gap-6 text-right items-center border-t border-slate-800/60 sm:border-0 pt-3 sm:pt-0">
                        <div>
                          <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Entry Index Price</p>
                          <p className="text-slate-100 font-bold font-mono mt-1 text-sm">${(pos.entryPrice ?? 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-rose-400 text-xs font-semibold uppercase tracking-wider flex items-center gap-0.5 justify-end">Liq Boundary</p>
                          <p className="text-rose-400 font-bold font-mono mt-1 text-sm">${(pos.liquidationPrice ?? 0).toLocaleString()}</p>
                        </div>
                        <div className="min-w-[70px] text-right">
                          <span className="text-xs bg-slate-950 text-emerald-400 px-3 py-1 rounded-md border border-emerald-500/20 block text-center font-bold tracking-wide uppercase">{pos.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-14 text-center text-slate-400 text-sm font-normal leading-relaxed">
                  No open continuous derivatives liability metrics detected on this architecture link.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Interactive Action Trade Form Panel */}
        <div className="order-1 lg:order-2 lg:col-span-5 flex flex-col gap-5">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col gap-4">
            
            {txNotification && (
              <div className={`p-4 rounded-lg flex items-start gap-3 text-sm font-normal border leading-relaxed ${
                txNotification.status === 'success' 
                  ? 'bg-emerald-950/40 border-emerald-800/50 text-emerald-300' 
                  : 'bg-rose-950/40 border-rose-800/50 text-rose-300'
              }`}>
                {txNotification.status === 'success' ? (
                  <FaCheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <FaExclamationTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed text-justify">{txNotification.message}</span>
              </div>
            )}

            {/* Core Directives Action Tabs */}
            <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
              {['Long', 'Short'].map((side) => {
                const isSideActive = activeSideTab === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      setActiveSideTab(side);
                      setTxNotification(null);
                    }}
                    className={`flex-1 py-2.5 text-xs font-bold rounded transition-colors uppercase tracking-wider ${
                      isSideActive 
                        ? side === 'Long' 
                          ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-950/20' 
                          : 'bg-rose-600 text-white font-bold shadow-md shadow-rose-950/20'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    Open {side}
                  </button>
                );
              })}
            </div>

            {/* Selected Vault Track Profile Header Tag */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex justify-between items-center text-sm">
              <span className="text-slate-400 font-medium">Index Engine Frame</span>
              <div className="flex items-center gap-2 font-bold text-white bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800 font-mono">
                <span className={`w-2 h-2 rounded-full ${activeContract.iconColor} bg-current`}></span>
                <span>{selectedPairKey}</span>
              </div>
            </div>

            {/* Leverage Scaling Parameters Dropdown */}
            <div className="flex flex-col gap-2">
              <label className="text-xs text-slate-400 font-bold uppercase tracking-wider px-1">Leverage Multiplier Matrix</label>
              <div className="relative" ref={dropdownRef}>
                <button 
                  type="button" 
                  onClick={() => setIsLeverageDropdownOpen(!isLeverageDropdownOpen)}
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-600 p-3 rounded-lg text-sm flex justify-between items-center text-slate-100 transition-all font-bold font-mono"
                >
                  <span>{selectedLeverage}</span>
                  <FaChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isLeverageDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isLeverageDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1 border border-slate-800 bg-slate-900 rounded-lg shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                    {LEVERAGE_OPTIONS.map((lev) => (
                      <button
                        key={lev}
                        type="button"
                        onClick={() => {
                          setSelectedLeverage(lev);
                          setIsLeverageDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 transition-colors text-sm font-bold block font-mono ${
                          selectedLeverage === lev ? 'bg-slate-800 text-rose-400' : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        {lev}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Active Execution Form Core */}
            <form onSubmit={orderFormik.handleSubmit} className="flex flex-col gap-4 border-t border-slate-800/60 pt-4">
              
              <div>
                <div className={`bg-slate-950 border rounded-lg p-3 flex justify-between items-center transition-colors ${orderFormik.touched.marginAmount && orderFormik.errors.marginAmount ? 'border-rose-500' : 'border-slate-800 focus-within:border-slate-600'}`}>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">Position Order Margin Bond</span>
                    <input 
                      type="text" 
                      placeholder="0.00" 
                      name="marginAmount"
                      value={orderFormik.values.marginAmount} 
                      onChange={orderFormik.handleChange}
                      onBlur={orderFormik.handleBlur}
                      className="bg-transparent text-left font-mono text-white text-base font-bold focus:outline-none w-full mt-0.5 placeholder-slate-800"
                    />
                  </div>
                  <div className="text-right shrink-0 flex items-center pl-2">
                    <button 
                      type="button"
                      onClick={() => orderFormik.setFieldValue('marginAmount', activeContract.walletBalance)}
                      className="text-xs bg-slate-800 hover:bg-slate-700 text-rose-400 px-2.5 py-1 rounded font-bold transition-colors uppercase tracking-wider mr-2"
                    >
                      Max
                    </button>
                    <span className="text-slate-400 font-bold text-xs font-mono">USDT</span>
                  </div>
                </div>
                {orderFormik.touched.marginAmount && orderFormik.errors.marginAmount && (
                  <p className="text-rose-500 text-xs mt-2 ml-1 font-semibold leading-normal">{orderFormik.errors.marginAmount}</p>
                )}
              </div>

              {/* Dynamic Mathematical Risk Metric Modules Output */}
              <div className="text-xs text-slate-400 flex flex-col gap-2.5 bg-slate-950/40 p-4 rounded-lg border border-slate-800/40 font-bold font-mono">
                <div className="flex justify-between">
                  <span className="font-sans text-slate-400 font-medium">Available Collateral Capital</span>
                  <span className="text-slate-200">{(activeContract.walletBalance ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDT</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-slate-400 font-medium">Total Bound Size Value</span>
                  <span className="text-slate-200">${(totalPositionSize ?? 0).toLocaleString()} USDT</span>
                </div>
                <div className="flex justify-between border-t border-slate-800/50 pt-2.5 mt-0.5 text-rose-400 font-bold">
                  <span className="flex items-center gap-1 font-sans"><FiPercent className="w-4 h-4" /> Estimated Liquidation Price</span>
                  <span>${calculateEstimatedLiquidation()}</span>
                </div>
              </div>

              {activeSideTab === 'Long' ? (
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3.5 text-xs text-emerald-400/90 leading-relaxed flex gap-2.5 font-normal text-justify">
                  <FaShieldAlt className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                  <span>Long order configuration bounds account equity parameters inside continuous buying vectors. Profit parameters appreciate above entry indexes. Capital liquidation risk triggers if mark price indexes decline past calculations bounds.</span>
                </div>
              ) : (
                <div className="bg-rose-500/5 border border-rose-500/10 rounded-lg p-3.5 text-xs text-rose-400/90 leading-relaxed flex gap-2.5 font-normal text-justify">
                  <FaExclamationTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>Short sell liabilities generate profits when underlying assets decline below entry levels. Conversely, upward price momentum risks contract depletion and liquidation if market trends breach computation limits.</span>
                </div>
              )}

              <button
                type="submit"
                className={`w-full text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all uppercase tracking-wider text-xs ${
                  activeSideTab === 'Long' 
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-950/20' 
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-950/20'
                }`}
              >
                {activeSideTab === 'Long' ? 'Initiate Leveraged Long Position' : 'Initiate Leveraged Short Position'} 
                <FiArrowUpRight className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  );
}