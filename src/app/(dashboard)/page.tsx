"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  FileText, 
  Landmark, 
  Map, 
  Home, 
  ArrowRight,
  ClipboardList,
  Compass,
  CreditCard,
  Layers,
  Building
} from "lucide-react";
import { collection, getCountFromServer } from "firebase/firestore";
import { db } from "@/lib/firebase"; // Import db from your firebase.ts
import { useRouter } from "next/navigation"; // Assuming useRouter is needed for future navigation

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/LanguageContext";

export default function DashboardPage() {
  const { t } = useLanguage();
  const router = useRouter(); // Initialize useRouter

  const [temporaryConstructionCount, setTemporaryConstructionCount] = useState(0);
  const [departmentDocumentsCount, setDepartmentDocumentsCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const temporaryConstructionCollection = collection(db, "temporaryConstruction");
        const departmentDocumentsCollection = collection(db, "departmentDocuments");

        const temporaryConstructionSnapshot = await getCountFromServer(temporaryConstructionCollection);
        const departmentDocumentsSnapshot = await getCountFromServer(departmentDocumentsCollection);

        setTemporaryConstructionCount(temporaryConstructionSnapshot.data().count);
        setDepartmentDocumentsCount(departmentDocumentsSnapshot.data().count);
      } catch (error) {
        console.error("Error fetching document counts:", error);
      }
    };

    fetchCounts();
  }, []);

  const menuItems = [
    {
      title: "នាយកដ្ឋានផែនការនិងទិន្នន័យលំនៅឋាន",
      subtitle: "Housing Planning & Data",
      icon: <ClipboardList size={32} />,
      href: "/admin-workflow",
      color: "blue"
    },
    {
      title: "នាយកដ្ឋានបច្ចេកទេសអភិវឌ្ឍលំនៅឋាន",
      subtitle: "Housing Tech Dev",
      icon: <Layers size={32} />,
      href: "/housing-dev",
      color: "emerald"
    },
    {
      title: "នាយកដ្ឋានមូលនិធិនិងឥណទានលំនៅឋាន",
      subtitle: "Housing Fund & Credit",
      icon: <CreditCard size={32} />,
      href: "/housing-fund",
      color: "amber"
    },
    {
      title: "នាយកដ្ឋានសម្បទានដីសម្រាប់សង្គមនិងសេដ្ឋកិច្ច",
      subtitle: "Land Concession Socio-Econ",
      icon: <Compass size={32} />,
      href: "/land-concessions",
      color: "indigo"
    },
    {
      title: "គណៈកម្មាធិការសម្បទានដីសង្គមកិច្ចថ្នាក់ជាតិ",
      subtitle: "National Land Concession Committee",
      icon: <Building size={32} />,
      href: "/land-concessions", // Using same root for now
      color: "rose"
    }
  ];

  return (
    <div className="p-8 space-y-12 bg-slate-50/30 min-h-full">
      
      {/* Welcome Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          សូមស្វាគមន៍មកកាន់ប្រព័ន្ធគ្រប់គ្រងឌីជីថល
        </h2>
        <p className="text-slate-500 font-medium max-w-2xl mx-auto">
          សូមជ្រើសរើសអង្គភាព ឬនាយកដ្ឋានដែលអ្នកចង់គ្រប់គ្រង ដើម្បីបន្តកិច្ចការងាររដ្ឋបាល។
        </p>
      </div>

      {/* --- Menu Cards Grid --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {menuItems.map((item, index) => (
          <MenuCard key={index} {...item} />
        ))}
      </div>

      {/* Stats Overview Shortcut */}
      <div className="pt-8 border-t border-slate-200">
         <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
               <div className="bg-emerald-100 p-4 rounded-2xl text-emerald-600">
                  <FileText size={32} />
               </div>
               <div>
                  <h3 className="text-xl font-bold text-slate-800">របាយការណ៍សង្ខេបប្រចាំថ្ងៃ</h3>
                  <p className="text-slate-500 text-sm font-medium">ពិនិត្យមើលស្ថិតិ និងវឌ្ឍនភាពការងារសរុបក្នុងប្រព័ន្ធ។</p>
                  <div className="flex gap-4 mt-2 text-sm font-medium text-slate-600">
                      <span>ឯកសារសំណង់បណ្ដោះអាសន្ន: {temporaryConstructionCount}</span>
                      <span>ឯកសារនាយកដ្ឋាន: {departmentDocumentsCount}</span>
                  </div>
               </div>
            </div>
            <Link href="/admin-workflow">
               <button className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-slate-200 flex items-center gap-2 group">
                  មើលរបាយការណ៍
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
               </button>
            </Link>
         </div>
      </div>

      <div className="pt-12 text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        Official Digital Management Portal &copy; {new Date().getFullYear()}
      </div>
    </div>
  );
}

interface MenuCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  href: string;
  color: 'blue' | 'emerald' | 'amber' | 'indigo' | 'rose';
}

function MenuCard({ title, subtitle, icon, href, color }: MenuCardProps) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-300 shadow-blue-100/50',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:border-emerald-300 shadow-emerald-100/50',
    amber: 'bg-amber-50 text-amber-600 border-amber-100 hover:border-amber-300 shadow-amber-100/50',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:border-indigo-300 shadow-indigo-100/50',
    rose: 'bg-rose-50 text-rose-600 border-rose-100 hover:border-rose-300 shadow-rose-100/50',
  };

  return (
    <Link href={href} className="group">
      <Card className={`h-full border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 rounded-[2rem] overflow-hidden ${colorMap[color]}`}>
        <CardHeader className="pt-8 pb-4 flex flex-col items-center text-center">
          <div className="p-5 bg-white rounded-2xl shadow-sm mb-6 group-hover:scale-110 transition-transform duration-300">
            {React.cloneElement(icon as React.ReactElement, { className: "w-10 h-10" })}
          </div>
          <CardTitle className="text-lg font-black leading-tight text-slate-800 px-4 group-hover:text-slate-900 transition-colors">
            {title}
          </CardTitle>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">
            {subtitle}
          </p>
        </CardHeader>
        <CardContent className="pb-8 flex justify-center">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-all duration-300">
            <ArrowRight size={18} />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
