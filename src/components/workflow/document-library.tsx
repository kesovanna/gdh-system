'use client'

import React, { useState, useTransition, useEffect } from 'react';
import { toast } from 'sonner';
import { addDepartmentDocument, searchDepartmentDocuments } from '@/app/actions/document-actions';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, CheckCircle2, XCircle, FileIcon, Search, UploadCloud, Loader2, Sparkles, Edit, Trash2 } from 'lucide-react';
import DocumentLibraryDemo from './document-library-demo';

import { storage, db } from "@/lib/firebase"; 
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { collection, addDoc, doc, deleteDoc, updateDoc, Timestamp } from "firebase/firestore";

export type DepartmentDoc = {
  id: string;
  title: string;
  documentNumber: string | null;
  fileUrl: string;
  createdAt: Date;
  uploader?: { name: string | null };
};

interface DocumentLibraryProps {
  initialDocs: DepartmentDoc[];
  currentUserId: string;
}

export default function DocumentLibrary({ initialDocs, currentUserId }: DocumentLibraryProps) {
  const [mounted, setMounted] = useState(false);
  const [docs, setDocs] = useState(initialDocs);
  const [isPending, startTransition] = useTransition();
  const [isSearching, startSearch] = useTransition();
  
  // Form States
  const [formData, setFormData] = useState({ title: '', documentNumber: '' });
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  
  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // --- Search ---
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    
    startSearch(async () => {
      if (term.trim() === '') {
        setDocs(initialDocs);
      } else {
        const result = await searchDepartmentDocuments(term);
        if (result.success) {
          setDocs(result.data as any);
        }
      }
    });
  };

  // --- Add & Edit Logic ---
  const handleAddOrEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || (!file && !editingId)) {
      toast.error('សូមបំពេញព័ត៌មានចាំបាច់ និងជ្រើសរើសឯកសារ');
      return;
    }

    setIsUploading(true);

    try {
      let finalFileUrl = "";

      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `documents/${fileName}`;

        const storageRef = ref(storage, filePath);
        const uploadTask = uploadBytesResumable(storageRef, file);

        finalFileUrl = await new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log(`[DEBUG] Uploading: ${progress.toFixed(2)}%`);
            },
            (error) => {
              console.error('[FIREBASE STORAGE ERROR]:', error);
              reject(error);
            },
            async () => {
              const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadURL);
            }
          );
        });
      }

      if (editingId) {
        // --- ដំណើរការកែប្រែ (EDIT) ---
        const updateData: any = {
          title: formData.title,
          documentNumber: formData.documentNumber,
        };
        
        if (finalFileUrl) updateData.fileUrl = finalFileUrl;

        await updateDoc(doc(db, "departmentDocuments", editingId), updateData);

        setDocs(prev => prev.map(d => d.id === editingId ? { ...d, ...updateData } : d));
        toast.success('កែប្រែឯកសារបានជោគជ័យ');
        setEditingId(null);

      } else {
        // --- ដំណើរការបញ្ចូលថ្មី (ADD) ---
        const docRef = await addDoc(collection(db, "departmentDocuments"), {
          title: formData.title,
          documentNumber: formData.documentNumber,
          fileUrl: finalFileUrl,
          createdAt: Timestamp.now(),
          uploaderId: currentUserId
        });

        const newDoc = {
          id: docRef.id,
          title: formData.title,
          documentNumber: formData.documentNumber,
          fileUrl: finalFileUrl,
          createdAt: new Date(),
          uploader: { name: "Current User" } 
        };

        setDocs(prev => [newDoc, ...prev]);
        toast.success('បន្ថែមឯកសារបានជោគជ័យ');
      }

      setFormData({ title: '', documentNumber: '' });
      setFile(null);

    } catch (err: any) {
      console.error('[DEBUG] Process Exception:', err);
      toast.error(`បរាជ័យ: សូមព្យាយាមម្តងទៀត!`);
    } finally {
      setIsUploading(false);
    }
  };

  // --- Delete Logic ---
  const handleDelete = async (docId: string, fileUrl: string) => {
    const isConfirmed = window.confirm("តើអ្នកពិតជាចង់លុបឯកសារនេះមែនទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។");
    if (!isConfirmed) return;

    try {
      await deleteDoc(doc(db, "departmentDocuments", docId));

      if (fileUrl) {
        try {
          const fileRef = ref(storage, fileUrl);
          await deleteObject(fileRef);
        } catch (storageErr) {
          console.warn("ឯកសារនេះអាចត្រូវបានលុបរួចហើយនៅក្នុង Storage", storageErr);
        }
      }

      setDocs(prevDocs => prevDocs.filter(d => d.id !== docId));
      toast.success("លុបឯកសារបានជោគជ័យ!");
    } catch (error) {
      console.error("Error deleting:", error);
      toast.error("មានបញ្ហាក្នុងការលុបឯកសារ។");
    }
  };

  // --- Trigger Edit Logic (Updated with Auto-Scroll) ---
  const handleEditClick = (documentItem: DepartmentDoc) => {
    setEditingId(documentItem.id);
    setFormData({ 
      title: documentItem.title, 
      documentNumber: documentItem.documentNumber || '' 
    });
    setFile(null); 
    
    setTimeout(() => {
      const formElement = window.document.querySelector('form');
      if (formElement) {
        formElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
  };

  return (
    // Glassmorphism Premium Wrapper
    <div className="relative min-h-[85vh] p-4 lg:p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-50/80 via-purple-50/60 to-pink-50/40 overflow-hidden border border-white/60 shadow-2xl shadow-indigo-100/50">
      
      {/* Decorative Glowing Background Orbs */}
      <div className="absolute top-[-15%] left-[-10%] w-[50%] h-[50%] bg-purple-300/30 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-multiply"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[45%] h-[45%] bg-indigo-300/30 rounded-full blur-[100px] pointer-events-none -z-10 mix-blend-multiply"></div>
      <div className="absolute top-[30%] right-[20%] w-[30%] h-[30%] bg-pink-200/30 rounded-full blur-[90px] pointer-events-none -z-10 mix-blend-multiply"></div>

      {showDemo && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 md:p-8 animate-in fade-in duration-300">
          <div className="w-full max-w-7xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl shadow-indigo-900/50 border border-white/10">
            <DocumentLibraryDemo onClose={() => setShowDemo(false)} />
          </div>
        </div>
      )}

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12">
        {/* --- Upload / Edit Form (Glass Card) --- */}
        <Card className="lg:col-span-1 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/80 bg-white/60 backdrop-blur-2xl rounded-3xl h-fit sticky top-24 overflow-hidden transition-all duration-500">
          <CardHeader className={`${editingId ? 'bg-blue-50/40 border-blue-100/50' : 'bg-white/40 border-white/50'} border-b py-5 px-6 flex flex-row items-center justify-between`}>
            <CardTitle className={`text-base font-bold ${editingId ? 'text-blue-900' : 'text-slate-800'} flex items-center gap-2.5`}>
              {editingId ? <Edit size={22} className="text-blue-600" /> : <UploadCloud size={22} className="text-indigo-600" />}
              {editingId ? 'កែប្រែព័ត៌មានឯកសារ' : 'រក្សាទុកឯកសារមន្ត្រីការ'}
            </CardTitle>
            
            {!editingId && (
              <button 
                onClick={() => setShowDemo(true)}
                className="p-2 bg-white/80 text-indigo-600 rounded-xl hover:bg-indigo-600 hover:text-white transition-all group shadow-sm border border-indigo-50"
                title="មើលការបង្ហាញគំនូរជីវចល (Preview Animation)"
              >
                <Sparkles size={18} className="group-hover:animate-pulse" />
              </button>
            )}
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={handleAddOrEdit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">ចំណងជើងឯកសារ *</label>
                <input 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-5 py-3.5 text-sm rounded-2xl border border-white/60 outline-none focus:ring-2 focus:ring-indigo-400/50 transition-all bg-white/50 focus:bg-white/80 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] placeholder:text-slate-400"
                  placeholder="ឧ. ឯកសារសាកល្បង០១..."
                  disabled={isUploading}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Code (លេខឯកសារ)</label>
                <input 
                  value={formData.documentNumber}
                  onChange={e => setFormData({...formData, documentNumber: e.target.value})}
                  className="w-full px-5 py-3.5 text-sm rounded-2xl border border-white/60 outline-none focus:ring-2 focus:ring-indigo-400/50 transition-all bg-white/50 focus:bg-white/80 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] placeholder:text-slate-400"
                  placeholder="ឧ. 1608260659691"
                  disabled={isUploading}
                />
              </div>
              
              <div className="space-y-2 pb-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">
                  Thumbnail {editingId ? '(ដាក់ថ្មីបើចង់ផ្លាស់ប្តូរ)' : ''}
                </label>
                
                {!file ? (
                  <div className="relative mt-2">
                    <input 
                      type="file" 
                      id="file-upload"
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          setFile(e.target.files[0]);
                        }
                      }}
                    />
                    <label 
                      htmlFor="file-upload" 
                      className={`flex flex-col items-center justify-center w-full py-10 border-2 border-dashed ${editingId ? 'border-slate-200 bg-white/40 hover:bg-white/60' : 'border-indigo-200/60 bg-white/40 hover:bg-white/70'} rounded-[1.5rem] cursor-pointer transition-all group shadow-sm`}
                    >
                      <UploadCloud size={36} className={`${editingId ? 'text-slate-400' : 'text-indigo-400'} mb-3 group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-300`} />
                      <span className={`text-sm font-bold ${editingId ? 'text-slate-600' : 'text-indigo-900'}`}>
                        ចុចដើម្បីជ្រើសរើសឯកសារ
                      </span>
                      <span className={`text-[11px] ${editingId ? 'text-slate-400' : 'text-indigo-400'} font-medium mt-1.5`}>
                        អនុញ្ញាតទំហំធំរហូតដល់ 1GB
                      </span>
                    </label>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-4 bg-white/80 border border-emerald-100/50 rounded-[1.5rem] mt-2 shadow-sm backdrop-blur-md">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="p-2.5 bg-rose-50 rounded-xl text-rose-500">
                         <FileText size={24} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800 truncate">{file.name}</p>
                        <p className="text-[11px] font-medium text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB • Thumbnail</p>
                      </div>
                    </div>
                    {!isUploading && (
                      <button 
                        type="button"
                        onClick={() => setFile(null)}
                        className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-all bg-white p-2 rounded-full shadow-sm border border-slate-100"
                      >
                        <XCircle size={18} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 flex gap-3">
                {editingId && (
                  <Button 
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setFormData({ title: '', documentNumber: '' });
                      setFile(null);
                    }}
                    disabled={isUploading}
                    variant="outline"
                    className="w-full py-6.5 rounded-2xl font-bold text-slate-600 hover:bg-white border-white/80 shadow-sm"
                  >
                    បោះបង់
                  </Button>
                )}
                
                <Button 
                  type="submit" 
                  disabled={isUploading || isPending || (!file && !editingId)}
                  className={`w-full ${editingId ? 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-200' : 'bg-gradient-to-r from-[#2e3454] to-[#1e233a] hover:from-[#1e233a] hover:to-[#0f1222] shadow-[0_10px_20px_rgba(30,35,58,0.2)]'} text-white font-bold py-6.5 rounded-2xl disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none transition-all duration-300 text-sm flex items-center justify-center gap-2 border border-transparent`}
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      <span>កំពុងដំណើរការ...</span>
                    </>
                  ) : editingId ? 'រក្សាទុកការកែប្រែ' : 'រក្សាទុកឯកសារមន្ត្រីការ'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* --- Document List & Server-side Search --- */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            
            {/* Header with Glowing Counter */}
            <div className="flex items-center gap-6">
               <h2 className="text-2xl font-bold text-[#2e3454] flex items-center gap-3">
                 បណ្ណាល័យឯកសារ
               </h2>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto">
               {/* Glowing Files Counter */}
               <div className="flex items-center gap-2.5 px-5 py-2.5 bg-white/50 backdrop-blur-xl rounded-full border border-white/60 shadow-sm">
                 <span className="relative flex h-3 w-3">
                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                   <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span>
                 </span>
                 <span className="font-bold text-slate-800 text-sm tracking-wide">{docs.length} <span className="text-slate-500 font-medium">FILES</span></span>
               </div>

              {/* Search Bar */}
              <div className="relative w-full md:w-64">
                {isSearching ? (
                  <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-500 animate-spin" />
                ) : (
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                )}
                <input 
                  type="text" 
                  placeholder="ស្វែងរកឯកសារ..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="w-full pl-11 pr-4 py-3 text-sm bg-white/50 backdrop-blur-md border border-white/60 rounded-full focus:ring-2 focus:ring-indigo-400/50 outline-none transition-all placeholder:text-slate-400 font-medium shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
                />
              </div>
            </div>
          </div>

          {docs.length === 0 ? (
            <div className="bg-white/40 backdrop-blur-xl rounded-[2rem] border-2 border-dashed border-white/60 p-20 flex flex-col items-center justify-center text-center shadow-sm">
               <div className="bg-white/80 p-5 rounded-full mb-5 shadow-sm border border-white">
                 <Search size={36} className="text-indigo-300" />
               </div>
               <h3 className="text-indigo-950 font-bold text-xl mb-2">
                 {searchTerm ? 'មិនមានឯកសារដែលត្រូវនឹងការស្វែងរកនេះទេ' : 'ជោគជ័យ! ប្រព័ន្ធត្រៀមរួចរាល់'}
               </h3>
               <p className="text-slate-500 text-sm max-w-md">
                 {searchTerm ? 'សូមសាកល្បងពាក្យគន្លឹះផ្សេងទៀត។' : 'មិនទាន់មានឯកសារក្នុងបណ្ណាល័យឡើយ។ សូមប្រើទម្រង់ខាងឆ្វេងដើម្បីបញ្ជូលឯកសារដំបូងរបស់អ្នកចូលទៅកាន់ទីអវកាស 5TB។'}
               </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {docs.map(doc => (
                <Card key={doc.id} className="group bg-white/70 backdrop-blur-xl border border-white/60 rounded-3xl overflow-hidden hover:-translate-y-1.5 hover:shadow-[0_15px_35px_rgba(79,70,229,0.1)] transition-all duration-300">
                  <CardContent className="p-6 flex flex-col h-full">
                    
                    <div className="flex gap-4 items-start mb-4">
                      {/* PDF Icon mimicking the image style */}
                      <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-colors duration-300 shadow-sm border border-rose-100 group-hover:border-rose-500 flex items-center justify-center shrink-0">
                        {doc.fileUrl && doc.fileUrl.includes('.pdf') ? (
                          <FileText className="w-8 h-8" />
                        ) : (
                          <FileIcon className="w-8 h-8" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 line-clamp-2 leading-tight transition-colors text-base mb-1.5 group-hover:text-indigo-900">
                          {doc.title}
                        </h3>
                        {doc.documentNumber && (
                          <div className="text-[11px] font-semibold text-slate-500">
                            Code: <span className="text-slate-700">{doc.documentNumber}</span>
                          </div>
                        )}
                        <div className="text-[11px] font-medium text-slate-400 mt-0.5">
                          Date: {mounted ? new Date(doc.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-') : '--'}
                        </div>
                      </div>
                    </div>
                    
                    {/* --- Bottom Action Bar --- */}
                    <div className="flex items-center justify-end gap-2 pt-4 mt-auto border-t border-white/50">
                      <a 
                        href={doc.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        title="មើលឯកសារពេញ"
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 bg-indigo-50/80 hover:bg-indigo-100 px-3 py-2 rounded-xl transition-colors"
                      >
                        មើល <ArrowUpRightIcon />
                      </a>
                      
                      <button
                        onClick={() => handleEditClick(doc)}
                        className="p-2 text-blue-500 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100 rounded-xl transition-colors"
                        title="កែប្រែឯកសារ"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id, doc.fileUrl)}
                        className="p-2 text-rose-500 hover:text-rose-700 bg-rose-50/80 hover:bg-rose-100 rounded-xl transition-colors"
                        title="លុបឯកសារ"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  );
}