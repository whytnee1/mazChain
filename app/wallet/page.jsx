"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { 
  FaShieldAlt, 
  FaChevronDown, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaWallet,
  FaHistory,
  FaCopy
} from 'react-icons/fa';
import { 
  FiEye, 
  FiEyeOff, 
  FiArrowUpRight, 
  FiArrowDownRight 
} from 'react-icons/fi';
import { MdOutlineAnalytics } from 'react-icons/md';
import { QRCodeSVG } from 'qrcode.react';

// Firebase Client SDK Imports
import { db } from "@/config/firebase"; 
import { doc, onSnapshot, collection, addDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';

// Simulated Authenticated User ID
const CURRENT_USER_ID = "user_placeholder_id";

// Dynamic landing page asset configurations initialized at 0
const INITIAL_ASSETS = {
  'USDT': { name: 'Tether', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-emerald-500' },
  'USDC': { name: 'USD Coin', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-blue-500' },
  'BTC': { name: 'Bitcoin', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-amber-500' },
  'ETH': { name: 'Ethereum', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-purple-500' },
  'SOL': { name: 'Solana', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-cyan-400' },
  'XRP': { name: 'Ripple', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-indigo-400' },
  'DOGE': { name: 'Dogecoin', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-yellow-500' },
  'TRX': { name: 'Tron', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-red-500' },
  'PI': { name: 'Pi Network', balance: 0, frozen: 0, estimatedValue: 0, iconColor: 'text-violet-400' }
};

const NETWORK_OPTIONS = ['Tron (TRC20)', 'Ethereum (ERC20)', 'BNB Smart Chain (BEP20)'];

export default function WalletPage() {
  const [hideBalances, setHideBalances] = useState(false);
  const [activeActionTab, setActiveActionTab] = useState('Deposit'); 
  const [selectedAssetKey, setSelectedAssetKey] = useState('USDT');
  const [selectedNetwork, setSelectedNetwork] = useState('Tron (TRC20)');
  const [isNetworkDropdownOpen, setIsNetworkDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [txNotification, setTxNotification] = useState(null);

  const dropdownRef = useRef(null);

  // Dynamic Firebase-Driven States
  const [assets, setAssets] = useState(INITIAL_ASSETS);
  const [transactionLogs, setTransactionLogs] = useState([]);

  const activeAsset = assets[selectedAssetKey] || assets['USDT'];
  const totalEstimatedEquity = Object.values(assets).reduce((acc, curr) => acc + (curr.estimatedValue || 0), 0);

  // Asset-to-Network specific deposit infrastructure configurations
  const networkAddresses = {
    'USDT': {
      'Tron (TRC20)': 'TX9zN2wVb8Pks7mTYBqE8ZNu4G8rJQxXwA',
      'Ethereum (ERC20)': '0x71C7656EC7ab88b098defB751B7401B5f6d1476B',
      'BNB Smart Chain (BEP20)': '0x3F5CE6EC7ab88b098defB751B7401B5f6d1476B'
    },
    'USDC': {
      'Ethereum (ERC20)': '0x94D86EC7ab88b098defB751B7401B5f6d1476B',
      'BNB Smart Chain (BEP20)': '0x52A96EC7ab88b098defB751B7401B5f6d1476B'
    },
    'BTC': {
      'BNB Smart Chain (BEP20)': '0x21B7656EC7ab88b098defB751B7401B5f6d1476B'
    },
    'ETH': {
      'Ethereum (ERC20)': '0x42E7656EC7ab88b098defB751B7401B5f6d1476B',
      'BNB Smart Chain (BEP20)': '0x88F7656EC7ab88b098defB751B7401B5f6d1476B'
    },
    'SOL': {},
    'XRP': {
      'BNB Smart Chain (BEP20)': '0x11C7656EC7ab88b098defB751B7401B5f6d1476B'
    },
    'DOGE': {
      'BNB Smart Chain (BEP20)': '0x99A7656EC7ab88b098defB751B7401B5f6d1476B'
    },
    'TRX': {
      'Tron (TRC20)': 'TM3vN2wVb8Pks7mTYBqE8ZNu4G8rJQxXwA'
    },
    'PI': {
      'Tron (TRC20)': 'GACzN2wVb8Pks7mTYBqE8ZNu4G8rJQxXwA'
    }
  };

  // Safe address fallback retriever matching user token and chain configurations
  const getActiveDepositAddress = () => {
    const assetMap = networkAddresses[selectedAssetKey];
    if (assetMap && assetMap[selectedNetwork]) {
      return assetMap[selectedNetwork];
    }
    return '0x71C7656EC7ab88b098defB751B7401B5f6d1476B';
  };

  // Close dropdown when clicking outside the panel element context container
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsNetworkDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update default active chain mapping whenever active target asset changes
  useEffect(() => {
    const availableChains = networkAddresses[selectedAssetKey];
    if (availableChains) {
      const firstAvailableChain = Object.keys(availableChains)[0];
      if (firstAvailableChain && !availableChains[selectedNetwork]) {
        setSelectedNetwork(firstAvailableChain);
      }
    }
  }, [selectedAssetKey]);

  // 1. Firebase Sync: Listen to live balance parameters updates
  useEffect(() => {
    if (!db || !CURRENT_USER_ID) return;

    const userDocRef = doc(db, 'users', CURRENT_USER_ID);
    
    const unsubscribeBalances = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.balances) {
          setAssets(prev => {
            const updated = { ...prev };
            Object.keys(updated).forEach(key => {
              if (data.balances[key]) {
                updated[key] = {
                  ...updated[key],
                  balance: data.balances[key].balance || 0,
                  frozen: data.balances[key].frozen || 0,
                  estimatedValue: data.balances[key].estimatedValue || 0
                };
              }
            });
            return updated;
          });
        }
      }
    }, (error) => {
      console.error("Error reading live assets mapping:", error);
    });

    return () => unsubscribeBalances();
  }, []);

  // 2. Firebase Sync: Listen to chronological history logs streams
  useEffect(() => {
    if (!db || !CURRENT_USER_ID) return;

    const txCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'transactions');
    const txQuery = query(txCollectionRef, orderBy('timestamp', 'desc'));

    const unsubscribeTransactions = onSnapshot(txQuery, (querySnapshot) => {
      const logs = [];
      querySnapshot.forEach((doc) => {
        const docData = doc.data();
        logs.push({
          id: doc.id,
          type: docData.type,
          amount: docData.amount,
          asset: docData.asset,
          address: docData.address,
          status: docData.status || 'Completed',
          date: docData.timestamp?.toDate() ? docData.timestamp.toDate().toLocaleString() : 'Processing...'
        });
      });
      setTransactionLogs(logs);
    }, (error) => {
      console.error("Error reading transaction collections:", error);
    });

    return () => unsubscribeTransactions();
  }, []);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(getActiveDepositAddress());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Withdrawal Pipeline Form Validation Core Engine via Formik
  const withdrawFormik = useFormik({
    initialValues: {
      address: '',
      amount: ''
    },
    enableReinitialize: true,
    validationSchema: Yup.object({
      address: Yup.string()
        .required('Recipient network wallet address required')
        .min(10, 'Target address structure fails safety checks'),
      amount: Yup.number()
        .typeError('Withdrawal parameters must contain numeric quantities')
        .positive('Value amounts must exceed zero')
        .required('Amount value metric is required')
        .test('balance-check', 'Requested value exceeds un-staked ledger limits', function(value) {
          if (!value) return false;
          return value <= activeAsset.balance;
        })
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        setTxNotification(null);
        const txCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'transactions');
        await addDoc(txCollectionRef, {
          type: 'Withdrawal',
          amount: parseFloat(values.amount),
          asset: selectedAssetKey,
          address: values.address,
          status: 'Processing',
          timestamp: serverTimestamp()
        });

        setTxNotification({
          status: 'success',
          message: `Withdrawal request signed! ${values.amount} ${selectedAssetKey} logged into Firestore processing queues.`
        });
        resetForm();
      } catch (err) {
        setTxNotification({
          status: 'error',
          message: 'Database persistence sync failed. Check Firebase network nodes.'
        });
        console.error("Firestore submission write tracking error:", err);
      }
    }
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100" style={{ fontFamily: 'Arial, sans-serif' }}>
      
      {/* Top Asset Metrics Context Bar Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
            <FaWallet className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-wide uppercase">Safe system for storing Asset</h1>
            <p className="text-sm text-slate-500">Secure Node Balance Layer</p>
          </div>
        </div>

        <div className="flex gap-6 items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400 font-medium">
              <span>Total Estimated Valuation</span>
              <button onClick={() => setHideBalances(!hideBalances)} className="text-slate-500 hover:text-slate-300">
                {hideBalances ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-base font-bold text-emerald-400 font-mono mt-0.5">
              {hideBalances ? '********' : `$${totalEstimatedEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              <span className="text-xs text-slate-400 font-normal ml-1" style={{ fontFamily: 'Arial, sans-serif' }}>USDT</span>
            </p>
          </div>
        </div>
      </header>

      {/* Workspace Matrix Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1600px] mx-auto">
        
        {/* Left Side: Asset Balances breakdown tables desk */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-3.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wide text-slate-200 uppercase flex items-center gap-2">
                <MdOutlineAnalytics className="w-4 h-4 text-emerald-400" /> Account Asset Allocation Matrix
              </span>
              <span className="text-[10px] text-slate-500 font-mono">Layer Node Latency: Live</span>
            </div>

            <div className="p-4 overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[500px]">
                <thead>
                  <tr className="text-slate-500 text-sm border-b border-slate-800/50 pb-2">
                    <th className="pb-2 font-medium">Token Asset</th>
                    <th className="pb-2 font-medium">Available Balance</th>
                    <th className="pb-2 font-medium">Frozen / Locked</th>
                    <th className="pb-2 font-medium text-right">Estimated Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/30">
                  {Object.keys(assets).map((key) => {
                    const token = assets[key];
                    return (
                      <tr 
                        key={key} 
                        onClick={() => {
                          setSelectedAssetKey(key);
                          setTxNotification(null);
                        }}
                        className={`hover:bg-slate-800/20 transition-colors cursor-pointer ${selectedAssetKey === key ? 'bg-slate-800/60' : ''}`}
                      >
                        <td className="py-3.5 font-semibold flex items-center gap-2.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${token.iconColor} bg-current`}></span>
                          <span className="text-white">{key}</span>
                          <span className="text-[10px] text-slate-400 font-normal">({token.name})</span>
                        </td>
                        <td className="py-3.5 font-mono text-slate-200">
                          {hideBalances ? '********' : token.balance.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                        </td>
                        <td className="py-3.5 font-mono text-slate-500">
                          {hideBalances ? '********' : token.frozen.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                        </td>
                        <td className="py-3.5 font-mono text-right text-slate-300 font-semibold">
                          {hideBalances ? '********' : `$${token.estimatedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Historical Settlement Logs */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-3 flex items-center gap-2 text-sm font-semibold text-slate-300">
              <FaHistory className="w-3.5 h-3.5 text-slate-400" />
              <span>Recent Transaction Logs</span>
            </div>
            <div className="p-4">
              {transactionLogs.length > 0 ? (
                <div className="divide-y divide-slate-800/40">
                  {transactionLogs.map((log) => (
                    <div key={log.id} className="py-3 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-3" style={{ fontFamily: 'Arial, sans-serif' }}>
                        <div className={`p-1.5 rounded ${log.type === 'Deposit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                          {log.type === 'Deposit' ? <FiArrowDownRight className="w-3.5 h-3.5" /> : <FiArrowUpRight className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <p className="text-slate-200 font-semibold">{log.type} Verification Pass</p>
                          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{log.date} · Route: {log.address?.slice(0,7)}...{log.address?.slice(-4)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold ${log.type === 'Deposit' ? 'text-emerald-400' : 'text-slate-300'}`}>
                          {log.type === 'Deposit' ? '+' : '-'}{log.amount} {log.asset}
                        </p>
                        <span className={`text-[10px] bg-slate-950 px-1.5 py-0.5 rounded border mt-1 inline-block ${log.status === 'Completed' ? 'text-emerald-400 border-emerald-500/10' : 'text-amber-400 border-amber-500/10'}`} style={{ fontFamily: 'Arial, sans-serif' }}>{log.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-slate-500 text-xs uppercase tracking-wider font-mono">
                  No execution transactions registered on this node profile.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Interactive Action Terminal Form */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            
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

            {/* Core Action Selector Tabs */}
            <div className="bg-slate-950 p-1 rounded-lg border border-slate-800 flex">
              {['Deposit', 'Withdrawal'].map((tab) => {
                const normalizedTab = tab === 'Withdrawal' ? 'Withdraw' : tab;
                const isTabActive = activeActionTab === normalizedTab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setActiveActionTab(normalizedTab);
                      setTxNotification(null);
                    }}
                    className={`flex-1 py-2 text-xs font-medium rounded transition-colors uppercase tracking-wider ${
                      isTabActive ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Current Context Asset Identification Profile Tag */}
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Selected Settlement Asset</span>
              <div className="flex items-center gap-2 font-bold text-white bg-slate-900 px-3 py-1.5 rounded-md border border-slate-800">
                <span className={`w-2 h-2 rounded-full ${activeAsset.iconColor} bg-current`}></span>
                <span>{selectedAssetKey}</span>
              </div>
            </div>

            {/* Network Infrastructure Selection Dropdown */}
            <div className="flex flex-col gap-1.5" ref={dropdownRef}>
              <label className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide px-1">Select the network for your transaction</label>
              <div className="relative">
                <button 
                  type="button" 
                  onClick={() => setIsNetworkDropdownOpen(!isNetworkDropdownOpen)}
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 p-2.5 rounded-lg text-xs flex justify-between items-center text-slate-200 transition-all font-medium"
                >
                  <span>{selectedNetwork}</span>
                  <FaChevronDown className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${isNetworkDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isNetworkDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1 border border-slate-800 bg-slate-900 rounded-lg shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                    {NETWORK_OPTIONS.map((net) => {
                      const isAvailableOnAsset = networkAddresses[selectedAssetKey]?.[net];
                      return (
                        <button
                          key={net}
                          type="button"
                          onClick={() => {
                            setSelectedNetwork(net);
                            setIsNetworkDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-2.5 transition-colors text-xs font-semibold block ${
                            selectedNetwork === net ? 'bg-slate-800 text-emerald-400' : 'hover:bg-slate-800 text-slate-300'
                          } ${!isAvailableOnAsset ? 'opacity-40 italic' : ''}`}
                        >
                          {net} {!isAvailableOnAsset && '(Unsupported Bridge)'}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Rendering Module Interface Section Block */}
            {activeActionTab === 'Deposit' ? (
              
              /* DEPOSIT INTERFACE COMPONENT LAYER BLOCK */
              <div className="flex flex-col gap-4 border-t border-slate-800/60 pt-4">
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3">
                  <div className="bg-white p-2.5 rounded-lg border border-slate-800 flex items-center justify-center shadow-md">
                    <QRCodeSVG 
                      value={getActiveDepositAddress()} 
                      size={128}
                      bgColor="#FFFFFF"
                      fgColor="#000000"
                      level="H"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 max-w-xs leading-relaxed">Scan this gateway parameters configuration tag to allocate asset distributions to this execution profile node.</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide px-1">Your Personal Node Address</label>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 flex justify-between items-center font-mono text-xs text-slate-200 break-all select-all">
                    <span className="pr-2">{getActiveDepositAddress()}</span>
                    <button 
                      type="button" 
                      onClick={handleCopyAddress}
                      className="bg-slate-800 hover:bg-slate-700 p-2 rounded text-slate-300 hover:text-white shrink-0 transition-colors"
                      style={{ fontFamily: 'Arial, sans-serif' }}
                      title="Copy Address to Clipboard"
                    >
                      {copied ? <span className="text-[10px] text-emerald-400 font-bold px-0.5">Copied!</span> : <FaCopy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-3 text-[11px] text-amber-400 leading-relaxed flex gap-2.5">
                  <FaShieldAlt className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                  <span>Send only <strong>{selectedAssetKey}</strong> assets across the <strong>{selectedNetwork}</strong> route framework. Transferring assets over incompatible layer tracks results in irreversible parameter structural deletion errors.</span>
                </div>
              </div>

            ) : (

              /* WITHDRAWAL INTERFACE COMPONENT LAYER BLOCK */
              <form onSubmit={withdrawFormik.handleSubmit} className="flex flex-col gap-4 border-t border-slate-800/60 pt-4">
                
                <div>
                  <div className={`bg-slate-950 border rounded-lg p-2.5 flex flex-col gap-1 transition-colors ${withdrawFormik.touched.address && withdrawFormik.errors.address ? 'border-rose-500' : 'border-slate-800 focus-within:border-slate-700'}`}>
                    <span className="text-slate-500 font-medium text-[10px] uppercase tracking-wider">Target Recipient Address</span>
                    <input 
                      type="text" 
                      name="address"
                      placeholder="Enter target wallet link structure" 
                      value={withdrawFormik.values.address} 
                      onChange={withdrawFormik.handleChange}
                      onBlur={withdrawFormik.handleBlur}
                      className="bg-transparent text-slate-100 font-mono text-xs focus:outline-none w-full mt-0.5 placeholder-slate-700"
                    />
                  </div>
                  {withdrawFormik.touched.address && withdrawFormik.errors.address && (
                    <p className="text-rose-500 text-[10px] mt-1 ml-1 font-medium">{withdrawFormik.errors.address}</p>
                  )}
                </div>

                <div>
                  <div className={`bg-slate-950 border rounded-lg p-2.5 flex justify-between items-center transition-colors ${withdrawFormik.touched.amount && withdrawFormik.errors.amount ? 'border-rose-500' : 'border-slate-800 focus-within:border-slate-700'}`}>
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-500 font-medium text-[10px] uppercase tracking-wider">Withdrawal Sizing Volume</span>
                      <input 
                        type="text" 
                        placeholder="0.00" 
                        name="amount"
                        value={withdrawFormik.values.amount} 
                        onChange={withdrawFormik.handleChange}
                        onBlur={withdrawFormik.handleBlur}
                        className="bg-transparent text-left font-mono text-slate-100 text-xs font-semibold focus:outline-none w-40 mt-0.5 placeholder-slate-700"
                      />
                    </div>
                    <div className="text-right">
                      <button 
                        type="button"
                        onClick={() => withdrawFormik.setFieldValue('amount', activeAsset.balance)}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-emerald-400 px-1.5 py-0.5 rounded font-bold transition-colors uppercase tracking-wide mr-2"
                      >
                        Max
                      </button>
                      <span className="text-slate-400 font-bold text-xs font-mono">{selectedAssetKey}</span>
                    </div>
                  </div>
                  {withdrawFormik.touched.amount && withdrawFormik.errors.amount && (
                    <p className="text-rose-500 text-[10px] mt-1 ml-1 font-medium">{withdrawFormik.errors.amount}</p>
                  )}
                </div>

                {/* Available Pool Ledger Context Metrics Info Display */}
                <div className="text-[11px] text-slate-400 flex flex-col gap-1.5 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/40 font-medium font-mono">
                  <div className="flex justify-between">
                    <span>Account Clear Balance</span>
                    <span className="text-slate-200">{activeAsset.balance} {selectedAssetKey}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Network Transaction Fuel Fee</span>
                    <span className="text-slate-300">0.00 {selectedAssetKey}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/20 active:scale-[0.99] transition-all uppercase tracking-wider text-xs"
                >
                  Confirm Withdrawal Execution <FiArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}