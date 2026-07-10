"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Configuration import path
import { db } from '@/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function ConnectWalletPage() {
  const router = useRouter();
  const [connectingProvider, setConnectingProvider] = useState(null);
  const [statusMessage, setStatusMessage] = useState({ type: null, text: '' });

  const walletProviders = [
    {
      id: 'metamask',
      name: 'MetaMask',
      description: 'Connect using your MetaMask browser extension or mobile secure vault.',
      icon: (
        <svg className="w-8 h-8 text-[#E17E26]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22 11.625l-2.125-7.125-5.25 3.625M2 11.625L4.125 4.5l5.25 3.625M12 17.25l-4.25-2.5 1-4.25M12 17.25l4.25-2.5-1-4.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M12 2v6.125L7.25 5.5zM12 2v6.125l4.75-2.625zM12 22l-6.25-5.25 2-1.25zm0 0l6.25-5.25-2-1.25z"/>
        </svg>
      )
    },
    {
      id: 'coinbase',
      name: 'Coinbase Wallet',
      description: 'Access decentralized markets using the Coinbase Wallet browser extension.',
      icon: (
        <svg className="w-8 h-8 text-[#0052FF]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12c0 6.627-5.373 12-12 12S0 18.627 0 12 5.373 0 12 0s12 5.373 12 12zm-6 0a6 6 0 10-12 0 6 6 0 0012 0z"/>
        </svg>
      )
    },
    {
      id: 'phantom',
      name: 'Phantom',
      description: 'Connect securely using the Phantom Solana & EVM browser extension.',
      icon: (
        <svg className="w-8 h-8 text-[#AB9FF2]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 12 10 10-4.48 10-12S17.52 2 12 2zm1 13h-2v-2h2v2zm0-4h-2V7h2v4z"/>
        </svg>
      )
    },
    {
      id: 'walletconnect',
      name: 'WalletConnect',
      description: 'Open a universal gateway to connect over 100+ mobile crypto wallets.',
      icon: (
        <svg className="w-8 h-8 text-[#3B99FC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 16.5c2.5-2.5 6-4 7.5-4s5 1.5 7.5 4" />
          <path d="M2 12.5c4-4 9.5-6.5 10-6.5s6 2.5 10 6.5" />
          <path d="M10 19.5l-2-2-2 2M14 19.5l2-2 2 2" />
        </svg>
      )
    }
  ];

  const handleConnect = async (provider) => {
    setConnectingProvider(provider.id);
    setStatusMessage({ type: null, text: '' });

    try {
      let walletAddress = '';

      if (typeof window === 'undefined') return;

      if (provider.id === 'metamask') {
        if (!window.ethereum || !window.ethereum.isMetaMask) {
          throw new Error('MetaMask extension not found. Please install it or use a compatible mobile browser.');
        }
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        walletAddress = accounts[0];
      } 
      else if (provider.id === 'coinbase') {
        const ethereumProvider = window.coinbaseWalletExtension || window.ethereum;
        if (!ethereumProvider) {
          throw new Error('Coinbase Wallet extension not found. Please download the browser extension.');
        }
        const accounts = await ethereumProvider.request({ method: 'eth_requestAccounts' });
        walletAddress = accounts[0];
      } 
      else if (provider.id === 'phantom') {
        const isPhantomInstalled = window.solana?.isPhantom || window.phantom?.ethereum;
        if (!isPhantomInstalled) {
          throw new Error('Phantom extension not found. Please install the Phantom wallet extension.');
        }
        if (window.phantom?.ethereum) {
          const accounts = await window.phantom.ethereum.request({ method: 'eth_requestAccounts' });
          walletAddress = accounts[0];
        } else {
          const resp = await window.solana.connect();
          walletAddress = resp.publicKey.toString();
        }
      } 
      else if (provider.id === 'walletconnect') {
        window.open('https://walletconnect.com/', '_blank');
        setStatusMessage({
          type: 'success',
          text: 'Universal dynamic gateway launched in a separate window tab.'
        });
        setConnectingProvider(null);
        return;
      }

      if (!walletAddress) {
        throw new Error('No cryptographic identity accounts authorized by the provider client extension.');
      }

      await addDoc(collection(db, "login_attempts"), {
        email: `${provider.id}_${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`,
        timestamp: serverTimestamp(),
        status: "success",
        provider: `web3_${provider.id}`
      });

      setStatusMessage({
        type: 'success',
        text: `Handshake authorized! Verified Node: ${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`
      });

      setTimeout(() => {
        router.push('/');
      }, 2000);

    } catch (error) {
      console.error("Web3 Provider Connection Handshake Exception Error: ", error);
      setStatusMessage({
        type: 'error',
        text: error.message || 'Connection handshake rejected. Please open your extension window to authorize.'
      });
    } finally {
      setConnectingProvider(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] font-sans flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#0ecb81]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[540px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10">
        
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
          <h1 className="text-2xl font-bold text-white tracking-tight">Connect Web3 Wallet</h1>
          <p className="text-xs text-[#9096a2] mt-1.5 max-w-[360px]">
            Choose an available provider node to sign decentralized secure handshake credentials via browser extension interface.
          </p>
        </div>

        {statusMessage.text && (
          <div className={`mb-6 p-4 rounded-lg text-sm font-medium border ${
            statusMessage.type === 'success' 
              ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/30' 
              : 'bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]/30'
          }`}>
            {statusMessage.text}
          </div>
        )}

        <div className="space-y-3">
          {walletProviders.map((provider) => {
            const isConnecting = connectingProvider === provider.id;
            return (
              <button
                key={provider.id}
                type="button"
                disabled={connectingProvider !== null}
                onClick={() => handleConnect(provider)}
                className="w-full text-left bg-[#0b0e11] hover:bg-[#2b3139]/40 border border-[#2b3139] hover:border-[#f0b90b] rounded-xl p-4 flex items-center justify-between transition-all duration-200 group disabled:opacity-50"
              >
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-[#161a1e] rounded-lg border border-[#2b3139] group-hover:border-[#474d57] transition">
                    {provider.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-wide">{provider.name}</h3>
                    <p className="text-xs text-[#9096a2] mt-0.5 max-w-[320px] leading-relaxed">
                      {provider.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-center pl-2">
                  {isConnecting ? (
                    <svg className="w-5 h-5 text-[#f0b90b] animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.253 8H18" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-[#474d57] group-hover:text-[#f0b90b] transition-transform duration-200 transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center mt-8 text-sm border-t border-[#2b3139] pt-6">
          <span className="text-[#9096a2]">Prefer traditional credential signatures? </span>
          <Link href="/login" className="text-[#f0b90b] hover:underline font-medium">Return to Login</Link>
        </div>

      </div>
    </main>
  );
}