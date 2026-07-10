"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [avatarError, setAvatarError] = useState(false);
  
  // Simulated State to represent user verification records from your database
  const [kycVerified, setKycVerified] = useState(false);
  const [isSimulatingKyc, setIsSimulatingKyc] = useState(false);

  // Simulated handler to toggle verification status instantly
  const handleSimulateKycRegistration = () => {
    setIsSimulatingKyc(true);
    setTimeout(() => {
      setKycVerified((prev) => !prev);
      setIsSimulatingKyc(false);
    }, 800);
  };

  // Loading Skeleton Screen
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 antialiased">
        <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl animate-pulse">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-24 h-24 bg-slate-800 rounded-full" />
            <div className="h-6 bg-slate-800 rounded w-1/3" />
            <div className="h-4 bg-slate-800 rounded w-1/2" />
          </div>
          <div className="mt-8 space-y-4">
            <div className="h-12 bg-slate-800 rounded-xl" />
            <div className="h-12 bg-slate-800 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated Protected Route View
  if (!session || !session.user) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 antialiased">
        <div className="text-center space-y-6 max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl">
          <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-full flex items-center justify-center mx-auto text-3xl font-light">
            !
          </div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-wide">Access Denied</h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            You must be logged into Mazchain to view secure profile verification configurations.
          </p>
          <Link
            href="/signin"
            className="block w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3 rounded-xl text-center transition-all shadow-lg select-none"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-12 flex items-center justify-center antialiased">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative">
        
        {/* Decorative Neon Top Border Layout Banner */}
        <div className="h-2 w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
        
        <div className="p-6 md:p-10 flex flex-col items-center text-center">
          
          {/* Main User Avatar Frame Layout Container */}
          <div className={`relative w-28 h-28 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center border-2 shadow-xl mb-6 transition-colors duration-300 ${kycVerified ? "border-emerald-500 shadow-emerald-500/10" : "border-amber-500 shadow-amber-500/10"}`}>
            {!avatarError && session.user.image ? (
              <Image
                src={session.user.image}
                alt="Profile Image Container"
                fill
                sizes="112px"
                className="object-cover"
                onError={() => setAvatarError(true)}
                priority
              />
            ) : (
              <svg className="w-16 h-16 text-slate-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5-4-8-4z" />
              </svg>
            )}
          </div>

          {/* User Display Identity Name Metadata with Verified Status Badge */}
          <div className="flex items-center justify-center space-x-2">
            <h1 className="text-2xl font-bold text-slate-100 tracking-wide">
              {session.user.name || "Mazchain Trader"}
            </h1>
            {kycVerified && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold shadow-sm shadow-emerald-500/40" title="KYC Identity Verified">
                ✓
              </span>
            )}
          </div>

          <p className={`text-sm font-medium mt-1 transition-colors duration-300 ${kycVerified ? "text-emerald-400" : "text-amber-400"}`}>
            {kycVerified ? "Verified Account Level 2 (Identity Confirmed)" : "Account Level 1 (Unverified)"}
          </p>

          {/* User Information Stack Fields Block */}
          <div className="w-full mt-8 space-y-4 text-left">
            
            {/* Dynamic KYC Link and Verification Tracker Panel */}
            <div className={`border p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${kycVerified ? "bg-emerald-500/5 border-emerald-500/20" : "bg-amber-500/5 border-amber-500/20"}`}>
              <div className="space-y-1">
                <span className="block text-[15px] uppercase tracking-wider text-slate-400 font-bold">
                  Identity Authentication (KYC)
                </span>
                <p className="text-sm text-slate-400 leading-normal">
                  {kycVerified 
                    ? "Your identity document verification process is fully approved."
                    : "Complete verification to unlock higher fiat transaction limits and custom compliance features."}
                </p>
              </div>
              
              <div className="flex sm:self-center self-start items-center space-x-2 shrink-0">
                {kycVerified ? (
                  <div className="flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-400 font-medium px-3 py-1.5 rounded-lg border border-emerald-500/20 text-xs">
                    <span className="text-sm">✓</span>
                    <span>Verified Status</span>
                  </div>
                ) : (
                  <Link
                    href="/kycverification"
                    className="inline-block bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    Verify Identity
                  </Link>
                )}
              </div>
            </div>

            {/* User ID Section Item Row */}
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                  User Identification ID
                </span>
                <span className="text-sm text-slate-200 block mt-1 break-all select-all font-mono">
                  {session.user.id || "N/A"}
                </span>
              </div>
              <span className="text-[10px] bg-slate-800 text-amber-300 px-2 py-1 rounded border border-slate-700 md:self-center self-start font-mono">
                System Key
              </span>
            </div>

            {/* Email Contact Address Row */}
            <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
              <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                Registered Email Address
              </span>
              <span className="text-sm text-slate-300 block mt-1 font-medium">
                {session.user.email || "No email assigned"}
              </span>
            </div>

            {/* Simulated Live Internal Balances */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                  Spot Wallet
                </span>
                <span className="text-lg font-bold text-emerald-400 mt-1 block tracking-tight font-mono">
                  $0.00 <span className="text-xs text-slate-400 font-medium">USD</span>
                </span>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl">
                <span className="block text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                  Margin Tier
                </span>
                <span className="text-lg font-bold text-amber-400 mt-1 block tracking-tight font-mono">
                  1.0x <span className="text-xs text-slate-400 font-medium">Max</span>
                </span>
              </div>
            </div>

          </div>

          {/* Action Configuration Footers Layout Panel */}
          <div className="w-full mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleSimulateKycRegistration}
              disabled={isSimulatingKyc}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold py-3 px-4 rounded-xl text-center text-sm transition-all disabled:opacity-50"
            >
              {isSimulatingKyc ? "Processing State..." : kycVerified ? "Simulate Unverify" : "Simulate KYC Approval"}
            </button>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="flex-1 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 font-semibold py-3 px-4 rounded-xl text-center text-sm transition-all"
            >
              Sign Out Session
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}