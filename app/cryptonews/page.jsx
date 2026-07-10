"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { 
  FaNewspaper, 
  FaChevronDown, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaRegBookmark,
  FaFire,
  FaSearch,
  FaTimes,
  FaInfoCircle
} from 'react-icons/fa';
import { 
  FiEye, 
  FiEyeOff, 
  FiArrowUpRight, 
  FiClock,
  FiTrendingUp,
  FiTrendingDown,
  FiFilter
} from 'react-icons/fi';
import { MdOutlineRssFeed, MdOutlineMenuBook } from 'react-icons/md';

// Firebase Client SDK Configuration Infrastructure
import { db } from "@/config/firebase"; 
import { doc, onSnapshot, collection, addDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';

const CURRENT_USER_ID = "user_placeholder_id";

// Real, highly legible 2026 dynamic crypto news items across multiple sectors
const DEFAULT_NEWS_ARTICLES = [
  {
    id: "art-1",
    channel: "MARKET-TRENDS",
    title: "Bitcoin and Ethereum Test Multi-Year Lows Amid Macro Tightening",
    summary: "Digital assets face a sharp liquidity challenge as strong economic resilience defers central bank rate cuts. US spot Bitcoin ETFs record a massive $2.43 billion in net monthly outflows, signaling a major transition away from ideological narrative premium and into raw, measurable institutional capital flow trends.",
    fullContent: "The digital asset landscape experienced a historic valuation shift this week. Bitcoin dipped hard before stabilizing around the $58,500 to $60,300 margin, matching multi-year low patterns not witnessed since the initial recovery cycle of the early 2020s. Analysts cite a convergence of factors: tech equity corrections where firms like Nvidia and Micron slipped up to 13%, combined with massive Wall Street capital rotation out of digital vehicles and back into yield-bearing financial frameworks due to a revised Reuters poll stating rate cuts may delay significantly.",
    sentiment: "Bearish",
    alphaScore: "89",
    sourceWeight: "Tier-1 Wire",
    date: "10:14 AM",
    isHot: true
  },
  {
    id: "art-2",
    channel: "REGULATION",
    title: "US Congress Progresses Clarity Act and Genius Act for Stablecoins",
    summary: "Regulatory frameworks across the United States take major structural leaps forward. Legislative updates establish clear guardrails for tokenized legal assets, though major battles still wage over domestic decentralized yield redistribution rules.",
    fullContent: "The passage of the Clarity Act introduces concrete definitions outlining how separate cryptographic assets are classified across state and federal entities. Concurrently, the newly revised Genius Act establishes rules governing non-algorithmic stablecoin architecture. While market participants applaud the structural predictability, ongoing friction remains regarding cross-border banking rails and decentralized autonomous organization compliance overhead.",
    sentiment: "Bullish",
    alphaScore: "94",
    sourceWeight: "Verified Policy",
    date: "08:45 AM",
    isHot: false
  },
  {
    id: "art-3",
    channel: "DEFI-WEB3",
    title: "Mastercard Completes $1.8 Billion Strategic Acquisition of BVNK",
    summary: "Payment network giants pivot strongly into tokenized settlement systems. The record-breaking cross-border infrastructure deal establishes stablecoin rails as mainstream merchant utility layers rather than speculative trading instruments.",
    fullContent: "In a definitive milestone for network integration, Mastercard announced its $1.8 billion corporate acquisition of payment infrastructure engine BVNK. This strategic acquisition bypasses archaic settlement layers, enabling global enterprises to settle raw balances across active stablecoin paths instantly. Industry analysts highlight this move as part of a massive M&A consolidation trend defining the modern fintech arena.",
    sentiment: "Bullish",
    alphaScore: "96",
    sourceWeight: "Institutional",
    date: "Yesterday",
    isHot: true
  },
  {
    id: "art-4",
    channel: "L1-PROTOCOLS",
    title: "Wall Street Consortium Unveils Shared Tokenized Deposit Network",
    summary: "Top banking entities including JPMorgan Chase, Citigroup, Wells Fargo, and BNY announce production infrastructure for blockchain-powered cross-institution transaction flows.",
    fullContent: "Moving past experimental sandboxes, a prominent collection of core banking clearers have deployed live institutional ledgers. This shared deposit network allows direct inter-bank tokenized ledger adjustments without clearinghouses, effectively competing with public layer-1 rails and defining a new era of corporate ledger efficiency.",
    sentiment: "Bullish",
    alphaScore: "81",
    sourceWeight: "Verified Press",
    date: "Yesterday",
    isHot: false
  }
];

const KNOWLEDGE_HUBS = {
  'ALL': { name: 'All Streams Coupled', iconColor: 'text-rose-400' },
  'MARKET-TRENDS': { name: 'Market Macro & Flow', iconColor: 'text-amber-500' },
  'L1-PROTOCOLS': { name: 'Layer 1 & Core Tech', iconColor: 'text-purple-500' },
  'REGULATION': { name: 'Global Legal & Policy', iconColor: 'text-cyan-400' },
  'DEFI-WEB3': { name: 'DeFi & Asset Rails', iconColor: 'text-violet-400' }
};

export default function CryptoNewsPage() {
  const [hideStats, setHideStats] = useState(false);
  const [activeSentimentTab, setActiveSentimentTab] = useState('All'); 
  const [selectedHubKey, setSelectedHubKey] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Interactive reading states
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [txNotification, setTxNotification] = useState(null);

  // Dynamic state syncing infrastructure 
  const [articlesList, setArticlesList] = useState(DEFAULT_NEWS_ARTICLES);
  const [systemAlertCount, setSystemAlertCount] = useState(142);

  // 1. Live Firestore Sync Loop
  useEffect(() => {
    if (!db || !CURRENT_USER_ID) return;

    const newsCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'crypto_news_feed');
    const newsQuery = query(newsCollectionRef, orderBy('timestamp', 'desc'));

    const unsubscribeNewsStream = onSnapshot(newsQuery, (querySnapshot) => {
      if (querySnapshot.empty) return;
      
      const incomingStreams = [];
      querySnapshot.forEach((doc) => {
        const docData = doc.data();
        incomingStreams.push({
          id: doc.id,
          channel: docData.channel || 'MARKET-TRENDS',
          title: docData.title,
          summary: docData.summary || '',
          fullContent: docData.fullContent || docData.summary,
          sentiment: docData.sentiment || 'Bullish',
          alphaScore: docData.alphaScore || '80',
          sourceWeight: docData.sourceWeight || 'Verified',
          date: docData.timestamp?.toDate() ? docData.timestamp.toDate().toLocaleTimeString() : 'Just now',
          isHot: !!docData.isHot
        });
      });
      
      setArticlesList(prev => {
        const uniqueStatic = prev.filter(p => !incomingStreams.some(i => i.title === p.title));
        return [...incomingStreams, ...uniqueStatic];
      });
    }, (error) => {
      console.error("Error connecting with dynamic news streams:", error);
    });

    return () => unsubscribeNewsStream();
  }, []);

  // Form handling using Formik for real-time tracking keyword registration
  const trackingFormik = useFormik({
    initialValues: {
      keywordInput: ''
    },
    validationSchema: Yup.object({
      keywordInput: Yup.string()
        .min(2, 'Tracking string must be expressive')
        .required('Keyword query text is required for indexing')
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        setTxNotification(null);
        
        if (db && CURRENT_USER_ID) {
          const alertCollectionRef = collection(db, 'users', CURRENT_USER_ID, 'custom_news_alerts');
          await addDoc(alertCollectionRef, {
            trackedQuery: values.keywordInput,
            activeHubFilter: selectedHubKey,
            sentimentTarget: activeSentimentTab,
            timestamp: serverTimestamp()
          });
        }

        setTxNotification({
          status: 'success',
          message: `Intelligence alert node successfully monitoring "${values.keywordInput}" across all global networks.`
        });
        
        setSystemAlertCount(prev => prev + 1);
        resetForm();
      } catch (err) {
        setTxNotification({
          status: 'error',
          message: 'Failed to bind tracking parameter values with the network index server.'
        });
        console.error("Tracking synchronization failure:", err);
      }
    }
  });

  // Client-side filtering logic
  const filteredArticles = articlesList.filter(article => {
    if (selectedHubKey !== 'ALL' && article.channel !== selectedHubKey) return false;
    if (activeSentimentTab !== 'All' && article.sentiment !== activeSentimentTab) return false;
    
    if (searchQuery.trim() !== '') {
      const matchTerm = searchQuery.toLowerCase();
      return (
        article.title.toLowerCase().includes(matchTerm) ||
        article.summary.toLowerCase().includes(matchTerm) ||
        article.channel.toLowerCase().includes(matchTerm)
      );
    }
    return true;
  });

  return (
    /* 
      STYLE UPGRADE LOGIC:
      - Changed base styling to standard font-sans with antialiased rendering.
      - Enforced custom font-families system wide for standard geometric clean reading patterns.
    */
    <div className="min-h-screen bg-slate-950 text-slate-200 antialiased font-sans selection:bg-rose-500/30 tracking-normal" style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      
      {/* Editorial Dashboard Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur px-4 sm:px-6 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20 shrink-0">
            <FaNewspaper className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight uppercase">Crypto Daily Intelligence Wire</h1>
            <p className="text-sm text-slate-400 font-normal mt-1 leading-relaxed">Verified Ecosystem Reports, Institutional Capital Trends, and On-Chain Analysis</p>
          </div>
        </div>

        <div className="w-full md:w-auto flex justify-between md:justify-end gap-6 items-center border-t border-slate-800/60 md:border-0 pt-3 md:pt-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold tracking-wider uppercase">
              <span>ACTIVE DATA PIPELINES</span>
              <button onClick={() => setHideStats(!hideStats)} className="text-slate-400 hover:text-slate-200 focus:outline-none">
                {hideStats ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xl font-bold text-white font-mono mt-0.5 tracking-tight">
              {hideStats ? '********' : '2,840'} <span className="text-xs text-slate-500 font-normal">NODES</span>
            </p>
          </div>
          <div className="border-l border-slate-800/80 pl-6">
            <span className="text-xs text-slate-400 font-semibold block tracking-wider uppercase">INDEXED ARTICLES (24H)</span>
            <p className="text-xl font-bold text-rose-400 font-mono mt-0.5 tracking-tight">
              {hideStats ? '********' : systemAlertCount} ARCHIVES
            </p>
          </div>
        </div>
      </header>

      {/* Main Functional Layout Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 max-w-[1650px] mx-auto">
        
        {/* Left Interactive Sidebar: Topic Navigator Hub */}
        <div className="lg:col-span-3 flex flex-col gap-5">
          
          {/* Live System Search Terminal Control */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5">
            <label className="text-xs font-bold text-slate-200 uppercase tracking-wider block mb-2">
              Search Live Database Network
            </label>
            <div className="relative bg-slate-950 border border-slate-800 focus-within:border-slate-600 rounded-lg p-3 flex items-center transition-all">
              <FaSearch className="text-slate-400 w-4 h-4 ml-1 mr-3 shrink-0" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search coins, policies, M&A..."
                className="bg-transparent text-slate-100 text-sm font-medium focus:outline-none w-full placeholder-slate-700"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-slate-400 hover:text-slate-200 ml-1.5 focus:outline-none"
                >
                  <FaTimes className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Topic Categories Selection Matrix */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="border-b border-slate-800 bg-slate-900/80 px-4 py-3.5 flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
              <MdOutlineMenuBook className="w-4 h-4 text-rose-400" />
              <span>Ecosystem Topic Hubs</span>
            </div>
            <div className="p-2 flex flex-col gap-1">
              {Object.keys(KNOWLEDGE_HUBS).map((key) => {
                const hub = KNOWLEDGE_HUBS[key];
                const isSelected = selectedHubKey === key;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedHubKey(key)}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm font-semibold transition-all flex items-center justify-between border ${
                      isSelected 
                        ? 'bg-slate-800 text-white border-slate-700 shadow-sm' 
                        : 'bg-transparent text-slate-400 hover:text-slate-100 border-transparent hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full ${hub.iconColor || 'bg-slate-400'} bg-current shrink-0`}></span>
                      <span className="truncate tracking-tight">{hub.name}</span>
                    </div>
                    <span className="font-mono text-xs text-slate-400 px-1.5 py-0.5 bg-slate-950/60 rounded border border-slate-800/40">
                      {key}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Notification Registration Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200 uppercase tracking-wider">
              <FaRegBookmark className="text-rose-400" />
              <span>Keyword Stream Interceptor</span>
            </div>
            
            <p className="text-xs text-slate-400 font-normal leading-relaxed">
              Register targeted textual values below. Our live extraction pipeline will flag matching assets.
            </p>

            {txNotification && (
              <div className={`p-3 rounded-lg text-xs font-medium border leading-relaxed flex gap-2 ${
                txNotification.status === 'success' ? 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300' : 'bg-rose-950/40 border-rose-800/40 text-rose-300'
              }`}>
                <span className="leading-relaxed">{txNotification.message}</span>
              </div>
            )}

            <form onSubmit={trackingFormik.handleSubmit} className="flex flex-col gap-2.5">
              <input 
                type="text"
                name="keywordInput"
                placeholder="e.g., Fed Reserve, SEC, ETF"
                value={trackingFormik.values.keywordInput}
                onChange={trackingFormik.handleChange}
                onBlur={trackingFormik.handleBlur}
                className={`w-full bg-slate-950 border p-3 rounded-lg text-sm text-slate-200 focus:outline-none placeholder-slate-800 transition-colors ${
                  trackingFormik.touched.keywordInput && trackingFormik.errors.keywordInput ? 'border-rose-500' : 'border-slate-800 focus:border-slate-600'
                }`}
              />
              {trackingFormik.touched.keywordInput && trackingFormik.errors.keywordInput && (
                <p className="text-rose-500 text-[11px] font-semibold px-1">{trackingFormik.errors.keywordInput}</p>
              )}
              <button 
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 px-3 rounded-lg text-xs uppercase tracking-wider transition-all"
              >
                Hook Tracking Query
              </button>
            </form>
          </div>

        </div>

        {/* Center/Right Workspace Layout: Core Structured Digest Stream */}
        <div className="lg:col-span-9 flex flex-col gap-5">
          
          {/* Top Analytical Sentiment Filters Toolbar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              <FiFilter className="text-rose-400 w-3.5 h-3.5" />
              <span>Filter Feed Sentiment:</span>
            </div>
            
            <div className="bg-slate-950 border border-slate-800 p-1 rounded-lg flex w-full sm:w-auto self-stretch sm:self-auto">
              {['All', 'Bullish', 'Bearish'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveSentimentTab(tab)}
                  className={`flex-1 sm:flex-none px-5 py-2 text-xs font-bold rounded-md uppercase tracking-wider transition-colors ${
                    activeSentimentTab === tab 
                      ? 'bg-rose-600 text-white font-bold' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Structured News Loop Interface Block */}
          <div className="flex flex-col gap-5">
            {filteredArticles.length > 0 ? (
              filteredArticles.map((article) => (
                <article 
                  key={article.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 hover:border-slate-600 transition-all flex flex-col gap-3.5 group relative overflow-hidden"
                >
                  {/* Visual Hot Tag Indicator */}
                  {article.isHot && (
                    <div className="absolute top-0 right-0 bg-amber-500/10 border-b border-l border-amber-500/20 text-amber-500 text-[10px] px-3 py-1 rounded-bl font-mono font-bold uppercase tracking-widest flex items-center gap-1">
                      <FaFire className="w-2.5 h-2.5" /> Breaking Alpha
                    </div>
                  )}

                  {/* Metadata Header Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
                    <span className="font-mono text-slate-500 flex items-center gap-1">
                      <FiClock className="w-3.5 h-3.5" /> {article.date}
                    </span>
                    <span className="text-slate-700">•</span>
                    <span className="bg-slate-950 text-rose-400 border border-slate-800 px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold">
                      {article.channel}
                    </span>
                    <span className="text-slate-700">•</span>
                    <span className="text-slate-400 font-semibold font-mono text-[11px]">
                      Source: {article.sourceWeight}
                    </span>
                  </div>

                  {/* Core Content Layer: High Readability Typography Presets */}
                  <div className="min-w-0">
                    <h2 
                      onClick={() => setSelectedArticle(article)}
                      className="text-white text-lg sm:text-xl font-bold tracking-tight leading-snug cursor-pointer hover:text-rose-400 transition-colors inline-block"
                    >
                      {article.title}
                    </h2>
                    {/* READABILITY LEAP: Upgraded to text-slate-100, text-base, and explicit leading-relaxed line height */}
                    <p className="text-slate-100 font-normal text-base leading-relaxed tracking-normal mt-2.5 text-justify">
                      {article.summary}
                    </p>
                  </div>

                  {/* Action Metrics Footer Line */}
                  <div className="border-t border-slate-800 pt-3.5 flex items-center justify-between mt-1 text-xs">
                    <div className="flex items-center gap-4">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider ${
                        article.sentiment === 'Bullish' 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20' 
                          : 'bg-rose-950/40 text-rose-400 border-rose-500/20'
                      }`}>
                        {article.sentiment === 'Bullish' ? <FiTrendingUp className="w-3 h-3" /> : <FiTrendingDown className="w-3 h-3" />}
                        {article.sentiment}
                      </span>
                      <span className="text-slate-400 font-semibold text-xs">
                        Impact: <span className="font-mono font-bold text-slate-100 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">{article.alphaScore}/100</span>
                      </span>
                    </div>

                    <button 
                      onClick={() => setSelectedArticle(article)}
                      className="text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 font-bold group-hover:text-rose-400 focus:outline-none"
                    >
                      Read Full Deep-Dive
                      <FiArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-xl py-16 text-center text-slate-400 text-sm font-normal">
                <FaInfoCircle className="w-5 h-5 mx-auto mb-2 text-slate-600" />
                No daily crypto intelligence segments match the current search filters.
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Expanded Article Deep-Dive Overlay Drawer / Modal System */}
      {selectedArticle && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div 
            className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-xl shadow-2xl flex flex-col overflow-hidden max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="border-b border-slate-800 bg-slate-950/40 px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="bg-slate-900 border border-slate-800 font-mono text-rose-400 text-xs px-2.5 py-0.5 rounded font-bold">
                  {selectedArticle.channel}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">{selectedArticle.date}</span>
              </div>
              <button 
                onClick={() => setSelectedArticle(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors focus:outline-none"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Scrollable Article Body Content */}
            <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-5 select-text">
              <h2 className="text-white text-xl sm:text-2xl font-bold tracking-tight leading-snug">
                {selectedArticle.title}
              </h2>
              
              <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-950/50 p-3 rounded-lg border border-slate-800/60 font-semibold">
                <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${selectedArticle.sentiment === 'Bullish' ? 'bg-emerald-950/40 text-emerald-400' : 'bg-rose-950/40 text-rose-400'}`}>
                  {selectedArticle.sentiment} Signal
                </span>
                <span className="text-slate-700">|</span>
                <span className="text-slate-300">Ecosystem Impact Priority: <strong className="font-mono text-white bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{selectedArticle.alphaScore}/100</strong></span>
                <span className="text-slate-700">|</span>
                <span className="text-slate-300">Class: <strong className="font-mono text-white bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{selectedArticle.sourceWeight}</strong></span>
              </div>

              {/* READABILITY IMPROVEMENT: Increased line-height here to leading-loose for clean structural tracking */}
              <div className="text-slate-100 font-normal text-base sm:text-lg leading-loose tracking-normal flex flex-col gap-5 mt-1">
                <p className="font-bold text-white bg-slate-950/40 p-4 border-l-4 border-rose-500 rounded-r text-justify leading-relaxed text-base">
                  {selectedArticle.summary}
                </p>
                <p className="text-justify whitespace-pre-wrap">
                  {selectedArticle.fullContent}
                </p>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="border-t border-slate-800 bg-slate-950/20 p-4 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedArticle(null)}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs py-2.5 px-5 rounded-lg uppercase tracking-wider transition-all"
              >
                Acknowledge Alert Transmission
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}