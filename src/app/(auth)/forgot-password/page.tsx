"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, ArrowLeft, Send, Loader2 } from "lucide-react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { toast } from "sonner"; // Assuming sonner is already installed and used for toasts

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("តំណភ្ជាប់កំណត់លេខសម្ងាត់ត្រូវបានផ្ញើទៅកាន់អ៊ីមែលរបស់អ្នក!"); // Success message in Khmer
    } catch (error: any) {
      console.error("Firebase Auth Error:", error.code, error.message);
      let errorMessage = "មានបញ្ហា! សូមព្យាយាមម្តងទៀត។"; // Generic error in Khmer

      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "អ៊ីមែលមិនត្រឹមត្រូវទេ។"; // Invalid email in Khmer
          break;
        case "auth/user-not-found":
          errorMessage = "គណនីនេះមិនមាននៅក្នុងប្រព័ន្ធទេ។"; // User not found in Khmer
          break;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-0 rounded-3xl overflow-hidden bg-white">
      <CardHeader className="pt-10 pb-6 text-center bg-slate-900 border-b-4 border-emerald-500">
        <CardTitle className="text-2xl font-black text-white">
          ភ្លេចលេខសម្ងាត់
        </CardTitle>
        <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest">
          Password Recovery
        </p>
      </CardHeader>
      
      <CardContent className="p-8">
        <div className="text-center mb-6">
          <p className="text-sm text-slate-500 leading-relaxed">
            សូមបញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីទទួលបានតំណភ្ជាប់សម្រាប់កំណត់លេខសម្ងាត់ឡើងវិញ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">អាសយដ្ឋានអ៊ីមែល</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="email" 
                required
                placeholder="name@gdh.gov.kh"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 rounded-xl mt-4 shadow-lg shadow-emerald-200 transition-all"
          >
            {isLoading ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              <span className="flex items-center gap-2">
                ផ្ញើតំណភ្ជាប់ <Send size={18} />
              </span>
            )}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <Link href="/login" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors">
            <ArrowLeft size={16} /> ត្រឡប់ទៅទំព័រចូលប្រើប្រាស់
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
