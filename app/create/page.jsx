"use client"
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';

// Configuration import path
import { db } from '@/config/firebase'; 
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function RegisterPage() {
  const [submitStatus, setSubmitStatus] = useState({ type: null, message: '' });
  const router = useRouter();

  // 1. Define validation schema using Yup
  const validationSchema = Yup.object({
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/\d/, 'Password must contain at least one number')
      .matches(/[!@#$%^&*(),.?":{}|<>_]/, 'Password must contain at least one special character')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Passwords must match')
      .required('Please confirm your password'),
    country: Yup.string()
      .required('Country of residence is required'),
    state: Yup.string()
      .required('State/Region is required'),
    city: Yup.string()
      .required('City is required'),
    address: Yup.string()
      .required('Street address is required'),
    phoneNumber: Yup.string()
      .matches(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format')
      .required('Phone number is required'),
    referralId: Yup.string(),
    agreeToTerms: Yup.boolean()
      .oneOf([true], 'You must accept the Terms of Service and Privacy Policy'),
  });

  // 2. Initialize Formik
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      confirmPassword: '',
      country: '',
      state: '',
      city: '',
      address: '',
      phoneNumber: '',
      referralId: '',
      agreeToTerms: false,
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setSubmitStatus({ type: null, message: '' });
      try {
        await addDoc(collection(db, "users"), {
          email: values.email.toLowerCase().trim(),
          country: values.country.trim(),
          state: values.state.trim(),
          city: values.city.trim(),
          address: values.address.trim(),
          phoneNumber: values.phoneNumber.trim(),
          referralId: values.referralId || null,
          createdAt: serverTimestamp(),
        });

        setSubmitStatus({
          type: 'success',
          message: 'Account created successfully! Redirecting to login...'
        });
        
        resetForm();

        setTimeout(() => {
          router.push('/login');
        }, 2000);

      } catch (error) {
        console.error("Firestore Registry Error: ", error);
        setSubmitStatus({
          type: 'error',
          message: error.message || 'Registration failed. Please try again later.'
        });
      }
    }
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <main className="min-h-screen bg-[#0b0e11] text-[#eaecef] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden" style={{ fontFamily: 'Arial, sans-serif' }}>
      
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#f0b90b]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#0ecb81]/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[550px] bg-[#161a1e] border border-[#2b3139] rounded-2xl p-6 sm:p-10 shadow-xl z-10 my-8">
        
        <div className="flex flex-col items-center mb-6">
          <h1 className="text-2xl font-bold text-white tracking-tight">Create mazChain Account</h1>
          <p className="text-xs text-[#9096a2] mt-1">Register now to explore next-gen cryptographic products</p>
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

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          
          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Email Address</label>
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

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                placeholder="Set secure password"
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
            
            <div className="mt-2.5 p-3 bg-[#0b0e11] rounded-lg border border-[#2b3139] space-y-1.5">
              <div className="flex items-center space-x-2 text-xs">
                <span className={formik.values.password.length >= 8 ? "text-[#0ecb81]" : "text-[#474d57]"}>✓</span>
                <span className={formik.values.password.length >= 8 ? "text-[#eaecef]" : "text-[#9096a2]"}>Minimum 8 characters</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className={/\d/.test(formik.values.password) ? "text-[#0ecb81]" : "text-[#474d57]"}>✓</span>
                <span className={/\d/.test(formik.values.password) ? "text-[#eaecef]" : "text-[#9096a2]"}>At least 1 number</span>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                <span className={/[!@#$%^&*(),.?":{}|<>_]/.test(formik.values.password) ? "text-[#0ecb81]" : "text-[#474d57]"}>✓</span>
                <span className={/[!@#$%^&*(),.?":{}|<>_]/.test(formik.values.password) ? "text-[#eaecef]" : "text-[#9096a2]"}>At least 1 special character</span>
              </div>
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.confirmPassword}
                placeholder="Repeat security password"
                className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none pr-10 transition ${
                  formik.touched.confirmPassword && formik.errors.confirmPassword ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#474d57] hover:text-[#9096a2]"
              >
                {showConfirmPassword ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.confirmPassword}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Country of Residence</label>
            <input
              type="text"
              name="country"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.country}
              placeholder="e.g. United States"
              className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                formik.touched.country && formik.errors.country ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
              }`}
            />
            {formik.touched.country && formik.errors.country && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.country}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#9096a2] mb-1.5">State / Region</label>
              <input
                type="text"
                name="state"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.state}
                placeholder="e.g. California"
                className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                  formik.touched.state && formik.errors.state ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
                }`}
              />
              {formik.touched.state && formik.errors.state && (
                <p className="text-xs text-[#f6465d] mt-1">{formik.errors.state}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9096a2] mb-1.5">City</label>
              <input
                type="text"
                name="city"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.city}
                placeholder="e.g. Los Angeles"
                className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                  formik.touched.city && formik.errors.city ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
                }`}
              />
              {formik.touched.city && formik.errors.city && (
                <p className="text-xs text-[#f6465d] mt-1">{formik.errors.city}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Street Address</label>
            <input
              type="text"
              name="address"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.address}
              placeholder="Enter your street address"
              className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                formik.touched.address && formik.errors.address ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
              }`}
            />
            {formik.touched.address && formik.errors.address && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.address}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.phoneNumber}
              placeholder="e.g. +1234567890"
              className={`w-full bg-[#0b0e11] border rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none transition ${
                formik.touched.phoneNumber && formik.errors.phoneNumber ? 'border-[#f6465d] focus:border-[#f6465d]' : 'border-[#2b3139] focus:border-[#f0b90b]'
              }`}
            />
            {formik.touched.phoneNumber && formik.errors.phoneNumber && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.phoneNumber}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9096a2] mb-1.5">Referral ID (Optional)</label>
            <input
              type="text"
              name="referralId"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.referralId}
              placeholder="Enter reward inviter code"
              className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg px-4 py-3 text-sm text-white placeholder-[#474d57] focus:outline-none focus:border-[#f0b90b] transition"
            />
          </div>

          <div>
            <div className="flex items-start space-x-3 pt-1">
              <input
                type="checkbox"
                id="agreeToTerms"
                name="agreeToTerms"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                checked={formik.values.agreeToTerms}
                className="mt-1 h-4 w-4 rounded bg-[#0b0e11] border-[#2b3139] text-[#f0b90b] focus:ring-0 focus:ring-offset-0 accent-[#f0b90b] cursor-pointer"
              />
              <label htmlFor="agreeToTerms" className="text-xs text-[#9096a2] leading-normal select-none cursor-pointer">
                I have read and I agree to Mazchain's <Link href="/terms" className="text-[#f0b90b] hover:underline">Terms of Service</Link> and <Link href="/privacy" className="text-[#f0b90b] hover:underline">Privacy Policy</Link>.
              </label>
            </div>
            {formik.touched.agreeToTerms && formik.errors.agreeToTerms && (
              <p className="text-xs text-[#f6465d] mt-1">{formik.errors.agreeToTerms}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={formik.isSubmitting}
            className="w-full bg-[#f0b90b] hover:bg-[#f8d153] disabled:opacity-50 text-[#0b0e11] font-semibold text-sm py-3 rounded-lg transition shadow-md duration-200 mt-2"
          >
            {formik.isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="text-center mt-6 text-sm border-t border-[#2b3139] pt-6">
          <span className="text-[#9096a2]">Already have an account? </span>
          <Link href="/login" className="text-[#f0b90b] hover:underline font-medium">Log In</Link>
        </div>

      </div>
    </main>
  );
}