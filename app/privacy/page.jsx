"use client"
import React from 'react';
import Link from 'next/link';
import { IoArrowBackSharp } from "react-icons/io5";

export default function PrivacyPolicyPage() {
  const currentYear = new Date().getFullYear();

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden" style={{ fontFamily: 'Arial, sans-serif' }}>
      
      {/* Background Decorative Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#0ecb81]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-[800px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10">
        
        {/* Header */}
        <div className="border-b border-[#2b3139] pb-6 mb-6">
          <h1 className="text-3xl font-bold text-[#f0b90b] tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-[#9096a2] mt-2">
            Last Updated: June 20, 2026
          </p>
        </div>

        {/* Scrollable Policy Content */}
        <div className="space-y-6 text-sm max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          
          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">1. Information We Collect</h2>
            <p className="text-[#d4af37] opacity-90 leading-relaxed mb-2">
              We collect information necessary to provide next-gen cryptographic services and secure user accounts. This includes:
            </p>
            <ul className="list-disc list-inside opacity-90 space-y-1.5 pl-2">
              <li><strong>Account Identifiers:</strong> Email address, password data, and optional Referral IDs provided at registration.</li>
              <li><strong>Blockchain & Transaction Data:</strong> Public wallet addresses, smart contract interactions, and transactional histories execution log values.</li>
              <li><strong>Technical Metadata:</strong> IP addresses, browser types, device fingerprints, and access timestamps to defend against unauthorized attempts.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">2. How We Use Information</h2>
            <p className="text-[#d4af37] opacity-90 leading-relaxed mb-2">
              Your collected telemetry data ensures a secure and optimized ecosystem. We process operations to:
            </p>
            <ul className="list-disc list-inside opacity-90 space-y-1.5 pl-2">
              <li>Maintain baseline account registration, dynamic validation state rendering, and portal authentication protocols.</li>
              <li>Audit transactions for safety profiles, risk screening metrics, and preventing system-level exploits.</li>
              <li>Deliver targeted technical diagnostic notices, core framework structural updates, and product security patches.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">3. Data Retention & Public Ledger Attributes</h2>
            <p className="opacity-90 leading-relaxed">
              Please note that by design, transactions executed via our platform rely on decentralized blockchain mainnets. Immutable ledger records containing public keys and balance dynamics are permanent, public by nature, and beyond the modification or removal scope of mazChain core services. Internal account information is retained only as long as necessary to fulfill legal obligations.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">4. Information Sharing & Third-Party Integrations</h2>
            <p className="opacity-90 leading-relaxed">
              We do not sell or lease user telemetry to malicious advertising networks. Data may be shared strictly with trusted infrastructure dependencies (such as managed Firebase databases, security networks, and encryption gateways) essential to powering runtime system logic.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">5. Security Standards</h2>
            <p className="opacity-90 leading-relaxed">
              We enforce strict administrative and technical configurations to guard platform databases. All incoming client connections are strictly encrypted under safe TLS layers, passwords utilize advanced hashing pipelines, and infrastructure layers require tiered multi-factor authentication clearances.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">6. Your Rights & Options</h2>
            <p className="opacity-90 leading-relaxed">
              Depending on regional framework locations, you may maintain legal access rights to modify, freeze, or request deletion boundaries of specific database assets assigned to your account identifier. Reach out directly through official platform channels to initialize internal administrative cleanup tasks.
            </p>
          </section>

        </div>

        {/* Footer Navigation Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-[#2b3139] space-y-4 sm:space-y-0">
          <span className="text-xs text-[#9096a2]">
            © {currentYear} mazChain. All rights reserved.
          </span>

          <div className="flex space-x-4">
            <Link 
              href="/create" 
              className="bg-[#f0b90b] hover:bg-[#f8d153] text-[#0b0e11] font-semibold text-sm px-6 py-2.5 rounded-lg transition shadow-md duration-200 flex items-center gap-2"
            >
             <IoArrowBackSharp /> Back
            </Link>
          </div>
        </div>

      </div>

      {/* Embedded Global CSS Style Overrides for Dark Scrollbars */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0b0e11;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #2b3139;
          border-radius: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #474d57;
        }
      `}</style>
    </main>
  );
}