"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { QRCodeSVG } from 'qrcode.react';
import { signIn } from 'next-auth/react';
import { db } from '@/config/firebase'; 
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function LoginPage() {
  const router = useRouter();
  const [authMethod, setAuthMethod] = useState('email');
  const [submitStatus, setSubmitStatus] = useState({ type: null, message: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [qrPayload, setQrPayload] = useState('https://mazchain-tawny.vercel.app/');

  useEffect(() => {
    if (authMethod === 'qr') {
      const uniqueSessionId = Math.random().toString(36).substring(2, 15);
      setQrPayload(`https://mazchain-tawny.vercel.app/auth/handshake?session=${uniqueSessionId}`);
    }
  }, [authMethod]);

  const loginSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address format')
      .required('Email or Account ID is required'),
    password: Yup.string()
      .required('Password is required')
  });

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: loginSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setSubmitStatus({ type: null, message: '' });
      try {
        // Authenticate and redirect using callbackUrl
        const response = await signIn('credentials', {
          email: values.email.toLowerCase().trim(),
          password: values.password,
          redirect: true,
          callbackUrl: '/', 
        });

        // Note: With redirect: true, the code below only runs if signIn fails 
        // or if there is a configuration issue preventing the redirect.
        if (response?.error) {
          throw new Error(response.error === 'CredentialsSignin' ? 'Invalid email or password combination.' : response.error);
        }

        await addDoc(collection(db, "login_attempts"), {
          email: values.email.toLowerCase().trim(),
          timestamp: serverTimestamp(),
          status: "success",
          provider: "credentials"
        });

      } catch (error) {
        console.error("Credentials Authentication Failure: ", error);
        setSubmitStatus({
          type: 'error',
          message: error.message || 'Authorization failed. Check network parameters.'
        });
        setSubmitting(false);
      }
    }
  });

  const handleGoogleSignIn = async () => {
    setSubmitStatus({ type: null, message: '' });
    setIsGoogleLoading(true);
    try {
      await signIn('google', { callbackUrl: '/' });
    } catch (error) {
      console.error("Google NextAuth Initialization Error: ", error);
      setSubmitStatus({
        type: 'error',
        message: error.message || 'Failed to initialize Google login redirect.'
      });
      setIsGoogleLoading(false);
    }
  };

  const handleWalletConnect = () => {
    router.push('/web3');
  };

  const refreshQrToken = () => {
    const freshSessionId = Math.random().toString(36).substring(2, 15);
    setQrPayload(`https://mazchain.com/auth/handshake?session=${freshSessionId}`);
  };

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#0ecb81]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[480px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <img src="/mlogo.png" alt="M Logo" className="h-10 w-auto object-contain" />
            <img src="/mazchain.png" alt="mazChain" className="h-6 w-auto object-contain border-l border-[#474d57] pl-3" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Welcome back to mazChain</h1>
          <p className="text-xs text-[#9096a2] mt-1">Keep your credentials and security keys safe</p>
        </div>

        {submitStatus.message && (
          <div className={`mb-5 p-4 rounded-lg text-sm font-medium border ${
            submitStatus.type === 'success' 
              ? 'bg-[#0ecb81]/10 text-[#0ecb81] border-[#0ecb81]/30' 
              : 'bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]/30'
          }`}>
            {submitStatus.message}
          </div>
        )}

        <div className="flex bg-[#0b0e11] p-1 rounded-lg mb-6 border border-[#2b3139]">
          <button type="button" onClick={() => setAuthMethod('email')} className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${authMethod === 'email' ? 'bg-[#2b3139] text-white' : 'text-[#9096a2] hover:text-white'}`}>Password</button>
          <button type="button" onClick={() => setAuthMethod('qr')} className={`flex-1 py-2 text-xs font-semibold rounded-md transition ${authMethod === 'qr' ? 'bg-[#2b3139] text-white' : 'text-[#9096a2] hover:text-white'}`}>QR Code</button>
        </div>

        {authMethod === 'email' ? (
          <form onSubmit={formik.handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Email / Account ID</label>
              <input type="email" name="email" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.email} placeholder="Enter your email address" className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${formik.touched.email && formik.errors.email ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'}`} />
              {formik.touched.email && formik.errors.email && <p className="text-xs text-[#f6465d] mt-1">{formik.errors.email}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-[#9096a2]">Password</label>
                <a href="/forgot" className="text-xs text-[#f0b90b] hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} name="password" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.password} placeholder="Enter secure password" className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none pr-10 transition ${formik.touched.password && formik.errors.password ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'}`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#474d57] hover:text-[#9096a2]">
                  {showPassword ? <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg> : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && <p className="text-xs text-[#f6465d] mt-1">{formik.errors.password}</p>}
            </div>

            <button type="submit" disabled={formik.isSubmitting || isGoogleLoading} className="w-full bg-[#f0b90b] hover:bg-[#f8d153] disabled:opacity-50 text-[#0b0e11] font-semibold text-sm py-3 rounded-lg transition shadow-md duration-200 mt-2">
              {formik.isSubmitting ? 'Verifying...' : 'Log In'}
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            <div onClick={refreshQrToken} className="p-5 bg-white rounded-2xl border-2 border-[#f0b90b] shadow-[0_0_20px_rgba(240,185,11,0.15)] relative group cursor-pointer transition-transform duration-300 hover:scale-[1.02]">
              <QRCodeSVG value={qrPayload} size={180} level={"H"} includeMargin={false} imageSettings={{ src: "/mlogo.png", height: 30, width: 70, excavate: true }} />
              <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition duration-200 rounded-2xl p-4 text-center">
                <svg className="w-8 h-8 text-[#f0b90b] mb-1 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.253 8H18" /></svg>
                <p className="text-xs text-white font-semibold">Click to refresh handshake keys</p>
              </div>
            </div>
            <p className="text-xs text-[#9096a2] text-center max-w-[280px]">Scan this code with the <span className="text-[#f0b90b]">mazChain Mobile App</span> to log in instantly.</p>
          </div>
        )}

        <div className="relative flex items-center my-6">
          <div className="flex-grow border-t border-[#2b3139]"></div>
          <span className="flex-shrink mx-4 text-xs text-[#474d57] font-medium uppercase tracking-wider">or</span>
          <div className="flex-grow border-t border-[#2b3139]"></div>
        </div>

        <div className="space-y-3">
          <button type="button" onClick={handleGoogleSignIn} disabled={isGoogleLoading || formik.isSubmitting} className="w-full bg-transparent hover:bg-[#2b3139]/30 text-white border border-[#474d57] hover:border-white text-sm font-medium py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50">
            <span>{isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
          </button>
          <button type="button" onClick={handleWalletConnect} disabled={isGoogleLoading || formik.isSubmitting} className="w-full bg-transparent hover:bg-[#2b3139]/30 text-white border border-[#474d57] hover:border-white text-sm font-medium py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 disabled:opacity-50">
            <span>Connect Web3 Wallet</span>
          </button>
        </div>

        <div className="text-center mt-8 text-sm">
          <span className="text-[#9096a2]">Not registered on mazChain? </span>
          <Link href="/create" className="text-[#f0b90b] hover:underline font-medium">Create an account</Link>
        </div>
      </div>
    </main>
  );
}