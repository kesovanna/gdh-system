"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FileText, 
  Home, 
  Activity, 
  ArrowRight, 
  Library,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  Loader2
} from "lucide-react";
import { db } from '@/lib/firebase';
import { collection, getCountFromServer } from 'firebase/firestore';

export default function AdminWorkflowDashboard() {
  const [tempCount, setTempCount] = useState<number | string>('...');
  const [docCount, setDocCount] = useState<number | string>('...');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      try {
        const tempColl = collection(db, "temporaryConstruction");
        const docColl = collection(db, "departmentDocuments");

        // Fetch counts individually to handle potential missing collections independently
        const fetchTemp = getCountFromServer(tempColl)
          .then(snap => setTempCount(snap.data().count))
          .catch(err => {
            console.warn("temporaryConstruction collection might not exist:", err);
            setTempCount(0);
          });

        const fetchDoc = getCountFromServer(docColl)
          .then(snap => setDocCount(snap.data().count))
          .catch(err => {
            console.warn("departmentDocuments collection might not exist:", err);
            setDocCount(0);
          });

        await Promise.all([fetchTemp, fetchDoc]);
      } catch (error) {
        console.error("General error fetching Firestore counts:", error);
        setTempCount(0);
        setDocCount(0);
      } finally {
        setIsLoading(false);
      }
    }

    fetchCounts();
  }, []);

  return (
    <div className="p-8 space-y-8 bg-slate-50/50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            ទិដ្ឋភាពទូទៅនៃប្រព័ន្ធគ្រប់គ្រងរដ្ឋបាល
          </h1>
          <p className="text-slate-500 mt-1 text-sm font-medium">
            Administrative Workflow Management System - Dashboard Overview
          </p>
        </div>
      </div>

      {/* Primary Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Module: Temporary Construction */}
        <Link href="/admin-workflow/temp-construction" className="group">
          <Card className="hover:shadow-2xl transition-all border-blue-100 bg-white h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Home size={120} />
            </div>
            <CardHeader className="pb-2">
              <div className="p-3 bg-blue-50 rounded-2xl w-fit text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Home size={28} />
              </div>
              <CardTitle className="text-xl font-bold text-slate-800">
                ការគ្រប់គ្រងសំណង់បណ្តោះអាសន្ន
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                ចុះបញ្ជី និងគ្រប់គ្រងព័ត៌មានលម្អិតអំពីសំណង់បណ្តោះអាសន្ន សមាជិកគ្រួសារ និងស្ថានភាពកាន់កាប់ដីធ្លី។
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-blue-600">{tempCount}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Cases</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-bold text-blue-600">
                  ចូលទៅកាន់មុខងារ <ArrowRight size={16} />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Module: Document Library */}
        <Link href="/admin-workflow/document-library" className="group">
          <Card className="hover:shadow-2xl transition-all border-amber-100 bg-white h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Library size={120} />
            </div>
            <CardHeader className="pb-2">
              <div className="p-3 bg-amber-50 rounded-2xl w-fit text-amber-600 mb-4 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Library size={28} />
              </div>
              <CardTitle className="text-xl font-bold text-slate-800">
                បណ្ណាល័យឯកសាររដ្ឋបាល
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                មជ្ឈមណ្ឌលផ្ទុកឯកសារឌីជីថល សេចក្តីជូនដំណឹង និងលិខិតបទដ្ឋានគតិយុត្តផ្សេងៗរបស់អគ្គនាយកដ្ឋាន។
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-amber-600">{docCount}</span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Files</span>
                </div>
                <div className="flex items-center gap-1 text-sm font-bold text-amber-600">
                  ចូលទៅបណ្ណាល័យ <ArrowRight size={16} />
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Secondary Tools & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Search Shortcut */}
        <Link href="/admin-workflow/search" className="lg:col-span-1">
          <Card className="bg-slate-900 text-white border-none hover:bg-slate-800 transition-colors h-full">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="bg-white/10 p-3 rounded-xl w-fit mb-4">
                <FileSearch size={24} className="text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-2">ប្រព័ន្ធស្វែងរកទិន្នន័យ</h3>
                <p className="text-xs text-slate-400">ស្វែងរកតាមកាលបរិច្ឆេទ ឈ្មោះ និងលេខកូដផ្ទះ</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Status Tracker */}
        <Card className="lg:col-span-2 border-none shadow-sm bg-white">
          <CardHeader className="pb-0">
            <CardTitle className="text-md font-bold text-slate-800 flex items-center gap-2">
              <Activity className="text-indigo-500" size={18} />
              ស្ថានភាពចរន្តការឯកសារ
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 p-2 rounded-xl text-amber-600"><Clock size={16} /></div>
                  <span className="text-sm font-bold text-slate-600">Pending</span>
                </div>
                <span className="text-xl font-black text-amber-600">0</span>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-xl text-emerald-600"><CheckCircle2 size={16} /></div>
                  <span className="text-sm font-bold text-slate-600">Approved</span>
                </div>
                <span className="text-xl font-black text-emerald-600">0</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
