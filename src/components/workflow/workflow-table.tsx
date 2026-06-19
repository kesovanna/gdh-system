'use client'

import React, { useState, useTransition } from 'react';
import { processWorkflowAction } from '@/app/actions/workflow-actions';

export type DocumentWithUploader = {
  id: string;
  titleKm: string;
  titleEn: string;
  type: string;
  status: string;
  createdAt: Date;
  uploader: { name: string | null };
};

export default function WorkflowTable({ initialDocs }: { initialDocs: DocumentWithUploader[] }) {
  const [documents, setDocuments] = useState(initialDocs);
  const [isPending, startTransition] = useTransition();
  const [comment, setComment] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // Top KPI calculations
  const stats = {
    pending: documents.filter(d => d.status === 'PENDING_REVIEW').length,
    approved: documents.filter(d => d.status === 'APPROVED').length,
    rejected: documents.filter(d => d.status === 'REJECTED').length,
  };

  const handleAction = async (docId: string, decision: 'APPROVED' | 'REJECTED') => {
    // Substitute with real session ID from auth context in production
    const reviewerId = "current-user-id"; 
    
    startTransition(async () => {
      const result = await processWorkflowAction(docId, reviewerId, decision, comment);
      
      if (result.success) {
        setDocuments(prev => prev.map(doc => 
          doc.id === docId ? { ...doc, status: decision } : doc
        ));
        setComment('');
        setSelectedDocId(null);
      } else {
        alert(result.message);
      }
    });
  };

  return (
    <div>
      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-amber-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-amber-500 uppercase tracking-wider">Pending Approvals</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{stats.pending}</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-50 text-amber-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-emerald-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-500 uppercase tracking-wider">Approved Items</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.approved}</p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-rose-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-rose-500 uppercase tracking-wider">Rejected Items</p>
            <p className="text-3xl font-bold text-rose-600 mt-1">{stats.rejected}</p>
          </div>
          <div className="p-3 rounded-lg bg-rose-50 text-rose-500">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/30">
          <h2 className="text-lg font-bold text-gray-800">បញ្ជីឯកសាររដ្ឋបាល (Administrative Pipeline)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-xs font-semibold uppercase text-gray-500 tracking-widest">
                <th className="px-6 py-4">Document Details</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Submitted By</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900 font-sans">{doc.titleKm}</div>
                    <div className="text-xs text-gray-400 font-medium">{doc.titleEn}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 text-[10px] font-black rounded-md bg-gray-100 text-gray-600 border border-gray-200">
                      {doc.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 font-medium">
                    {doc.uploader.name || 'Anonymous'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                      doc.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      doc.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        doc.status === 'APPROVED' ? 'bg-emerald-500' :
                        doc.status === 'REJECTED' ? 'bg-rose-500' :
                        'bg-amber-500'
                      }`} />
                      {doc.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {doc.status === 'PENDING_REVIEW' ? (
                      selectedDocId === doc.id ? (
                        <div className="inline-flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Add reason..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-900 w-48 transition-all"
                          />
                          <button
                            disabled={isPending}
                            onClick={() => handleAction(doc.id, 'APPROVED')}
                            className="bg-emerald-600 text-white text-[11px] px-4 py-1.5 rounded-lg hover:bg-emerald-700 transition font-black disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            disabled={isPending}
                            onClick={() => handleAction(doc.id, 'REJECTED')}
                            className="bg-rose-600 text-white text-[11px] px-4 py-1.5 rounded-lg hover:bg-rose-700 transition font-black disabled:opacity-50"
                          >
                            Reject
                          </button>
                          <button 
                            onClick={() => { setSelectedDocId(null); setComment(''); }}
                            className="text-gray-400 hover:text-gray-600 transition"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setSelectedDocId(doc.id)}
                          className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white text-xs font-bold px-5 py-2 rounded-xl transition-all duration-300"
                        >
                          Review Document
                        </button>
                      )
                    ) : (
                      <span className="text-[10px] text-gray-300 font-bold italic uppercase tracking-widest">Finalized</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
