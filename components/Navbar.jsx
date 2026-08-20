"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

// Icons
import { LuUserRound } from "react-icons/lu";
import { RiMenu3Fill } from "react-icons/ri";
import { IoMdClose } from "react-icons/io";

// Material-UI Profile Components
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Avatar from '@mui/material/Avatar';

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [cryptoData, setCryptoData] = useState([]);
  const [avatarError, setAvatarError] = useState(false);

  const inactivityTimer = useRef(null);
  const open = Boolean(anchorEl);

  // --- Unified Logout Logic ---
  const handleLogout = useCallback(async () => {
    setAnchorEl(null);
    await signOut({ callbackUrl: "/" });
  }, []);

  // --- Inactivity Timer Logic ---
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    // 3,600,000 ms = 1 hour
    inactivityTimer.current = setTimeout(handleLogout, 3600000);
  }, [handleLogout]);

  useEffect(() => {
    if (status === "authenticated") {
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => window.addEventListener(event, resetInactivityTimer));
      resetInactivityTimer();
      
      return () => {
        events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
        if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      };
    }
  }, [status, resetInactivityTimer]);

  // Mazchain Crypto Specific Links
  const navLinks = [
    { label: "Markets", url: "/markets" },
    { label: "Futures", url: "/futures" },
    { label: "Wallet", url: "/wallet" },
    { label: "Portfolio", url: "/portfolio" }, 
    { label: "Derivatives", url: "/derivatives" },
    { label: "Crypto News", url: "/cryptonews" }
  ];

  const coinIds = "bitcoin,dogecoin,tron,ripple,solana,ethereum,usd-coin,tether,pi-network";

  useEffect(() => {
    const fetchCryptoPrices = async () => {
      try {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd&include_24hr_change=true`
        );
        const data = await response.json();
        
        const coinMapping = [
          { id: "bitcoin", name: "BTC" },
          { id: "ethereum", name: "ETH" },
          { id: "dogecoin", name: "DOGE" },
          { id: "tron", name: "TRX" },
          { id: "ripple", name: "XRP" },
          { id: "solana", name: "SOL" },
          { id: "usd-coin", name: "USDC" },
          { id: "tether", name: "USDT" },
          { id: "pi-network", name: "PI" },
        ];

        const formattedData = coinMapping
          .map((coin) => {
            if (data[coin.id]) {
              return {
                name: coin.name,
                price: data[coin.id].usd,
                change: data[coin.id].usd_24h_change || 0,
              };
            }
            return null;
          })
          .filter(Boolean);

        setCryptoData(formattedData);
      } catch (error) {
        console.error("Error pulling live market updates:", error);
      }
    };

    fetchCryptoPrices();
    const interval = setInterval(fetchCryptoPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <header className="w-full bg-slate-900 text-white shadow-md border-b border-slate-800 sticky top-0 z-50 font-sans" style={{ fontFamily: 'Arial, sans-serif' }}>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes customMarquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .animate-marquee-active {
          animation: customMarquee 35s linear infinite;
        }
      `}} />

      <div className="w-full bg-slate-950 text-xs py-2 overflow-hidden relative border-b border-slate-800 flex items-center font-sans">
        <div className="whitespace-nowrap flex gap-8 animate-marquee-active hover:[animation-play-state:paused]">
          {[...cryptoData, ...cryptoData].map((coin, index) => (
            <div key={index} className="flex items-center gap-2 inline-flex mx-4">
              <span className="font-bold text-slate-300">{coin.name}</span>
              <span className="text-emerald-400">${coin.price.toLocaleString()}</span>
              <span className={`text-[10px] ${coin.change >= 0 ? "text-green-400" : "text-red-400"}`}>
                {coin.change >= 0 ? "+" : ""}{coin.change.toFixed(2)}%
              </span>
            </div>
          ))}
          {cryptoData.length === 0 && (
            <span className="text-slate-400 px-4">Loading real live prices from CoinGecko...</span>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between relative">
        <div className="flex items-center z-50">
          <Link href="/" className="flex items-center gap-2">
            <div className="relative flex items-center justify-center">
              <Image src="/Mlogo.png" alt="M Logo" width={500} height={500} className="object-contain h-50 w-70 -ml-30" />
            </div>
            <span className="text-3xl text-slate-600 font-light select-none -ml-20">|</span>
            <div className="relative h-8 w-28 flex items-center justify-center">
              <Image src="/mazchain.png" alt="Mazchain Logo" width={500} height={500} className="object-contain h-40 w-auto" priority />
            </div>
          </Link>
        </div>

        <nav className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 items-center gap-6 text-sm font-medium text-slate-300">
          {navLinks.map((item, i) => {
            const isActive = pathname === item.url;
            return (
              <Link key={i} href={item.url} className={`transition-colors ${isActive ? "text-amber-400 font-bold" : "hover:text-amber-400"}`}>
                {item.label}
              </Link>
            );
          })}
          {status === "authenticated" && session?.user && (
            <Link href="/profile" className={`font-semibold transition-all ${pathname === '/profile' ? "text-amber-400" : "text-amber-400/80 hover:text-amber-400 hover:underline"}`}>
              My Profile
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-4 z-50">
          {status === "loading" ? (
            <div className="h-8 w-8 bg-slate-800 animate-pulse rounded-full max-md:hidden" />
          ) : session ? (
            <div className="max-md:hidden flex items-center gap-3">
              <span className="text-xs font-mono text-amber-300 max-w-[100px] truncate">
                ID: {session.user.id || session.user.email}
              </span>
              <button onClick={handleClick} className="focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-full">
                <Avatar alt={session?.user?.name || "User"} src={avatarError ? undefined : session?.user?.image} sx={{ width: 32, height: 32, border: '1px solid #475569' }} />
              </button>
            </div>
          ) : (
            <Link href="/signin" className={`max-md:hidden flex items-center gap-2 font-bold px-4 py-2 rounded-lg text-sm transition-all shadow-md select-none ${pathname === '/signin' ? 'bg-amber-600 text-slate-950' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}>
              Log In
            </Link>
          )}
          <button onClick={() => setNavOpen(!navOpen)} className="md:hidden text-2xl text-slate-300 hover:text-white transition-colors focus:outline-none">
            {navOpen ? <IoMdClose /> : <RiMenu3Fill />}
          </button>
        </div>
      </div>

      <div className={`md:hidden bg-slate-900 border-t border-slate-800 h-screen w-full absolute top-16 left-0 ${navOpen ? "flex" : "hidden"} flex-col items-center gap-8 pt-12 transition-all`}>
        {navLinks.map((item, i) => {
          const isActive = pathname === item.url;
          return (
            <Link key={i} href={item.url} onClick={() => setNavOpen(false)} className={`text-lg font-medium tracking-wide transition-all ${isActive ? "text-amber-400 font-bold border-b-2 border-amber-400 pb-1" : "text-slate-300 hover:text-amber-400"}`}>
              {item.label}
            </Link>
          );
        })}
        {session ? (
          <div className="flex flex-col items-center gap-4 mt-4 border-t border-slate-800 pt-6 w-4/5">
            <span className="text-xs font-mono text-amber-300">ID: {session.user.id || session.user.email}</span>
            <button onClick={handleClick} className="focus:outline-none">
              <Avatar alt={session?.user?.name} src={avatarError ? undefined : session?.user?.image} sx={{ width: 48, height: 48, border: '2px solid #f59e0b' }} />
            </button>
          </div>
        ) : (
          <Link href="/signin" onClick={() => setNavOpen(false)} className={`mt-4 flex items-center gap-2 font-bold px-6 py-2.5 rounded-lg text-md transition-all shadow-md w-4/5 justify-center ${pathname === '/signin' ? 'bg-amber-600 text-slate-950' : 'bg-amber-500 hover:bg-amber-600 text-slate-950'}`}>
            <LuUserRound className="text-xl" />
            <span>Log In</span>
          </Link>
        )}
      </div>

      <Menu id="basic-menu" anchorEl={anchorEl} open={open} onClose={handleClose} sx={{ '& .MuiPaper-root': { backgroundColor: '#0f172a', color: '#e2e8f0', border: '1px solid #334155', fontFamily: 'Arial, sans-serif' } }}>
        <MenuItem onClick={handleClose}><Link href="/profile" className="font-semibold text-sm hover:text-amber-400 w-full">Profile Dashboard</Link></MenuItem>
        <MenuItem onClick={handleClose}><Link href="/wallet" className="font-semibold text-sm hover:text-amber-400 w-full">My Wallet</Link></MenuItem>
        <MenuItem onClick={handleLogout}><span className="w-full text-red-400 font-bold text-sm cursor-pointer">Logout</span></MenuItem>
      </Menu>
    </header>
  );
}