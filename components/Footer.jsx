"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#0b0e11] border-t border-[#2b3139] text-[#9096a2] font-sans pt-16 pb-8 relative overflow-hidden">
      
      {/* Background Image Container */}
      <div className="absolute inset-0 z-0 flex items-center justify-center opacity-10 pointer-events-none">
        <div className="relative w-full h-100 max-w-[600px] max-h-[600px]">
          <Image 
            src="/mazchain.png" 
            alt="Background" 
            fill 
            className="object-contain"
            priority
          />
        </div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 -mt-10 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* BRAND COLUMN */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            {/* <span className="text-xl font-extrabold tracking-tight text-white">
              maz<span className="text-[#f0b90b]">Chain</span>
            </span>
            <span className="text-[10px] font-mono bg-[#161a1e] text-[#0ecb81] border border-[#2b3139] px-1.5 py-0.5 rounded">
              v2.4
            </span> */}
            <div className="relative w-30 h-40">
              <Image 
                src="/mazchain.png" 
                alt="Mazchain Logo" 
                fill 
                className="object-contain"
              />
            </div>  
          </div>
          <p className="text-xs leading-relaxed max-w-xs">
            Next-generation decentralized liquidity infrastructure. Connect non-custodial wallets and deposit seamlessly via global institutional channels.
          </p>
          <div className="flex items-center space-x-3 text-sm font-mono text-[#474d57]">
            <span className="w-2 h-2 rounded-full bg-[#0ecb81]" />
            <span>The Future Runs On Chains</span>
          </div>
        </div>

        {/* ABOUT US MENU */}
        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-wider font-bold text-white">About Us</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link href="/ecosystem" className="hover:text-[#f0b90b] transition duration-150 block">
                Ecosystem Architecture
              </Link>
            </li>
            <li>
              <Link href="/careers" className="hover:text-[#f0b90b] transition duration-150 block">
                News & Research
              </Link>
            </li>
            <li>
              <Link href="/liquidity" className="hover:text-[#f0b90b] transition duration-150 block">
                Proof of Reserves
              </Link>
            </li>
          </ul>
        </div>

        {/* LEGAL & PRIVACY MENU */}
        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-wider font-bold text-white">Privacy & Legal</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <Link href="/privacy" className="hover:text-[#f0b90b] transition duration-150 block">
                Privacy Policy Statement
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-[#f0b90b] transition duration-150 block">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        {/* CONTACT US MENU */}
        <div className="space-y-4">
          <h4 className="text-xs uppercase tracking-wider font-bold text-white">Contact & Support</h4>
          <ul className="space-y-2.5 text-xs">
            <li>
              <a href="mailto:support@mazchain.com" className="hover:text-[#f0b90b] transition duration-150 block font-mono">
                support@mazchain.com
              </a>
            </li>
            <li>
              <a 
                href="https://wa.me/2349053020238?text=Hello%20there!%20I%20have%20an%20enquiry" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-[#0ecb81] text-[#f0b90b] transition duration-150 flex items-center space-x-1 font-mono"
              >
                <span>WhatsApp Support</span>
              </a>
            </li>
            <li>
              <Link href="/tickets" className="hover:text-[#f0b90b] transition duration-150 block">
                Submit Support Ticket
              </Link>
            </li>
            <li>
              <Link href="/developer" className="hover:text-[#f0b90b] transition duration-150 block font-mono">
                Developer API Docs
              </Link>
            </li>
          </ul>
        </div>

      </div>

      {/* LOWER BOTTOM DISCLAIMER & COPYRIGHT */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-[#2b3139]/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
        <p className="text-[#474d57] max-w-xl text-center sm:text-left leading-normal">
          Disclaimer: Digital asset prices are highly volatile. Perform thorough independent research before committing collateral. MazChain does not store user private keys on centralized ledgers.
        </p>
        <p className="font-mono text-[#474d57] shrink-0">
          © {currentYear} mazChain Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
}