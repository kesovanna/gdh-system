"use client";

import React, { useState, useEffect } from 'react';
import DocumentLibrary from '@/components/workflow/document-library';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

export default function DocumentLibraryPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDocuments() {
      try {
        const q = query(collection(db, 'departmentDocuments'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const docsData = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
          };
        });
        setDocuments(docsData);
      } catch (error: any) {
        console.error("Error fetching documents:", error);
        // Handle permission denied or missing collection gracefully
        if (error.code === 'permission-denied' || error.message?.includes('Missing or insufficient permissions')) {
          setDocuments([]);
        } else {
          setDocuments([]);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchDocuments();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 space-y-12 bg-gray-50/30 min-h-screen">
      {/* Header Section */}
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          បណ្ណាល័យឯកសាររដ្ឋបាល
        </h1>
        <p className="text-gray-500 mt-2 font-medium">
          មជ្ឈមណ្ឌលរក្សាទុក និងគ្រប់គ្រងឯកសារឌីជីថល របស់អគ្គនាយកដ្ឋានលំនៅឋាន
        </p>
      </div>

      <section id="doc-library">
        <DocumentLibrary 
          initialDocs={documents} 
          currentUserId="admin-user-id" 
        />
      </section>

      <div className="pt-12 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">
        &copy; {new Date().getFullYear()} ក្រសួងរៀបចំដែនដី នគរូបនីយកម្ម និងសំណង់ - អគ្គនាយកដ្ឋានលំនៅឋាន
      </div>
    </div>
  );
}
