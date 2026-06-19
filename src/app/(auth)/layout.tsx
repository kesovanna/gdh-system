import React from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative font-sans">
      {/* Top Left Logo */}
      <div className="absolute top-6 left-8 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          <img 
            src="/MLMUPC_Logo_Official.jpg" 
            alt="MLMUPC Logo" 
            className="h-12 w-12 object-contain drop-shadow-sm"
          />
          <div className="hidden md:block">
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight uppercase">
              ក្រសួងរៀបចំដែនដី នគរូបនីយកម្ម<br/>និងសំណង់
            </h1>
          </div>
        </Link>
      </div>

      {/* Centered Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {children}
      </div>

      {/* Footer */}
      <div className="py-6 text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        Official Digital Management Portal &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
}
