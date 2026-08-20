"use client";

import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function PortfolioPage() {
  const [activeTab, setActiveTab] = useState("swap");
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [balances, setBalances] = useState({
    BTC: 0, ETH: 0, PI: 0, SOL: 0, XRP: 0, BNB: 0, USDT: 0,
  });

  const assetList = [
    { name: "Bitcoin", symbol: "BTC" },
    { name: "Ethereum", symbol: "ETH" },
    { name: "PI Network", symbol: "PI" },
    { name: "Solona", symbol: "SOL" },
    { name: "Ripple", symbol: "XRP" },
    { name: "BNB", symbol: "BNB" },
  ];

  const swapForm = useFormik({
    initialValues: { sourceAsset: "", amount: "" },
    validationSchema: Yup.object({
      sourceAsset: Yup.string().required("Please select an asset"),
      amount: Yup.number().positive().required("Amount is required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      const amount = parseFloat(values.amount);
      if (balances[values.sourceAsset] < amount) {
        setErrorMessage("Insufficient balance for this swap.");
        setSuccessMessage("");
        return;
      }
      setErrorMessage("");
      setSuccessMessage("");
      setIsProcessing(true);
      setTimeout(() => {
        setBalances((prev) => ({
          ...prev,
          [values.sourceAsset]: prev[values.sourceAsset] - amount,
          USDT: prev.USDT + amount * 100,
        }));
        setIsProcessing(false);
        resetForm();
      }, 1500);
    },
  });

  const withdrawForm = useFormik({
    initialValues: { usdtAmount: "", bankCode: "", accountNumber: "", currency: "NGN" },
    validationSchema: Yup.object({
      usdtAmount: Yup.number().min(10, "Minimum withdrawal is 10 USDT").required("Required"),
      bankCode: Yup.string().required("Select a bank"),
      accountNumber: Yup.string().required("Account number required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      const amount = parseFloat(values.usdtAmount);
      if (balances.USDT < amount) {
        setErrorMessage("Insufficient USDT balance.");
        setSuccessMessage("");
        return;
      }
      setErrorMessage("");
      setIsProcessing(true);
      
      setTimeout(() => {
        setBalances((prev) => ({ ...prev, USDT: prev.USDT - amount }));
        setIsProcessing(false);
        resetForm();
        setSuccessMessage(`${amount} USDT has been sent to designated bank, wait for bank to initiate payment.`);
      }, 1500);
    },
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-6 md:p-12" style={{ fontFamily: "Arial, sans-serif" }}>
      <div className="max-w-4xl mx-auto">
        {/* Error/Success Notifications */}
        {errorMessage && <div className="mb-4 p-4 bg-red-500/10 border border-red-500 text-red-500 rounded-xl font-bold">{errorMessage}</div>}
        {successMessage && <div className="mb-4 p-4 bg-emerald-500/10 border border-emerald-500 text-emerald-500 rounded-xl font-bold">{successMessage}</div>}

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl mb-8">
          <h2 className="text-amber-500 text-xs uppercase tracking-widest font-bold">USDT Balance</h2>
          <div className="text-3xl font-bold text-white mt-2">{balances.USDT.toLocaleString()} USDT</div>
        </div>

        <div className="flex space-x-4 mb-6">
          <button onClick={() => { setActiveTab("swap"); setSuccessMessage(""); }} className={`px-6 py-2 rounded-lg font-bold text-sm ${activeTab === "swap" ? "bg-amber-500 text-slate-950" : "bg-slate-800"}`}>Asset Swap</button>
          <button onClick={() => { setActiveTab("withdraw"); setSuccessMessage(""); }} className={`px-6 py-2 rounded-lg font-bold text-sm ${activeTab === "withdraw" ? "bg-emerald-500 text-slate-950" : "bg-slate-800"}`}>Withdraw to Fiat</button>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl">
          {activeTab === "swap" ? (
            <form onSubmit={swapForm.handleSubmit} className="space-y-4">
              <select {...swapForm.getFieldProps("sourceAsset")} className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <option value="">Select Asset</option>
                {assetList.map(a => <option key={a.symbol} value={a.symbol}>{a.name} ({balances[a.symbol]})</option>)}
              </select>
              {swapForm.touched.sourceAsset && swapForm.errors.sourceAsset && <p className="text-red-500 text-xs">{swapForm.errors.sourceAsset}</p>}
              <input type="number" {...swapForm.getFieldProps("amount")} placeholder="Amount" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl" />
              {swapForm.touched.amount && swapForm.errors.amount && <p className="text-red-500 text-xs">{swapForm.errors.amount}</p>}
              <button type="submit" className="w-full bg-amber-500 py-4 rounded-xl text-slate-950 font-bold">Confirm Swap</button>
            </form>
          ) : (
            <form onSubmit={withdrawForm.handleSubmit} className="space-y-4">
              <input type="number" {...withdrawForm.getFieldProps("usdtAmount")} placeholder="Amount (Min 10 USDT)" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl" />
              {withdrawForm.touched.usdtAmount && withdrawForm.errors.usdtAmount && <p className="text-red-500 text-xs">{withdrawForm.errors.usdtAmount}</p>}
              
              <select {...withdrawForm.getFieldProps("bankCode")} className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl">
                <option value="">Select Bank</option>
                <option value="044">Access Bank</option>
                <option value="050">Ecobank Nigeria</option>
                <option value="070">Fidelity Bank</option>
                <option value="011">First Bank of Nigeria</option>
                <option value="058">Guaranty Trust Bank (GTB)</option>
                <option value="030">Heritage Bank</option>
                <option value="082">Keystone Bank</option>
                <option value="076">Polaris Bank</option>
                <option value="221">Stanbic IBTC Bank</option>
                <option value="232">Sterling Bank</option>
                <option value="032">Union Bank of Nigeria</option>
                <option value="033">United Bank for Africa (UBA)</option>
                <option value="035">Wema Bank</option>
                <option value="057">Zenith Bank</option>
                <option value="090270">Moniepoint MFB</option>
                <option value="090115">PalmPay</option>
                <option value="090110">OPay</option>
                <option value="090124">Kuda Bank</option>
                <option value="090142">FairMoney MFB</option>
                <option value="090116">Carbon (One Finance)</option>
                <option value="090121">VFD Microfinance Bank</option>
                <option value="090130">Eyowo</option>
                <option value="090118">Rubies MFB</option>
                <option value="090140">Hope PSB</option>
                <option value="090128">Tangerine Money</option>
              </select>
              {withdrawForm.touched.bankCode && withdrawForm.errors.bankCode && <p className="text-red-500 text-xs">{withdrawForm.errors.bankCode}</p>}
              
              <input type="text" {...withdrawForm.getFieldProps("accountNumber")} placeholder="Account Number" className="w-full bg-slate-950 border border-slate-800 p-4 rounded-xl" />
              {withdrawForm.touched.accountNumber && withdrawForm.errors.accountNumber && <p className="text-red-500 text-xs">{withdrawForm.errors.accountNumber}</p>}
              
              <button type="submit" disabled={isProcessing} className="w-full bg-emerald-500 py-4 rounded-xl text-white font-bold">
                {isProcessing ? "Processing..." : "Confirm Fiat Withdrawal"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}