"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Building2, 
  FileText, 
  Landmark, 
  ShieldCheck, 
  Users, 
  LayoutDashboard, 
  Map, 
  Home, 
  Search, 
  Bell, 
  Menu,
  ArrowLeft,
  Globe,
  Library,
  LogOut,
  Loader2
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { auth } from "@/lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.push("/login");
      } else {
        setIsCheckingAuth(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const navItems = [
    { icon: <LayoutDashboard size={20}/>, label: t.dashboard, href: "/" },
    { icon: <FileText size={20}/>, label: t.adminWorkflow, href: "/admin-workflow" },
    { icon: <Map size={20}/>, label: t.landConcessions, href: "/land-concessions" },
    { icon: <Home size={20}/>, label: t.housingDev, href: "/housing-dev" },
    { icon: <Landmark size={20}/>, label: t.housingFund, href: "/housing-fund" },
  ];

  const isHomePage = pathname === "/";

  if (isCheckingAuth) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50"suppressHydrationWarning={true}>
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }
  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* --- Sidebar --- */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900 text-white shrink-0 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-lg text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-bold text-[15px] leading-tight">អគ្គនាយកដ្ឋានលំនៅឋាន</h2>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-pointer group ${pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)) ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <span className={`${pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href)) ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'}`}>
                  {item.icon}
                </span>
                <span className="text-sm font-semibold">{item.label}</span>
              </div>
            </Link>
          ))}
          
          <div className="pt-8 px-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">{t.security}</p>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition-all group">
              <ShieldCheck size={20} className="text-slate-500 group-hover:text-emerald-400" />
              <span className="text-sm font-semibold">{t.compliance}</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer transition-all group">
              <Users size={20} className="text-slate-500" />
              <span className="text-sm font-semibold">{t.userRoles}</span>
            </div>
          </div>
        </nav>

        <div className="p-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-xl border border-slate-700">
            <div className="h-10 w-10 rounded-full bg-slate-600 flex items-center justify-center font-bold">RK</div>
            <div className="overflow-hidden flex-1">
              <p className="text-sm font-medium truncate">Ream Kesovanna</p>
              <p className="text-xs text-slate-400">System Admin</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all group font-bold"
          >
            <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
            <span>ចាកចេញ (Logout)</span>
          </button>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative">
        
        {/* --- Top Navigation --- */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-[#F0F4F8]/90 py-6 px-8 backdrop-blur-md shadow-sm">
          <div className="flex items-center gap-4 min-w-[200px]">
            {!isHomePage && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.back()}
                className="flex items-center gap-2 font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
              >
                <ArrowLeft size={18} />
                ត្រឡប់ក្រោយ
              </Button>
            )}
            <Button variant="ghost" size="icon" className="lg:hidden hover:bg-slate-200/50" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              <Menu className="h-6 w-6" />
            </Button>
          </div>

          {/* Center Logo & Title */}
          <div className="flex flex-col items-center justify-center text-center">
             <div className="flex justify-center mb-3">
               <img 
                 src="/MLMUPC_Logo_Official.jpg" 
                 alt="MLMUPC Logo" 
                 className="h-16 w-16 object-contain drop-shadow-sm"
                 onError={(e) => {
                   (e.target as HTMLImageElement).style.display = 'none';
                 }}
               />
             </div>
             <h1 className="text-xl font-bold text-slate-800 tracking-tight leading-none uppercase">
                ក្រសួងរៀបចំដែនដី នគរូបនីយកម្ម និងសំណង់
             </h1>
          </div>

          <div className="flex items-center gap-4 min-w-[200px] justify-end">
            <Button 
              variant="outline" 
              size="sm"
              className="font-bold border-2 border-slate-200 hover:border-emerald-500 rounded-full px-4 h-9 bg-white"
              onClick={() => setLang(lang === "EN" ? "KH" : "EN")}
            >
              <Globe className="mr-2 h-4 w-4" />
              {lang === "EN" ? "KH" : "EN"}
            </Button>

            <div className="relative cursor-pointer bg-white p-2 rounded-full border border-slate-200 hover:bg-slate-100 transition-colors shadow-sm">
              <Bell className="h-5 w-5 text-slate-600" />
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] text-white font-black border-2 border-white">
                12
              </span>
            </div>
          </div>
        </header>

        {/* --- Render Children --- */}
        <div className="flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
