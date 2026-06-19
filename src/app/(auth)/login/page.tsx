"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { toast } from "sonner"; // Assuming sonner is already installed and used for toasts

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("ចូលបានជោគជ័យ!"); // Successful login message in Khmer
      router.push("/admin-workflow");
    } catch (error: any) {
      console.error("Firebase Auth Error:", error.code, error.message);
      let errorMessage = "មានបញ្ហា! សូមព្យាយាមម្តងទៀត។"; // Generic error in Khmer

      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "អ៊ីមែលមិនត្រឹមត្រូវទេ។"; // Invalid email in Khmer
          break;
        case "auth/user-disabled":
          errorMessage = "គណនីនេះត្រូវបានបិទ។"; // User disabled in Khmer
          break;
        case "auth/user-not-found":
        case "auth/wrong-password":
          errorMessage = "អ៊ីមែល ឬ លេខសម្ងាត់មិនត្រឹមត្រូវទេ។"; // Wrong email/password in Khmer
          break;
        case "auth/invalid-credential":
            errorMessage = "អុះ! អ៊ីមែល ឬ លេខសម្ងាត់មិនត្រឹមត្រូវទេ។";
            break;
        case "auth/too-many-requests":
          errorMessage = "អ្នកបានព្យាយាមច្រើនដងពេក។ សូមព្យាយាមម្តងទៀតនៅពេលក្រោយ។"; // Too many requests in Khmer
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
          ចុះឈ្មោះចូល
        </CardTitle>
        <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest">
          Administrative Portal Login
        </p>
      </CardHeader>
      
      <CardContent className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">ឈ្មោះអ្នកប្រើប្រាស់ ឬ អ៊ីមែល</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="email" 
                required
                placeholder="បញ្ចូលអ៊ីមែលរបស់អ្នក..."
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700">លេខសម្ងាត់</label>
              <Link href="/forgot-password" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
                ភ្លេចលេខសម្ងាត់?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input 
                type="password" 
                required
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white outline-none transition-all placeholder:text-slate-400 font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                ចូលប្រើប្រាស់ <ArrowRight size={18} />
              </span>
            )}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-slate-500">
            មិនទាន់មានគណនី?{' '}
            <Link href="/signup" className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline">
              ចុះឈ្មោះ
            </Link>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
