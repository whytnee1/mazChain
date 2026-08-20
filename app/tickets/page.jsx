"use client";

import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { collection, addDoc } from "firebase/firestore";
import { db } from "@/config/firebase";

const TicketSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  category: Yup.string().required("Please select a category"),
  message: Yup.string().min(20, "Please provide more details").required("Message is required"),
});

export default function SubmitTicket() {
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    setSubmitting(true);
    
    // Create a timeout promise (8 seconds)
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Connection timed out. Check your Firebase network/rules.")), 8000)
    );

    try {
      // Race the Firebase call against the timeout
      await Promise.race([
        addDoc(collection(db, "support_tickets"), {
          ...values,
          createdAt: new Date(),
          status: "open",
        }),
        timeout
      ]);
      
      setStatus({ type: "success", message: "Ticket submitted successfully!" });
      resetForm();
    } catch (error) {
      console.error("FULL FIREBASE ERROR:", error);
      setStatus({ type: "error", message: error.message || "Failed to submit. Check console." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full bg-[#0b0e11] text-[#eaecef] min-h-screen py-12 px-4 sm:px-6 lg:px-8" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold text-white mb-2">Submit a Support Ticket</h1>
          <p className="text-[#9096a2] text-sm">Need technical assistance? Our support team is ready to help.</p>
        </div>

        <div className="bg-[#161a1e] border border-[#2b3139] p-8 rounded-2xl">
          <Formik
            initialValues={{ name: "", email: "", category: "", message: "" }}
            validationSchema={TicketSchema}
            onSubmit={handleSubmit}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs text-[#9096a2] mb-2 font-bold uppercase">Name</label>
                    <Field name="name" className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 text-sm focus:border-[#f0b90b] outline-none text-white" />
                    <ErrorMessage name="name" component="div" className="text-[#f6465d] text-[10px] mt-1" />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9096a2] mb-2 font-bold uppercase">Email</label>
                    <Field name="email" type="email" className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 text-sm focus:border-[#f0b90b] outline-none text-white" />
                    <ErrorMessage name="email" component="div" className="text-[#f6465d] text-[10px] mt-1" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#9096a2] mb-2 font-bold uppercase">Category</label>
                  <Field as="select" name="category" className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 text-sm focus:border-[#f0b90b] outline-none text-white">
                    <option value="">Select a category</option>
                    <option value="Technical">Technical Issue</option>
                    <option value="Account">Account Security</option>
                    <option value="General">General Inquiry</option>
                  </Field>
                  <ErrorMessage name="category" component="div" className="text-[#f6465d] text-[10px] mt-1" />
                </div>

                <div>
                  <label className="block text-xs text-[#9096a2] mb-2 font-bold uppercase">Message</label>
                  <Field as="textarea" name="message" rows="5" className="w-full bg-[#0b0e11] border border-[#2b3139] rounded-xl p-3 text-sm focus:border-[#f0b90b] outline-none text-white" />
                  <ErrorMessage name="message" component="div" className="text-[#f6465d] text-[10px] mt-1" />
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-[#f0b90b] text-[#0b0e11] font-bold py-3 rounded-xl text-sm hover:bg-[#d9a70a] disabled:opacity-50 transition"
                >
                  {isSubmitting ? "Submitting..." : "Submit Ticket"}
                </button>

                {status.message && (
                  <p className={`text-center text-xs p-3 rounded-lg ${status.type === 'success' ? 'bg-green-900/20 text-green-400' : 'bg-red-900/20 text-red-400'}`}>
                    {status.message}
                  </p>
                )}
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </main>
  );
}