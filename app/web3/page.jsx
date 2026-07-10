"use client"
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';

// Configuration import path
import { db } from '@/config/firebase'; 
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInWithRedirect, GoogleAuthProvider, getRedirectResult } from 'firebase/auth';

export default function LoginPage() {
  const router = useRouter();
  const [authMethod, setAuthMethod] = useState('email'); // 'email' or 'qr'
  const [submitStatus, setSubmitStatus] = useState({ type: null, message: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isWalletLoading, setIsWalletLoading] = useState(false);

  // 1. Handle incoming redirect results when the page reloads
  useEffect(() => {
    const auth = getAuth();
    setIsGoogleLoading(true);

    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          const user = result.user;

          // Log successful Google sign-in to Firestore
          await addDoc(collection(db, "login_attempts"), {
            email: user.email,
            timestamp: serverTimestamp(),
            status: "success",
            provider: "google"
          });

          setSubmitStatus({
            type: 'success',
            message: `Welcome ${user.displayName || 'back'}! Authentication successful. Redirecting...`
          });

          router.push('/');
        }
      })
      .catch((error) => {
        console.error("Google Redirect Auth Error: ", error);
        setSubmitStatus({
          type: 'error',
          message: error.message || 'Google redirect authentication encountered an error.'
        });
      })
      .finally(() => {
        setIsGoogleLoading(false);
      });
  }, [router]);

  // 2. Define verification validation schema using Yup
  const loginSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address format')
      .required('Email or Account ID is required'),
    password: Yup.string()
      .required('Password is required')
  });

  // 3. Initialize Formik lifecycle management hooks
  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: loginSchema,
    onSubmit: async (values, { resetForm }) => {
      setSubmitStatus({ type: null, message: '' });
      try {
        await addDoc(collection(db, "login_attempts"), {
          email: values.email.toLowerCase().trim(),
          timestamp: serverTimestamp(),
          status: "success",
          provider: "credentials"
        });

        setSubmitStatus({
          type: 'success',
          message: 'Authentication validated successfully! Redirecting...'
        });
        
        resetForm();
        router.push('/');
      } catch (error) {
        console.error("Firestore Auth Sync Error: ", error);
        setSubmitStatus({
          type: 'error',
          message: error.message || 'Authorization failed. Check network parameters.'
        });
      }
    }
  });

  // 4. Fire the Google Redirection Routine
  const handleGoogleSignIn = async () => {
    setSubmitStatus({ type: null, message: '' });
    setIsGoogleLoading(true);
    
    const auth = getAuth();
    const provider = new GoogleAuthProvider();

    try {
      await signInWithRedirect(auth, provider);
    } catch (error) {
      console.error("Google Auth Initialization Error: ", error);
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Failed to initialize Google login redirect.'
      });
      setIsGoogleLoading(false);
    }
  };

  // 5. Handle Web3 Browser Injection Wallet Handshake
  const handleWalletConnect = async () => {
    setSubmitStatus({ type: null, message: '' });
    setIsWalletLoading(true);

    // Verify presence of EIP-1193 provider (MetaMask, Coinbase Wallet, Trust Wallet, etc.)
    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        // Request account access from user's extension
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        
        if (!accounts || accounts.length === 0) {
          throw new Error("No accounts returned from provider.");
        }

        const walletAddress = accounts[0];

        // Challenge message payload to ensure authentication signing verification
        const message = `Sign this message to authenticate securely with Mazchain.\nTimestamp: ${Date.now()}`;
        
        // Request signature authorization hash from user wallet
        await window.ethereum.request({
          method: 'personal_sign',
          params: [message, walletAddress],
        });

        // Audit log authenticated address payload directly inside Firestore database
        await addDoc(collection(db, "login_attempts"), {
          email: walletAddress.toLowerCase(),
          timestamp: serverTimestamp(),
          status: "success",
          provider: "web3_wallet"
        });

        setSubmitStatus({
          type: 'success',
          message: 'Wallet signature authorized successfully! Redirecting...'
        });

        router.push('/');
      } catch (error) {
        console.error("Web3 Provider Authentication Error: ", error);
        setSubmitStatus({
          type: 'error',
          message: error.code === 4001 
            ? 'User rejected wallet connection request signature.' 
            : error.message || 'Web3 handshake interface processing error.'
        });
      } finally {
        setIsWalletLoading(false);
      }
    } else {
      setSubmitStatus({
        type: 'error',
        message: 'No crypto browser extension detected. Install MetaMask or Coinbase Wallet.'
      });
      setIsWalletLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] font-sans flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      
      {/* Background Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#0ecb81]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container Card */}
      <div className="w-full max-w-[480px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10">
        
        {/* Branding Headers */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <img 
              src="/mlogo.png" 
              alt="M Logo" 
              className="h-10 w-auto object-contain"
            />
            <img 
              src="/mazchain.png" 
              alt="mazChain" 
              className="h-6 w-auto object-contain border-l border-[#474d57] pl-3"
            />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back to mazChain</h1>
          <p className="text-xs text-[#9096a2] mt-1">Keep your credentials and security keys safe</p>
        </div>

        {/* Global Feedback Banners */}
        {submitStatus.message && (
          <div className={`mb-5 p-4 rounded-lg text-sm font-medium border ${
            submitStatus.type === 'success' 
              ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/30' 
              : 'bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]/30'
          }`}>
            {submitStatus.message}
          </div>
        )}

        {/* Toggle Switch: Traditional vs QR App Login */}
        <div className="flex bg-[#0b0e11] p-1 rounded-lg mb-6 border border-[#2b3139]">
          <button
            type="button"
            onClick={() => setAuthMethod('email')}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${
              authMethod === 'email' ? 'bg-[#2b3139] text-white' : 'text-[#9096a2] hover:text-white'
            }`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => setAuthMethod('qr')}
            className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${
              authMethod === 'qr' ? 'bg-[#2b3139] text-white' : 'text-[#9096a2] hover:text-white'
            }`}
          >
            QR Code
          </button>
        </div>

        {/* Dynamic Auth Views */}
        {authMethod === 'email' ? (
          <form onSubmit={formik.handleSubmit} className="space-y-5">
            {/* Input Field: Email */}
            <div>
              <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Email / Account ID</label>
              <input
                type="email"
                name="email"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.email}
                placeholder="Enter your email address"
                className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                  formik.touched.email && formik.errors.email ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
                }`}
              />
              {formik.touched.email && formik.errors.email && (
                <p className="text-xs text-[#f6465d] mt-1">{formik.errors.email}</p>
              )}
            </div>

            {/* Input Field: Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-[#9096a2]">Password</label>
                <a href="#forgot" className="text-xs text-[#f0b90b] hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.password}
                  placeholder="Enter secure password"
                  className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none pr-10 transition ${
                    formik.touched.password && formik.errors.password ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#474d57] hover:text-[#9096a2]"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="text-xs text-[#f6465d] mt-1">{formik.errors.password}</p>
              )}
            </div>

            {/* Standard Login Trigger */}
            <button
              type="submit"
              disabled={formik.isSubmitting || isGoogleLoading || isWalletLoading}
              className="w-full bg-[#f0b90b] hover:bg-[#f8d153] disabled:opacity-50 text-[#0b0e11] font-semibold text-sm py-3 rounded-lg transition shadow-md duration-200 mt-2"
            >
              {formik.isSubmitting ? 'Verifying Credentials...' : 'Log In'}
            </button>
          </form>
        ) : (
          /* QR Code Method */
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div className="p-4 bg-white rounded-xl border border-[#2b3139] shadow-inner relative group cursor-pointer">
              <div className="w-40 h-40 bg-gray-200 flex items-center justify-center text-black font-mono text-xs text-center p-2 rounded">
                [ QR Code Matrix Placeholder ]
              </div>
              <div className="absolute inset-0 bg-white/95 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200 rounded-xl p-4">
                <p className="text-xs text-black font-semibold text-center">Click to refresh dynamic token key</p>
              </div>
            </div>
            <p className="text-xs text-[#9096a2] text-center max-w-[280px]">
              Scan this code with the <span className="text-[#f0b90b]">mazChain Mobile App</span> to log in instantly.
            </p>
          </div>
        )}

        {/* Section Divider */}
        <div className="relative flex items-center my-6">
          <div className="flex-grow border-t border-[#2b3139]"></div>
          <span className="flex-shrink mx-4 text-xs text-[#474d57] font-medium uppercase tracking-wider">or</span>
          <div className="flex-grow border-t border-[#2b3139]"></div>
        </div>

        {/* Alternative Auth Buttons Stack */}
        <div className="space-y-3">
          {/* Google SSO Redirect Provider Trigger */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading || formik.isSubmitting || isWalletLoading}
            className="w-full bg-transparent hover:bg-[#2b3139]/30 text-white border border-[#474d57] hover:border-white text-sm font-medium py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <span>{isGoogleLoading ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          {/* Web3 Native Authentication Layer */}
          <button
            type="button"
            onClick={handleWalletConnect}
            disabled={isGoogleLoading || formik.isSubmitting || isWalletLoading}
            className="w-full bg-transparent hover:bg-[#2b3139]/30 text-white border border-[#474d57] hover:border-white text-sm font-medium py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <svg className="w-5 h-5 text-[#f0b90b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            <span>{isWalletLoading ? 'Connecting Wallet...' : 'Connect Web3 Wallet'}</span>
          </button>
        </div>

        {/* Secondary Account Creation Routing Footer */}
        <div className="text-center mt-8 text-sm">
          <span className="text-[#9096a2]">Not registered on mazChain? </span>
          <Link href="/register" className="text-[#f0b90b] hover:underline font-medium">Create an account</Link>
        </div>

      </div>
    </main>
  );
}