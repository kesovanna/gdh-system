'use client'

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, CheckCircle2, XCircle, FileIcon, Search, UploadCloud, Loader2, Play, RotateCcw, ArrowLeftRight } from 'lucide-react';

interface DocumentLibraryDemoProps {
  onClose: () => void;
}

type DemoStep =
  | 'idle'
  | 'showing-error'
  | 'clearing-error'
  | 'prepopulating'
  | 'mouse-hover'
  | 'button-click'
  | 'saving'
  | 'flying'
  | 'success'
  | 'resetting'
  | 'completed';

export default function DocumentLibraryDemo({ onClose }: DocumentLibraryDemoProps) {
  const [demoStep, setDemoStep] = useState<DemoStep>('idle');
  const [isErrorVisible, setIsErrorVisible] = useState(true);
  const [formData, setFormData] = useState({ title: '', documentNumber: '' });
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  // Custom states for simulated interface
  const [isCursorVisible, setIsCursorVisible] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: '85%', y: '80%' });
  const [filesCounter, setFilesCounter] = useState(0);
  const [documents, setDocuments] = useState<any[]>([
    {
      id: 'doc-01',
      title: 'ឯកសារមន្ត្រីការ ០១ (លិខិតអនុញ្ញាតសាងសង់ផ្លូវការ)',
      documentNumber: '១០៨ អលវ.សជណ',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000 * 2), // 2 days ago
      fileUrl: 'existing-doc-01.pdf',
    },
    {
      id: 'doc-02',
      title: 'ឯកសារមន្ត្រីការ ០២ (សេចក្តីជូនដំណឹងស្តីពីការរៀបចំដែនដី)',
      documentNumber: '២២៤ អលវ.សជណ',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000 * 5), // 5 days ago
      fileUrl: 'existing-doc-02.pdf',
    }
  ]);
  const [isNewDocInserted, setIsNewDocInserted] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Auto start demo when mounted
  useEffect(() => {
    startDemoAnimation();
  }, []);

  const startDemoAnimation = () => {
    // Reset all states
    setDemoStep('showing-error');
    setIsErrorVisible(true);
    setFormData({ title: '', documentNumber: '' });
    setFile(null);
    setIsUploading(false);
    setIsCursorVisible(false);
    setCursorPosition({ x: '85%', y: '80%' });
    setFilesCounter(0);
    setIsNewDocInserted(false);
    setShowSuccessToast(false);

    // Timeline execution
    // 1. Prepopulate form while showing error
    setTimeout(() => {
      setDemoStep('prepopulating');
      setFormData({ title: 'ឯកសារសាកល្បង01', documentNumber: '1608260659691' });
      setFile({ name: 'Test01.pdf', size: '1.20' });
    }, 1200);

    // 2. Clear error message
    setTimeout(() => {
      setDemoStep('clearing-error');
    }, 3200);

    // 3. Remove error element from layout and prepare mouse hover
    setTimeout(() => {
      setIsErrorVisible(false);
      setDemoStep('mouse-hover');
      setIsCursorVisible(true);
    }, 3800);

    // 4. Gliding pointer to button (triggered in parallel with rendering)
    setTimeout(() => {
      // Move cursor to "Save Official Document" button coordinates
      // These coordinates are set relative to the relative container
      setCursorPosition({ x: '24%', y: '78%' });
    }, 4000);

    // 5. Trigger click animation when cursor arrives
    setTimeout(() => {
      setDemoStep('button-click');
    }, 5500);

    // 6. Enter saving state, hide cursor, rotate button gear
    setTimeout(() => {
      setDemoStep('saving');
      setIsCursorVisible(false);
      setIsUploading(true);
    }, 6200);

    // 7. Detach file and start flying PDF packet across screen
    setTimeout(() => {
      setDemoStep('flying');
    }, 7500);

    // 8. Hit destination: show success toast, slide in new card, tick counter
    setTimeout(() => {
      setDemoStep('success');
      setShowSuccessToast(true);
      setIsNewDocInserted(true);
      setFilesCounter(1); // Smooth transition from 0 to 1
      setIsUploading(false);
      
      // Append new document to mock list state
      const newDoc = {
        id: 'doc-new',
        title: 'ឯកសារសាកល្បង01',
        documentNumber: '1608260659691',
        createdAt: new Date(),
        fileUrl: 'Test01.pdf'
      };
      setDocuments(prev => [newDoc, ...prev]);
    }, 9100);

    // 9. Reset left form fields to empty placeholders, remove Test01.pdf
    setTimeout(() => {
      setDemoStep('resetting');
      setFormData({ title: '', documentNumber: '' });
      setFile(null);
    }, 11200);

    // 10. Completed state
    setTimeout(() => {
      setDemoStep('completed');
    }, 12500);
  };

  return (
    <div className="relative w-full border border-amber-200 rounded-3xl bg-slate-50/50 p-6 overflow-hidden shadow-2xl min-h-[750px] transition-all duration-500 select-none">
      
      {/* CSS Stylesheet Injector for Premium Custom Animations */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes slideUpFadeOut {
          0% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-30px); height: 0; margin-bottom: 0; padding: 0; border: none; }
        }
        @keyframes buttonRipple {
          0% { box-shadow: 0 0 0 0 rgba(217, 119, 6, 0.7); }
          100% { box-shadow: 0 0 0 24px rgba(217, 119, 6, 0); }
        }
        @keyframes flyPdfPath {
          0% {
            left: 20%;
            top: 60%;
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
          30% {
            left: 38%;
            top: 25%;
            transform: scale(1.35) rotate(18deg);
            opacity: 1;
            filter: drop-shadow(0 15px 25px rgba(16, 185, 129, 0.5));
          }
          70% {
            left: 58%;
            top: 15%;
            transform: scale(1.15) rotate(-12deg);
            opacity: 0.95;
            filter: drop-shadow(0 10px 20px rgba(245, 158, 11, 0.4));
          }
          100% {
            left: 68%;
            top: 23%;
            transform: scale(0.8) rotate(0deg);
            opacity: 0;
            filter: drop-shadow(0 2px 4px rgba(16, 185, 129, 0.1));
          }
        }
        @keyframes successToastGlow {
          0% { opacity: 0; transform: translate(-50%, -20px) scale(0.9); }
          15% { opacity: 1; transform: translate(-50%, 0) scale(1); }
          85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -15px) scale(0.95); }
        }
        @keyframes slideInCard {
          0% {
            opacity: 0;
            transform: translateY(-40px) scale(0.92);
            max-height: 0;
            margin-bottom: 0;
            padding: 0;
            border-color: rgba(245, 158, 11, 0.5);
            background-color: rgba(254, 243, 199, 0.5);
          }
          30% {
            opacity: 1;
            max-height: 180px;
            margin-bottom: 1rem;
            padding: 1.25rem;
            border-color: rgba(245, 158, 11, 0.8);
            background-color: rgba(254, 243, 199, 0.2);
          }
          100% {
            opacity: 1;
            max-height: 180px;
            margin-bottom: 1rem;
            padding: 1.25rem;
            border-color: rgba(241, 245, 249, 1);
            background-color: rgba(255, 255, 255, 1);
          }
        }
        @keyframes counterPulse {
          0% { transform: scale(1); background-color: rgba(254, 243, 199, 0.3); }
          50% { transform: scale(1.4); background-color: rgba(251, 191, 36, 0.4); color: #d97706; box-shadow: 0 0 15px rgba(245,158,11,0.5); }
          100% { transform: scale(1); background-color: rgba(254, 243, 199, 0.3); }
        }
        @keyframes particleDrift1 {
          0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
          100% { transform: translate(-45px, -55px) scale(0.2); opacity: 0; }
        }
        @keyframes particleDrift2 {
          0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
          100% { transform: translate(55px, -30px) scale(0.2); opacity: 0; }
        }
        @keyframes particleDrift3 {
          0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
          100% { transform: translate(35px, 45px) scale(0.2); opacity: 0; }
        }
        @keyframes particleDrift4 {
          0% { transform: translate(0, 0) scale(1); opacity: 0.9; }
          100% { transform: translate(-40px, 35px) scale(0.2); opacity: 0; }
        }
        @keyframes buttonPulseGlow {
          0% { box-shadow: 0 4px 14px 0 rgba(217, 119, 6, 0.4); }
          50% { box-shadow: 0 4px 25px 8px rgba(217, 119, 6, 0.7); }
          100% { box-shadow: 0 4px 14px 0 rgba(217, 119, 6, 0.4); }
        }
      ` }} />

      {/* Control / Info Bar at the top */}
      <div className="flex items-center justify-between bg-white border border-amber-200/60 p-4 rounded-2xl mb-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
          <div>
            <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
              <span>សាកល្បងដំណើរការគំនូរជីវចលលំដាប់ខ្ពស់ (Premium Animation Demo)</span>
            </h4>
            <p className="text-[10px] text-slate-500 font-medium">
              បង្ហាញលំហូរការងាររៀបចំ និងរក្សាទុកឯកសារផ្លូវការជាមួយបែបផែន Premium Motion Graphics
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={startDemoAnimation}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl text-xs font-bold transition-all border border-amber-200"
          >
            <RotateCcw size={14} />
            លេងឡើងវិញ (Replay)
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all border border-slate-200"
          >
            បិទគំរូ (Exit Demo)
          </button>
        </div>
      </div>

      {/* Main Sandbox Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">

        {/* --- Left Form Column --- */}
        <div className="lg:col-span-1">
          <Card className={`shadow-md border-amber-100 h-fit sticky top-6 bg-white transition-all duration-300 ${
            demoStep === 'button-click' ? 'scale-[0.98]' : ''
          }`}>
            <CardHeader className="bg-amber-50/50 border-b border-amber-100 py-4">
              <CardTitle className="text-md font-bold text-amber-900 flex items-center gap-2">
                <UploadCloud size={20} />
                បញ្ជូលឯកសារទៅក្នុងប្រព័ន្ធ (គំរូ)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              
              {/* Red Error Message (Initially Visible, then Clears) */}
              {isErrorVisible && (
                <div className={`p-4 mb-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-3 shadow-sm transition-all ${
                  demoStep === 'clearing-error' ? 'animate-[slideUpFadeOut_0.6s_ease-in-out_forwards]' : ''
                }`}>
                  <XCircle className="text-rose-500 shrink-0 mt-0.5" size={18} />
                  <div className="flex-1 text-xs">
                    <p className="font-bold text-rose-900">បរាជ័យក្នុងការរក្សាទុកឯកសារ (System Error)</p>
                    <p className="text-[10px] text-rose-600 mt-0.5 leading-relaxed">
                      មិនអាចភ្ជាប់ទៅកាន់ប្រព័ន្ធទិន្នន័យដើម្បីរក្សាទុកឯកសារផ្លូវការ។ សូមព្យាយាមម្តងទៀត។
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-5">
                {/* Title field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">ចំណងជើងឯកសារ *</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.title}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 outline-none bg-slate-50 transition-all font-medium text-slate-800"
                    placeholder="ឧ. សេចក្តីជូនដំណឹងស្តីពី..."
                  />
                </div>
                
                {/* Document code / number field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">លេខឯកសារ (បើមាន)</label>
                  <input
                    type="text"
                    readOnly
                    value={formData.documentNumber}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 outline-none bg-slate-50 transition-all font-medium text-slate-800"
                    placeholder="ឧ. ១២៣ អលវ.សជណ"
                  />
                </div>
                
                {/* File Attachment field */}
                <div className="space-y-1.5 pb-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">ឯកសារភ្ជាប់ *</label>
                  
                  {!file ? (
                    <div className="relative mt-2">
                      <div className="flex flex-col items-center justify-center w-full py-8 border-2 border-dashed border-amber-200 rounded-2xl bg-amber-50/50">
                        <UploadCloud size={32} className="text-amber-500 mb-2" />
                        <span className="text-sm font-bold text-amber-700">ចុចដើម្បីជ្រើសរើសឯកសារ</span>
                        <span className="text-[10px] text-amber-500 font-medium mt-1">អនុញ្ញាតទំហំធំរហូតដល់ 1GB</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl mt-2 transition-all duration-300">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <CheckCircle2 className="text-emerald-500 shrink-0" size={20} />
                        <div>
                          <p className="text-xs font-bold text-emerald-800 truncate">{file.name}</p>
                          <p className="text-[10px] text-emerald-600">{file.size} MB</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Button */}
                <Button 
                  disabled={demoStep === 'saving' || demoStep === 'flying' || (!file && demoStep !== 'idle')}
                  className={`w-full text-white font-bold py-6 rounded-xl mt-4 text-sm transition-all ${
                    demoStep === 'button-click' 
                      ? 'bg-amber-700 scale-95 animate-[buttonPulseGlow_1.5s_infinite]' 
                      : demoStep === 'saving' || demoStep === 'flying'
                      ? 'bg-amber-600 shadow-md'
                      : file
                      ? 'bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-200'
                      : 'bg-slate-300 shadow-none'
                  }`}
                >
                  {demoStep === 'saving' || demoStep === 'flying' ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="animate-spin" size={18} />
                      កំពុងរក្សាទុក...
                    </span>
                  ) : 'រក្សាទុកឯកសារមន្ត្រីការ'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* --- Right Column: Document List --- */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header & Counter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between px-2 gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <div className="bg-amber-100 p-2 rounded-lg text-amber-600">
                <FileIcon size={20} />
              </div>
              បណ្ណាល័យឯកសារ (គំរូសាកល្បង)
            </h2>

            {/* Custom counter required by prompt: "0 FILES" to "1 FILES" */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">បន្ថែមថ្មី:</span>
              <div className={`px-3 py-1 rounded-full font-black text-xs border border-amber-200/50 text-amber-700 transition-all ${
                demoStep === 'success' || demoStep === 'resetting' || demoStep === 'completed'
                  ? 'animate-[counterPulse_1.5s_ease-out_forwards]' 
                  : 'bg-amber-50/50'
              }`}>
                {filesCounter} FILES
              </div>
            </div>
          </div>

          {/* Search bar mock */}
          <div className="relative w-full md:w-1/2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input 
              type="text" 
              readOnly
              placeholder="ស្វែងរកចំណងជើង ឬលេខឯកសារ..."
              className="w-full pl-11 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none font-medium text-slate-400"
            />
          </div>

          {/* Document list grid containing the 2 existing ones + 1 sliding in */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
            {documents.map((doc, idx) => {
              const isNewCard = doc.id === 'doc-new';
              return (
                <Card 
                  key={doc.id} 
                  className={`border-slate-100 rounded-2xl overflow-hidden bg-white transition-all duration-500 ${
                    isNewCard 
                      ? 'animate-[slideInCard_1.5s_cubic-bezier(0.25,0.8,0.25,1)_forwards] border-amber-300' 
                      : 'hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  <CardContent className="p-5 flex gap-4 items-start">
                    <div className="p-3.5 rounded-xl bg-slate-50 text-slate-400 shadow-sm">
                      <FileText className="w-7 h-7 text-amber-600" />
                    </div>
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <h3 className="font-bold text-slate-800 line-clamp-2 leading-tight text-sm">
                        {doc.title}
                      </h3>
                      {doc.documentNumber && (
                        <div className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold tracking-widest uppercase">
                          {doc.documentNumber}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-3 mt-auto border-t border-slate-50">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {doc.createdAt.toLocaleDateString('km-KH', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-xs font-bold text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-md">
                          មើលឯកសារ <ArrowUpRightIcon />
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

        </div>

      </div>

      {/* --- Overlay Elements Orchestrated by Animation Timeline --- */}

      {/* Virtual Cursor */}
      {isCursorVisible && (
        <div 
          className="absolute pointer-events-none z-50 transition-all ease-out duration-[1500ms]"
          style={{
            left: cursorPosition.x,
            top: cursorPosition.y,
            transform: 'translate(-4px, -4px)',
          }}
        >
          <div className="relative">
            {/* High-fidelity OS pointer */}
            <svg className="w-8 h-8 text-amber-600 drop-shadow-[0_2px_10px_rgba(217,119,6,0.5)]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4.5 3V19L9.2 14.3L14.7 21L17.7 18.5L12.3 12L17.5 12L4.5 3Z" stroke="white" strokeWidth="1.5" strokeLinejoin="miter" />
            </svg>
            
            {/* Red Clicking Ripple Indicator */}
            {demoStep === 'button-click' && (
              <div className="absolute -left-1 -top-1 w-10 h-10 border-2 border-amber-500 rounded-full animate-[buttonRipple_0.8s_ease-out_infinite]" />
            )}
          </div>
        </div>
      )}

      {/* Flying PDF Packets and Particle Trail */}
      {demoStep === 'flying' && (
        <>
          {/* Flying PDF icon container */}
          <div className="absolute z-50 animate-[flyPdfPath_1.6s_cubic-bezier(0.25,0.8,0.25,1)_forwards] pointer-events-none flex flex-col items-center">
            <div className="p-4 rounded-2xl bg-emerald-500 text-white shadow-2xl relative border border-emerald-400">
              <FileText size={36} />
              {/* Pulsing halo around flying icon */}
              <div className="absolute inset-0 rounded-2xl bg-emerald-400 blur-lg opacity-60 -z-10 animate-ping" />
            </div>
            <span className="text-[10px] font-black text-emerald-800 bg-white border border-emerald-200 px-2 py-0.5 rounded shadow-md mt-1.5 uppercase tracking-wide">
              Test01.pdf
            </span>
          </div>

          {/* Cloud of floating particles centered around flypath */}
          <div className="absolute z-40 animate-[flyPdfPath_1.6s_cubic-bezier(0.25,0.8,0.25,1)_forwards] pointer-events-none">
            {/* Particle Drift Cloud */}
            <div className="absolute w-2.5 h-2.5 rounded-full bg-amber-400 shadow-md animate-[particleDrift1_1.2s_ease-out_infinite]" style={{ left: '15px', top: '-15px' }} />
            <div className="absolute w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-md animate-[particleDrift2_1.5s_ease-out_infinite]" style={{ left: '-25px', top: '10px' }} />
            <div className="absolute w-2 h-2 rounded-full bg-amber-300 shadow-md animate-[particleDrift3_0.9s_ease-out_infinite]" style={{ left: '30px', top: '25px' }} />
            <div className="absolute w-3 h-3 rounded-full bg-emerald-300 shadow-md animate-[particleDrift4_1.3s_ease-out_infinite]" style={{ left: '-15px', top: '-25px' }} />
          </div>
        </>
      )}

      {/* Brief Elegant Fading "ជោគជ័យ!" (Success!) Notification above form */}
      {showSuccessToast && (
        <div className="absolute top-[20%] left-1/2 -translate-x-1/2 z-50 animate-[successToastGlow_2.2s_ease-in-out_forwards] pointer-events-none">
          <div className="bg-emerald-500 text-white px-8 py-3.5 rounded-2xl shadow-2xl border border-emerald-400 flex items-center gap-3">
            <CheckCircle2 size={24} className="text-white shrink-0 animate-bounce" />
            <div>
              <p className="font-black text-sm tracking-wide">ជោគជ័យ!</p>
              <p className="text-[10px] text-emerald-100 mt-0.5 font-medium">បន្ថែមឯកសារបានជោគជ័យទៅក្នុងបណ្ណាល័យ</p>
            </div>
          </div>
        </div>
      )}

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
