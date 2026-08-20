"use client";

import React, { useState, useEffect } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { getFirestore, collection, addDoc } from "firebase/firestore";
import { db } from "@/config/firebase"; 

const NewsletterSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email address is required"),
});

export default function NewsAndResearch() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    console.log("Checking Firebase connection...");
    const testConn = async () => {
      try {
        console.log("Firebase DB instance:", db);
      } catch (e) {
        console.error("Firebase connection test failed:", e);
      }
    };
    testConn();
  }, []);

  const handleSubscribe = async (values, { setSubmitting, resetForm }) => {
    setSubmitting(true);
    
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Request timed out - check your Firebase connection")), 8000)
    );

    try {
      const firestorePromise = addDoc(collection(db, "newsletter_subscribers"), {
        email: values.email,
        subscribedAt: new Date(),
      });

      await Promise.race([firestorePromise, timeout]);
      
      setStatusMessage("Successfully subscribed!");
      resetForm();
    } catch (error) {
      console.error("DEBUG ERROR:", error); 
      setStatusMessage(`Error: ${error.message || "Failed to connect to server"}`);
    } finally {
      setSubmitting(false);
    }
  };

  const newsArticles = [
    { category: "Research", title: "Optimizing Smart Order Routing for Sub-10ms Execution", date: "July 01, 2026", excerpt: "An in-depth look at our decentralized matching engine and how it minimizes slippage during high-volatility events.", readTime: "5 min read" },
    { category: "Ecosystem", title: "MazChain Integrates New Fiat Settlement Liquidity Channels", date: "June 28, 2026", excerpt: "Expansion of our global gateway infrastructure to support faster, lower-cost settlements across African and global markets.", readTime: "3 min read" },
    { category: "Security", title: "Non-Custodial Protocol Auditing Results", date: "June 25, 2026", excerpt: "Our latest security audit confirms zero-vulnerability benchmarks for our core web-extension interface.", readTime: "8 min read" },
  ];

  const categories = ["All", "Research", "Ecosystem", "Security"];

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="max-w-[1440px] mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-4">
            News & <span className="text-[#f0b90b]">Research</span>
          </h1>
          <p className="text-[#9096a2] max-w-xl text-sm leading-relaxed">
            Stay updated with the latest technical developments, ecosystem growth, and security research from the MazChain core team.
          </p>
        </div>

        <div className="flex space-x-2 mb-10 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-bold transition border ${
                activeCategory === cat
                  ? "bg-[#f0b90b] border-[#f0b90b] text-[#0b0e11]"
                  : "bg-[#161a1e] border-[#2b3139] text-[#9096a2] hover:border-[#474d57]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {newsArticles
            .filter((art) => activeCategory === "All" || art.category === activeCategory)
            .map((article, index) => (
              <div key={index} className="bg-[#161a1e] border border-[#2b3139] p-6 rounded-2xl flex flex-col hover:border-[#474d57] transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#f0b90b] bg-[#f0b90b]/10 px-2 py-1 rounded">
                    {article.category}
                  </span>
                  <span className="text-[10px] text-[#474d57] font-mono">{article.date}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3 leading-snug">{article.title}</h3>
                <p className="text-[#9096a2] text-xs leading-relaxed mb-6 flex-grow">{article.excerpt}</p>
                <div className="flex items-center justify-between mt-auto border-t border-[#2b3139] pt-4">
                  <span className="text-[10px] text-[#474d57]">{article.readTime}</span>
                  <button className="text-xs font-bold text-white hover:text-[#f0b90b] transition">Read More →</button>
                </div>
              </div>
            ))}
        </div>

        <div className="mt-16 bg-[#161a1e] border border-[#f0b90b]/20 p-8 rounded-2xl">
          <div className="mb-6">
            <h4 className="text-white font-bold text-lg mb-1">Get Technical Updates</h4>
            <p className="text-[#9096a2] text-xs">Join our newsletter to receive the latest research papers and ecosystem reports.</p>
          </div>

          <Formik
            initialValues={{ email: "" }}
            validationSchema={NewsletterSchema}
            onSubmit={handleSubscribe}
            validateOnChange={false}
            validateOnBlur={true}
          >
            {({ isSubmitting, isValid }) => (
              <Form className="flex flex-col w-full md:w-auto">
                <div className="flex w-full">
                  <Field
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    className="bg-[#0b0e11] border border-[#2b3139] rounded-l-xl p-3 text-sm flex-grow md:w-64 focus:outline-none focus:border-[#f0b90b] text-white"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`font-bold px-6 py-3 rounded-r-xl text-sm transition-all ${
                      isSubmitting 
                        ? "bg-[#474d57] text-[#9096a2] cursor-not-allowed" 
                        : "bg-[#f0b90b] text-[#0b0e11] hover:bg-[#d9a70a]"
                    }`}
                  >
                    {isSubmitting ? "Processing..." : "Subscribe"}
                  </button>
                </div>
                
                <div className="h-6 mt-2">
                  <ErrorMessage name="email" component="div" className="text-[#f6465d] text-[10px] font-mono" />
                  {statusMessage && (
                    <p className={`text-[10px] font-mono ${statusMessage.includes("Error") ? "text-[#f6465d]" : "text-[#0ecb81]"}`}>
                      {statusMessage}
                    </p>
                  )}
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </main>
  );
}