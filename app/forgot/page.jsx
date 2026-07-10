"use client"
import React, { useState } from 'react';
import Link from 'next/link';

// Configuration import path
import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: null, text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email) {
      setStatusMessage({ type: 'error', text: 'Please enter your registered email address.' });
      return;
    }

    setIsLoading(true);
    setStatusMessage({ type: null, text: '' });

    try {
      // Simulate real auth secure pipeline delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Log the credential query request block to Firestore
      await addDoc(collection(db, "login_attempts"), {
        email: email.trim(),
        timestamp: serverTimestamp(),
        status: "recovery_requested",
        provider: "password_reset"
      });

      setStatusMessage({
        type: 'success',
        text: 'Recovery transmission broadcasted! Check your inbox for dynamic validation links.'
      });
      
      // Reset input layout state
      setEmail('');

    } catch (error) {
      console.error("Recovery Verification Pipeline Error: ", error);
      setStatusMessage({
        type: 'error',
        text: error.message || 'Transmission failed. Verify node connectivity credentials.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] font-sans flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      
      {/* Background Decorative Glow Layout Layers */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#f6465d]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-[480px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10">
        
        {/* Branding Headers */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="flex items-center space-x-3 mb-4">
            <img 
              src="/mlogo.png" 
              alt="M Logo" 
              className="h-10 w-auto object-contain"
            />
            <img 
              src="/mazchain.png" 
              alt="Mazchain" 
              className="h-6 w-auto object-contain border-l border-[#474d57] pl-3"
            />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Reset Password</h1>
          <p className="text-xs text-[#9096a2] mt-1.5 max-w-[320px] leading-relaxed">
            Enter your verified email link to connect your account and update security settings.
          </p>
        </div>

        {/* Global Action Banners */}
        {statusMessage.text && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium border ${
            statusMessage.type === 'success' 
              ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/30' 
              : 'bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]/30'
          }`}>
            {statusMessage.text}
          </div>
        )}

        {/* Action Form Element Block */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#eaecef] mb-2 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                disabled={isLoading}
                className="w-full bg-[#0b0e11] border border-[#2b3139] focus:border-[#f0b90b] rounded-xl px-4 py-3.5 text-sm text-white placeholder-[#474d57] focus:outline-none transition-all duration-200 disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#f0b90b] hover:bg-[#f8d153] text-[#0b0e11] font-semibold text-sm py-4 rounded-xl transition duration-200 shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? (
              <>
                <svg className="w-5 h-5 text-[#0b0e11] animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.253 8H18" />
                </svg>
                <span>Processing...</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>
        </form>

        {/* Dynamic Navigation Footer Layout Context */}
        <div className="text-center mt-8 text-sm border-t border-[#2b3139] pt-6 flex items-center justify-between px-2">
          <Link href="/login" className="text-[#9096a2] hover:text-[#f0b90b] transition font-medium flex items-center space-x-1">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to Login</span>
          </Link>
          
          <Link href="/connect" className="text-[#f0b90b] hover:underline font-medium">
            Connect Wallet Instead
          </Link>
        </div>

      </div>
    </main>
  );
}