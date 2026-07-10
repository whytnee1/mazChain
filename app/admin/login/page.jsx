"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/config/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      // Sign in with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Get Firebase ID Token
      const idToken = await userCredential.user.getIdToken();

      // Send token to your server
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        throw new Error("Unable to create admin session.");
      }

      // Redirect to admin dashboard
      router.push("/admin/users");
    } catch (error) {
      console.error(error);

      switch (error.code) {
        case "auth/invalid-email":
          alert("Invalid email address.");
          break;

        case "auth/user-not-found":
          alert("Admin account not found.");
          break;

        case "auth/wrong-password":
          alert("Incorrect password.");
          break;

        case "auth/invalid-credential":
          alert("Incorrect email or password.");
          break;

        default:
          alert(error.message);
      }
    }

    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-[#0b0e11] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-[#161a1e] border border-[#2b3139] rounded-2xl shadow-xl p-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white">
            maz<span className="text-[#f0b90b]">Admin</span>
          </h1>

          <p className="text-sm text-[#9096a2] mt-2">
            Secure access to control panel
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">

          <div>
            <label className="block text-xs uppercase text-[#9096a2] mb-2">
              Email Address
            </label>

            <input
              type="email"
              placeholder="admin@mazchain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg p-3 text-white focus:outline-none focus:border-[#f0b90b]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-[#9096a2] mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-lg p-3 text-white focus:outline-none focus:border-[#f0b90b]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#f0b90b] text-[#0b0e11] font-bold py-3 rounded-lg hover:bg-[#d4a509] transition disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-[#474d57]">
            © 2026 mazChain Infrastructure
          </p>
        </div>

      </div>
    </main>
  );
}