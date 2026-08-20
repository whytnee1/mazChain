"use client";

import React from 'react';

export default function DeveloperDocs() {
  return (
    <div className="min-h-screen bg-[#0b0e11] text-[#9096a2] py-12 px-6" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="max-w-5xl mx-auto">
        
        {/* HEADER */}
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-white mb-4">Developer API Documentation</h1>
          <p className="text-lg">
            Integrate mazChain liquidity infrastructure into your applications using our secure, RESTful API.
          </p>
        </div>

        {/* INTRODUCTION */}
        <section className="mb-16">
          <h2 className="text-xl font-bold text-white mb-4">Getting Started</h2>
          <div className="bg-[#161a1e] p-6 rounded-lg border border-[#2b3139]">
            <p className="mb-4">Base URL: <code className="text-[#f0b90b] bg-black px-2 py-1 rounded">https://api.mazchain.com/v1</code></p>
            <p>All requests require an API key passed in the headers as <code className="text-[#0ecb81]">x-api-key</code>. Keys can be generated from your Profile Dashboard.</p>
          </div>
        </section>

        {/* AUTHENTICATION */}
        <section className="mb-16">
          <h2 className="text-xl font-bold text-white mb-4">Authentication</h2>
          <pre className="bg-black p-4 rounded-lg border border-[#2b3139] text-[#0ecb81] overflow-x-auto font-mono text-sm">
{`curl -X GET https://api.mazchain.com/v1/market/prices \\
  -H "x-api-key: YOUR_API_KEY_HERE"`}
          </pre>
        </section>

        {/* ENDPOINTS */}
        <section className="space-y-12">
          <h2 className="text-xl font-bold text-white mb-6">Available Endpoints</h2>
          
          {/* GET PRICES */}
          <div className="border-l-2 border-[#f0b90b] pl-6">
            <h3 className="text-lg font-bold text-white">GET /market/prices</h3>
            <p className="mt-2 mb-4">Retrieves the latest price data for all supported assets.</p>
            <div className="bg-[#161a1e] p-4 rounded text-sm">
              <p className="text-[#f0b90b] font-mono italic">Response Example:</p>
              <pre className="text-white mt-2">
{`{
  "BTC": 98450.20,
  "ETH": 3450.15,
  "status": "success"
}`}
              </pre>
            </div>
          </div>

          {/* POST DEPOSIT */}
          <div className="border-l-2 border-[#0ecb81] pl-6">
            <h3 className="text-lg font-bold text-white">POST /wallet/deposit</h3>
            <p className="mt-2 mb-4">Initiate a cross-chain liquidity transfer to your vault.</p>
            <div className="bg-[#161a1e] p-4 rounded text-sm">
              <p className="text-[#f0b90b] font-mono italic">Payload Schema:</p>
              <pre className="text-white mt-2">
{`{
  "asset": "USDT",
  "amount": 1000.00,
  "network": "TRON"
}`}
              </pre>
            </div>
          </div>
        </section>

        {/* SUPPORT */}
        <section className="mt-20 pt-10 border-t border-[#2b3139]">
          <h2 className="text-lg font-bold text-white mb-2">Need Help?</h2>
          <p>
            Join our developer channel or email support at{' '}
            <a href="mailto:support@mazchain.com" className="text-[#f0b90b] hover:underline">
              support@mazchain.com
            </a>
          </p>
        </section>

      </div>
    </div>
  );
}