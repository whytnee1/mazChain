"use client"
import React from 'react';
import Link from 'next/link';
import { IoArrowBackSharp } from "react-icons/io5";

export default function TermsOfServicePage() {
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
          <h1 className="text-3xl font-bold text-[#f0b90b] tracking-tight">Terms of Service</h1>
          <p className="text-xs text-[#9096a2] mt-2">
            Last Updated: June 20, 2026
          </p>
        </div>

        {/* Scrollable Terms Content */}
        <div className="space-y-6 text-sm max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          
          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">1. Agreement to Terms</h2>
            <p className="opacity-90 leading-relaxed">
              By accessing or using the mazChain platform, services, or applications (collectively, the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not access or use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">2. Eligibility & Account Security</h2>
            <p className="opacity-90 leading-relaxed mb-2">
              To register an account, you must be at least 18 years old or the age of majority in your jurisdiction. You are responsible for maintaining the confidentiality of your account credentials, including your password, API keys, and private keys.
            </p>
            <p className="opacity-90 leading-relaxed">
              All activities under your account are your sole responsibility. mazChain will not be liable for any losses caused by unauthorized access to your account.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">3. Risk Disclosure</h2>
            <p className="opacity-90 leading-relaxed">
              Cryptographic and digital asset trading carries a high level of risk and may not be suitable for all investors. Asset prices are highly volatile. By using our cryptographic products, you acknowledge that you are fully aware of the risks involved and that mazChain is not liable for any financial losses incurred.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">4. Prohibited Activities</h2>
            <p className="opacity-90 leading-relaxed mb-2">
              You agree not to use the Service for any unlawful activities, including but not limited to:
            </p>
            <ul className="list-disc list-inside opacity-90 space-y-1.5 pl-2">
              <li>Money laundering, terrorist financing, or proliferation of weapons of mass destruction.</li>
              <li>Market manipulation, wash trading, or front-running activities.</li>
              <li>Deploying malicious software, viruses, or exploiting systemic platform vulnerabilities.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">5. Service Availability & Limitation of Liability</h2>
            <p className="opacity-90 leading-relaxed">
              The Service is provided on an "as is" and "as available" basis without warranties of any kind. mazChain does not guarantee that the platform will be uninterrupted or error-free. In no event shall mazChain be liable for any indirect, incidental, or consequential damages resulting from your use of the platform.
            </p>
          </section>

          <section>
            <h2 className="text-base font-semibold text-[#f0b90b] mb-2">6. Modifications to Terms</h2>
            <p className="opacity-90 leading-relaxed">
              We reserve the right to modify or replace these Terms at any time. We will notify users of any material updates by revising the date at the top of this page. Your continued use of the platform after changes are posted constitutes acceptance of the new Terms.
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