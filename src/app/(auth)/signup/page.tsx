"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Lock, User, UserPlus, Loader2 } from "lucide-react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // Assuming sonner is already installed and used for toasts

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (password !== confirmPassword) {
      toast.error("លេខសម្ងាត់មិនត្រូវគ្នាទេ។"); // Passwords do not match in Khmer
      setIsLoading(false);
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      toast.success("បង្កើតគណនីបានជោគជ័យ!"); // Account creation success message in Khmer
      router.push("/admin-workflow"); // Redirect to admin-workflow after successful signup
    } catch (error: any) {
      console.error("Firebase Auth Error:", error.code, error.message);
      let errorMessage = "មានបញ្ហា! សូមព្យាយាមម្តងទៀត។"; // Generic error in Khmer

      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "អ៊ីមែលនេះត្រូវបានប្រើប្រាស់រួចហើយ។"; // Email already in use in Khmer
          break;
        case "auth/invalid-email":
          errorMessage = "អ៊ីមែលមិនត្រឹមត្រូវទេ។"; // Invalid email in Khmer
          break;
        case "auth/weak-password":
          errorMessage = "លេខសម្ងាត់ត្រូវតែមានយ៉ាងហោចណាស់ ៦ តួអក្សរ។"; // Weak password in Khmer
          break;
      }
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-2xl border-0 rounded-3xl overflow-hidden bg-white my-8">
      <CardHeader className="pt-10 pb-6 text-center bg-slate-900 border-b-4 border-emerald-500">
        <CardTitle className="text-2xl font-black text-white">
          បង្កើតគណនី
        </CardTitle>
        <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest">
          Register New Account
        </p>
      </CardHeader>
      
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">ឈ្មោះពេញ</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="text" 
                required
                placeholder="ឈ្មោះរបស់អ្នក..."
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                // No state for full name, as Firebase auth only uses email/password
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">អ៊ីមែល</label>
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
          
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">លេខសម្ងាត់</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">បញ្ជាក់លេខសម្ងាត់</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium text-sm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-6 rounded-xl mt-6 shadow-lg shadow-emerald-200 transition-all"
          >
            {isLoading ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              <span className="flex items-center gap-2">
                <UserPlus size={18} /> ចុះឈ្មោះ
              </span>
            )}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            មានគណនីរួចហើយ?{' '}
            <Link href="/login" className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
              ចូលប្រើប្រាស់
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
