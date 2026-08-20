"use client";

import React from "react";

export default function EcosystemArchitecture() {
  const architectureNodes = [
    {
      title: "Core Liquidity Engine",
      description: "High-frequency matching pipeline built on asynchronous event-driven architecture, ensuring sub-10ms trade execution.",
      icon: "⚡",
    },
    {
      title: "Non-Custodial Gateway",
      description: "Secured wallet connection interface that maintains user-sovereign keys via browser-based encrypted storage.",
      icon: "🛡️",
    },
    {
      title: "Distributed Audit Node",
      description: "Real-time state validation protocol that prevents price-gap slippage and ensures data integrity across all asset streams.",
      icon: "🔍",
    },
    {
      title: "Multi-Currency Bridge",
      description: "Unified settlement layer integrating global fiat-to-crypto routing via secure third-party payment infrastructure.",
      icon: "🌐",
    },
  ];

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="max-w-[1440px] mx-auto">
        
        {/* Header Section */}
        <div className="mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Ecosystem <span className="text-[#f0b90b]">Architecture</span>
          </h1>
          <p className="text-[#9096a2] max-w-2xl text-lg">
            A comprehensive overview of the mazChain technical framework, engineered for high-performance decentralized finance and secure user interaction.
          </p>
        </div>

        {/* Architecture Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {architectureNodes.map((node, index) => (
            <div key={index} className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl hover:border-[#474d57] transition-all group">
              <div className="text-3xl mb-4">{node.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{node.title}</h3>
              <p className="text-[#9096a2] leading-relaxed text-sm">
                {node.description}
              </p>
            </div>
          ))}
        </div>

        {/* Technical Specification Panel */}
        <div className="bg-[#161a1e] border border-[#2b3139] rounded-2xl p-8">
          <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider flex items-center">
            <span className="w-2 h-2 rounded-full bg-[#f0b90b] mr-3 animate-pulse" />
            System Integration Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Latency", value: "< 10ms" },
              { label: "Uptime", value: "99.99%" },
              { label: "Auditing", value: "Real-time" },
              { label: "Protocol", value: "Web3/JSON-RPC" },
            ].map((spec, i) => (
              <div key={i} className="border-l border-[#2b3139] pl-4">
                <p className="text-[#474d57] text-xs font-bold uppercase">{spec.label}</p>
                <p className="text-white font-mono font-bold mt-1">{spec.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}