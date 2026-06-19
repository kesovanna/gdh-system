'use client'

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  LayoutDashboard, MapPin, Download, UploadCloud, User, 
  Image as ImageIcon, XCircle, Loader2, Edit, Trash2, SearchX, Camera
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import * as XLSX from 'xlsx';

// Firebase Imports
import { db, storage } from "@/lib/firebase"; 
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { collection, addDoc, getDocs, query, orderBy, Timestamp, deleteDoc, doc, updateDoc } from "firebase/firestore";

const MAX_IMAGES = 3; // ចំនួនរូបភាពអតិបរមា

export default function TempConstructionPage() {
  const [docsData, setDocsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // --- State សម្រាប់គ្រប់គ្រងការកែសម្រួល (Edit Mode) ---
  const [editingId, setEditingId] = useState<string | null>(null);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]); // សម្រាប់រក្សាទុក URL រូបភាពចាស់ពី DB

  // --- Form States ---
  const [formData, setFormData] = useState({
    houseCode: '', gpsLocation: '', siteSize: '', yearBuilt: '', 
    siteStatus: 'កំពុងមាន', 
    houseStatus: 'ថ្មី',
    hName: '', hDob: '', hId: '', hPhone: '',
    wName: '', wDob: '', wId: '', wPhone: ''
  });

  // States សម្រាប់គ្រប់គ្រងរូបភាពថ្មីដែលទើបជ្រើសរើស
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // សម្រាប់បង្ហាញ Previews ទាំងរូបចាស់ និងថ្មី

  // --- 1. Data Fetching ---
  const fetchConstructions = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "tempConstructions"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const fetchedDocs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDocsData(fetchedDocs);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConstructions();
  }, []);

  // --- មុខងារសម្អាត Form (Reset) ---
  const resetForm = () => {
    setEditingId(null);
    setExistingImageUrls([]);
    setFormData({
      houseCode: '', gpsLocation: '', siteSize: '', yearBuilt: '', siteStatus: 'កំពុងមាន', houseStatus: 'ថ្មី',
      hName: '', hDob: '', hId: '', hPhone: '', wName: '', wDob: '', wId: '', wPhone: ''
    });
    // សម្អាត Memory កុំឱ្យទូរស័ព្ទ/កុំព្យូទ័រដើរយឺត
    imagePreviews.forEach(url => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    });
    setImageFiles([]); 
    setImagePreviews([]);
  };

  // --- មុខងាររៀបចំការជ្រើសរើសរូបភាពច្រើន ---
  const handleImagesChange = (newFiles: File[]) => {
    // ពិនិត្យកុំឱ្យលើសពីចំនួនដែលបានកំណត់
    const totalFiles = [...imageFiles, ...newFiles].slice(0, MAX_IMAGES);
    setImageFiles(totalFiles);

    // ប្រសិនបើកំពុង Edit យើងបង្ហាញទាំងរូបចាស់ និងរូបថ្មី
    const newPreviews = totalFiles.map(file => URL.createObjectURL(file));
    if (editingId) {
        setImagePreviews([...existingImageUrls, ...newPreviews].slice(0, MAX_IMAGES));
    } else {
        setImagePreviews(newPreviews);
    }
  };

  // --- មុខងារលុបរូបភាពចេញពីបញ្ជី Previews ---
  const removeImage = (index: number) => {
    // ករណីលុបរូបភាពថ្មីដែលទើបជ្រើសរើស (imageFiles)
    if (editingId) {
        // ប្រសិនបើនៅក្នុង Edit mode យើងត្រូវប្រយ័ត្នរវាងរូបចាស់ (URL) និងរូបថ្មី (blob)
        const previewUrlToRemove = imagePreviews[index];
        
        if (previewUrlToRemove.startsWith('blob:')) {
            // លុបរូបថ្មី
            const fileIndex = imageFiles.findIndex(file => URL.createObjectURL(file) === previewUrlToRemove);
            if(fileIndex > -1) {
                const updatedFiles = [...imageFiles];
                updatedFiles.splice(fileIndex, 1);
                setImageFiles(updatedFiles);
                if (previewUrlToRemove.startsWith('blob:')) URL.revokeObjectURL(previewUrlToRemove);
            }
        } else {
            // លុបរូបចាស់ពី DB
            const updatedExistingUrls = [...existingImageUrls];
            updatedExistingUrls.splice(index, 1);
            setExistingImageUrls(updatedExistingUrls);
        }
        
        // អាប់ដេតបញ្ជី Previews រួម
        const updatedPreviews = [...imagePreviews];
        updatedPreviews.splice(index, 1);
        setImagePreviews(updatedPreviews);

    } else {
        // ករណីធម្មតា (Create Mode)
        const updatedFiles = [...imageFiles];
        updatedFiles.splice(index, 1);
        setImageFiles(updatedFiles);

        const updatedPreviews = [...imagePreviews];
        if (updatedPreviews[index].startsWith('blob:')) URL.revokeObjectURL(updatedPreviews[index]);
        updatedPreviews.splice(index, 1);
        setImagePreviews(updatedPreviews);
    }
  };

  // --- 2. Image Paste Handler ---
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) pastedFiles.push(file);
        }
      }
      if (pastedFiles.length > 0) {
        handleImagesChange(pastedFiles);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [imageFiles, editingId, existingImageUrls]); // អាប់ដេត dependencies

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- មុខងារចាប់ផ្តើមកែសម្រួលទិន្នន័យ (Start Edit) ---
  const handleEdit = (record: any) => {
    resetForm(); // សម្អាត Form ចាស់សិន
    setEditingId(record.id);
    const urlsFromDb = record.imageUrls || [];
    setExistingImageUrls(urlsFromDb);
    setImagePreviews(urlsFromDb); // បង្ហាញរូបពី DB ក្នុង Previews
    
    // បាញ់ទិន្នន័យចូល Form
    setFormData({
      houseCode: record.houseCode || '',
      gpsLocation: record.gpsLocation || '',
      siteSize: record.siteSize || '',
      yearBuilt: record.yearBuilt || '',
      siteStatus: record.siteStatus || 'កំពុងមាន',
      houseStatus: record.houseStatus || 'ថ្មី',
      hName: record.hName || '', hDob: record.hDob || '', hId: record.hId || '', hPhone: record.hPhone || '',
      wName: record.wName || '', wDob: record.wDob || '', wId: record.wId || '', wPhone: record.wPhone || ''
    });
    
    // អូសអេក្រង់ឡើងទៅលើគេដើម្បីឱ្យឃើញ Form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- 3. Form Submit Handler (ទាំង Create និង Update) ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.houseCode) return toast.error('សូមបញ្ចូលលេខកូដផ្ទះ!');
    
    // ពិនិត្យរូបថតតាមលក្ខខណ្ឌ (Create ត្រូវមាន, Edit បើមិនដូរ គឺយករូបចាស់)
    if (!editingId && imageFiles.length === 0) return toast.error('សូមបញ្ចូលរូបថតយ៉ាងតិច ១ សន្លឹក!');
    if (editingId && existingImageUrls.length === 0 && imageFiles.length === 0) return toast.error('សូមបញ្ចូលរូបថតយ៉ាងតិច ១ សន្លឹក!');

    setIsUploading(true);
    try {
      const finalImageUrls: string[] = [];

      // 1. ប្រសិនបើមាន Edit យើងយករូបចាស់ដែលមិនបានលុបទុកសិន
      if (editingId) {
        finalImageUrls.push(...existingImageUrls);
      }

      // 2. Upload រូបភាពថ្មី (បើមានជ្រើសរើសថែម)
      if (imageFiles.length > 0) {
          for (const file of imageFiles) {
            const fileName = `temp-construction/${Date.now()}-${file.name}`;
            const storageRef = ref(storage, fileName);
            const uploadTask = uploadBytesResumable(storageRef, file);
            const url = await new Promise<string>((resolve, reject) => {
              uploadTask.on('state_changed', null, reject, async () => {
                const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(downloadUrl);
              });
            });
            finalImageUrls.push(url);
          }
      }

      const constructionData = {
          ...formData,
          imageUrls: finalImageUrls.slice(0, MAX_IMAGES), // រក្សាទុកត្រឹម ៣ រូបអតិបរមា
      };

      if (editingId) {
          // --- កំឡុងពេល Edit (Update Doc) ---
          await updateDoc(doc(db, "tempConstructions", editingId), {
              ...constructionData,
              updatedAt: Timestamp.now()
          });
          toast.success('ធ្វើបច្ចុប្បន្នភាពទិន្នន័យជោគជ័យ!');
      } else {
          // --- កំឡុងពេល Create ថ្មី (Add Doc) ---
          await addDoc(collection(db, "tempConstructions"), {
              ...constructionData,
              createdAt: Timestamp.now(),
          });
          toast.success('រក្សាទុកទិន្នន័យជោគជ័យ!');
      }

      resetForm(); // សម្អាត Form
      fetchConstructions(); // ទាញទិន្នន័យថ្មីមកបង្ហាញក្នុងតារាង

    } catch (error) {
      console.error(error);
      toast.error(editingId ? 'មានបញ្ហាក្នុងការធ្វើបច្ចុប្បន្នភាព!' : 'មានបញ្ហាក្នុងការរក្សាទុក!');
    } finally {
      setIsUploading(false);
    }
  };

  // --- 4. Delete Handler ---
  const handleDelete = async (id: string) => {
    if(!window.confirm('តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?')) return;
    try {
      await deleteDoc(doc(db, "tempConstructions", id));
      toast.success('លុបទិន្នន័យជោគជ័យ!');
      fetchConstructions();
    } catch (error) {
      toast.error('មានបញ្ហាក្នុងការលុបទិន្នន័យ!');
    }
  };

  // --- 5. Export to Excel ---
  const handleExportExcel = () => {
    const exportData = docsData.map(doc => ({
      'កូដផ្ទះ': doc.houseCode,
      'ស្ថានភាពការដ្ឋាន': doc.siteStatus,
      'GPS Location': doc.gpsLocation,
      'ទំហំ': doc.siteSize,
      'ឆ្នាំសាងសង់': doc.yearBuilt,
      'ឈ្មោះប្ដី': doc.hName,
      'ទូរស័ព្ទប្ដី': doc.hPhone,
      'ឈ្មោះប្រពន្ធ': doc.wName,
      'ទូរស័ព្ទប្រពន្ធ': doc.wPhone,
      'កាលបរិច្ឆេទបញ្ចូល': doc.createdAt ? new Date(doc.createdAt.toDate()).toLocaleDateString('km-KH') : ''
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Constructions");
    XLSX.writeFile(workbook, "Construction_Data.xlsx");
  };

  // --- Data Logic for Charts ---
  const activeCount = docsData.filter(d => d.siteStatus === 'កំពុងមាន').length;
  const resolvingCount = docsData.filter(d => d.siteStatus === 'កំពុងដោះស្រាយ').length;
  const resolvedCount = docsData.filter(d => d.siteStatus === 'បានដោះស្រាយរួច').length;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10 space-y-16">
      
      {/* ផ្នែកចំណងជើងទំព័រ (Header) */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-6">
        <div className="w-2 h-10 bg-blue-600 rounded-full"></div>
        <h1 className="text-3xl font-bold text-slate-800">ការគ្រប់គ្រងសំណង់បណ្តោះអាសន្ន</h1>
      </div>

      {/* ==========================================
          ១. ផ្នែក Dashboard 
      ========================================== */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <LayoutDashboard className="text-blue-500" /> ស្ថិតិសង្ខេប
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center border-l-4 border-l-rose-500">
            <div><p className="text-sm font-bold text-slate-500">សំណង់កំពុងមាន</p><h4 className="text-3xl font-bold text-rose-600 mt-1">{activeCount}</h4></div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center border-l-4 border-l-amber-500">
            <div><p className="text-sm font-bold text-slate-500">កំពុងដោះស្រាយ</p><h4 className="text-3xl font-bold text-amber-500 mt-1">{resolvingCount}</h4></div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center border-l-4 border-l-emerald-500">
            <div><p className="text-sm font-bold text-slate-500">បានដោះស្រាយរួច</p><h4 className="text-3xl font-bold text-emerald-600 mt-1">{resolvedCount}</h4></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-6 text-sm">ប្រៀបធៀបស្ថានភាព</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[
                { name: 'កំពុងមាន', val: activeCount, fill: '#f43f5e' },
                { name: 'កំពុងដោះស្រាយ', val: resolvingCount, fill: '#f59e0b' },
                { name: 'បានដោះស្រាយ', val: resolvedCount, fill: '#10b981' }
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{fontSize: 12}} />
                <YAxis tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="val" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-700 mb-6 text-sm">និន្នាការទិន្នន័យ (គំរូ)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={[{n:'Jan',v:10},{n:'Feb',v:25},{n:'Mar',v:15},{n:'Apr',v:docsData.length}]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="n" tick={{fontSize: 12}} />
                <Tooltip />
                <Area type="monotone" dataKey="v" stroke="#3b82f6" fill="#eff6ff" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ==========================================
          ២. ផ្នែក ផែនទី (Map) 
      ========================================== */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <MapPin className="text-rose-500" /> ផែនទីទីតាំងសំណង់
        </h2>
        <div className="h-[400px] bg-slate-200 rounded-[2rem] relative overflow-hidden shadow-inner border-4 border-white flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
          
          <div className="absolute inset-0 flex items-center justify-center">
             <p className="text-slate-500 font-bold bg-white/80 px-4 py-2 rounded-full backdrop-blur">ផែនទីអន្តរកម្ម (Interactive Map)</p>
          </div>

          {docsData.slice(0, 15).map((doc, i) => {
            const color = doc.siteStatus === 'កំពុងមាន' ? '#f43f5e' : doc.siteStatus === 'កំពុងដោះស្រាយ' ? '#f59e0b' : '#10b981';
            return (
              <div key={doc.id} className="absolute cursor-pointer transition-transform hover:scale-125 hover:z-10"
                   style={{ top: `${20 + (i * 17) % 60}%`, left: `${10 + (i * 23) % 80}%` }}>
                <MapPin size={32} fill={color} stroke="white" strokeWidth={2} />
              </div>
            )
          })}

          {/* Map Legend */}
          <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg flex flex-col gap-3 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm"></div> កំពុងមាន (ក្រហម)</div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm"></div> កំពុងដោះស្រាយ (លឿង)</div>
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm"></div> បានដោះស្រាយរួច (បៃតង)</div>
          </div>
        </div>
      </section>

      {/* ==========================================
          ៣. ផ្នែក Form បញ្ចូលទិន្នន័យ 
      ========================================== */}
      <section className="space-y-6 pt-4 border-t border-slate-200">
        <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <User className="text-amber-500" /> 
          {editingId ? "កែសម្រួលទិន្នន័យអ្នកកាន់កាប់" : "បញ្ចូលទិន្នន័យអ្នកកាន់កាប់សំណង់"}
        </h2>

        <div className="w-full bg-white rounded-[2.5rem] shadow-xl overflow-hidden flex flex-col lg:flex-row border border-slate-100">
          
          {/* បន្ទះពណ៌លឿងខាងឆ្វេង (កែតម្រូវឱ្យបង្ហាញតែ Icon Camera) */}
          <div className="lg:w-[30%] bg-[#facc15] p-10 flex flex-col items-center justify-center text-center">
            {/* បង្ហាញតែ Icon Camera ធំមួយចំកណ្តាល */}
            <Camera className="text-slate-900 opacity-40" size={120} strokeWidth={1.5} />
          </div>

          {/* Right Form Area */}
          <div className="lg:w-[70%] p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ព័ត៌មានទូទៅ */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">លេខកូដផ្ទះ *</label>
                    <input required name="houseCode" value={formData.houseCode} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none" placeholder="ឧ. H-001" />
                  </div>

                  {/* ផ្នែកបញ្ចូលរូបថត និង Previews ( moved to right side) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex justify-between">
                      រូបថតទីតាំង (២-៣ សន្លឹក) * <span className='text-amber-500 text-[10px] bg-amber-50 px-2 py-0.5 rounded'>អាច Paste ចូលបាន</span>
                    </label>
                    
                    {/* បង្ហាញរូប Previews នៅក្បែរ Input */}
                    {imagePreviews.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200 mb-4">
                        {imagePreviews.map((url, index) => (
                            <div key={index} className="relative w-full aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-inner group">
                            <img src={url} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={`Preview ${index + 1}`} />
                            <button type="button" onClick={() => removeImage(index)} className="absolute top-1.5 right-1.5 bg-rose-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600">
                                <XCircle size={14} />
                            </button>
                            </div>
                        ))}
                        {imagePreviews.length < MAX_IMAGES && (
                            <div className="w-full aspect-square flex flex-col items-center justify-center text-slate-400 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                                <ImageIcon size={24} />
                            </div>
                        )}
                        </div>
                    )}

                    <div className="relative">
                      <input type="file" id="photo-upload" accept="image/*" multiple className="hidden" 
                        onChange={(e) => { if (e.target.files) handleImagesChange(Array.from(e.target.files)); }} 
                      />
                      <label htmlFor="photo-upload" className={`flex flex-col items-center justify-center w-full h-[120px] border-2 border-dashed rounded-xl cursor-pointer transition-colors border-amber-200 bg-amber-50 hover:bg-amber-100`}>
                         <UploadCloud className="text-amber-500 mb-1" size={24} />
                         <span className="text-xs font-bold text-amber-700">ចុចជ្រើសរើស ឬ Paste ទីនេះ</span>
                         <span className="text-[10px] text-amber-600 mt-1">({imageFiles.length} រូបថ្មីបានជ្រើសរើស)</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">GPS Location (Lat, Lng)</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                      <input name="gpsLocation" value={formData.gpsLocation} onChange={handleChange} className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none" placeholder="11.5564, 104.9282" />
                    </div>
                  </div>
                </div>

                {/* ព័ត៌មានការដ្ឋាន */}
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">ទំហំ</label>
                      <input name="siteSize" value={formData.siteSize} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none" placeholder="5m x 10m" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">ឆ្នាំសាងសង់</label>
                      <input name="yearBuilt" value={formData.yearBuilt} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none" placeholder="2026" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">ស្ថានភាពសំណង់ (ចំណាត់ថ្នាក់)</label>
                    <select name="siteStatus" value={formData.siteStatus} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none">
                      <option value="កំពុងមាន">ទីតាំងសំណង់កំពុងមាន (ក្រហម)</option>
                      <option value="កំពុងដោះស្រាយ">កំពុងដោះស្រាយ (លឿង)</option>
                      <option value="បានដោះស្រាយរួច">បានដោះស្រាយរួច (បៃតង)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">ស្ថានភាពផ្ទះ</label>
                    <select name="houseStatus" value={formData.houseStatus} onChange={handleChange} className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-amber-400 font-bold text-slate-700 outline-none">
                      <option>ថ្មី</option><option>ចាស់</option><option>ទ្រុឌទ្រោម</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ព័ត៌មានម្ចាស់ */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <h4 className="text-sm font-bold text-blue-600 flex items-center gap-2"><User size={16}/> ព័ត៌មានប្ដី</h4>
                  <input name="hName" value={formData.hName} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-amber-400" placeholder="ឈ្មោះប្ដី" />
                  <div className="grid grid-cols-2 gap-2">
                    <input name="hDob" type="date" value={formData.hDob} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none text-slate-500" />
                    <input name="hId" value={formData.hId} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none" placeholder="លេខអត្តសញ្ញាណប័ណ្ណ" />
                  </div>
                  <input name="hPhone" value={formData.hPhone} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none" placeholder="លេខទូរស័ព្ទ" />
                </div>
                
                <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                  <h4 className="text-sm font-bold text-rose-500 flex items-center gap-2"><User size={16}/> ព័ត៌មានប្រពន្ធ</h4>
                  <input name="wName" value={formData.wName} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-amber-400" placeholder="ឈ្មោះប្រពន្ធ" />
                  <div className="grid grid-cols-2 gap-2">
                    <input name="wDob" type="date" value={formData.wDob} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none text-slate-500" />
                    <input name="wId" value={formData.wId} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none" placeholder="លេខអត្តសញ្ញាណប័ណ្ណ" />
                  </div>
                  <input name="wPhone" value={formData.wPhone} onChange={handleChange} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none" placeholder="លេខទូរស័ព្ទ" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 mt-6">
                <button type="button" onClick={resetForm} className="px-8 py-3 rounded-xl font-bold text-slate-400 hover:text-slate-600 transition-all uppercase text-sm">
                  {editingId ? "បោះបង់ការកែ" : "សម្អាត"}
                </button>
                <button type="submit" disabled={isUploading} className="px-10 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 uppercase text-sm flex items-center gap-2 disabled:bg-slate-300">
                  {isUploading ? <Loader2 size={16} className="animate-spin" /> : null} 
                  {editingId ? "ធ្វើបច្ចុប្បន្នភាព" : "រក្សាទុកទិន្នន័យ"}
                </button>
              </div>

            </form>
          </div>
        </div>
      </section>

      {/* ==========================================
          ៤. ផ្នែក តារាងទិន្នន័យ (Table & Excel)
      ========================================== */}
      <section className="space-y-6 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between border-b border-blue-600 pb-2">
          <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
            បញ្ជីទិន្នន័យសំណង់
          </h2>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-blue-700 transition-all">
            <Download size={18} /> <span>នាំចេញជា Excel</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-widest text-slate-500 font-bold">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">រូបថត & កូដ</th>
                  <th className="px-6 py-4 whitespace-nowrap">ស្ថានភាព & GPS</th>
                  <th className="px-6 py-4 whitespace-nowrap">ព័ត៌មានប្ដី</th>
                  <th className="px-6 py-4 whitespace-nowrap">ព័ត៌មានប្រពន្ធ</th>
                  <th className="px-6 py-4 whitespace-nowrap text-right">សកម្មភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500" /></td></tr>
                ) : docsData.length > 0 ? (
                  docsData.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                      
                      {/* រូបថត & កូដ */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrls && item.imageUrls.length > 0 ? (
                            <img src={item.imageUrls[0]} className="w-12 h-12 rounded object-cover border border-slate-200" alt="House" />
                          ) : (
                            <div className="w-12 h-12 rounded bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200"><ImageIcon size={20} /></div>
                          )}
                          <div>
                            <p className="font-bold text-blue-700">{item.houseCode}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">{item.siteSize || '-'} | ឆ្នាំ {item.yearBuilt || '-'}</p>
                          </div>
                        </div>
                      </td>

                      {/* ស្ថានភាព & GPS */}
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          item.siteStatus === 'កំពុងមាន' ? 'bg-rose-100 text-rose-600' :
                          item.siteStatus === 'កំពុងដោះស្រាយ' ? 'bg-amber-100 text-amber-600' :
                          'bg-emerald-100 text-emerald-600'
                        }`}>
                          {item.siteStatus}
                        </span>
                        <div className="flex items-center gap-1 mt-2 text-slate-500">
                          <MapPin size={12} className="text-blue-400" />
                          <span className="text-[10px] font-mono">{item.gpsLocation || 'គ្មាន GPS'}</span>
                        </div>
                      </td>

                      {/* ព័ត៌មានប្ដី */}
                      <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-700">{item.hName || '---'}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{item.hPhone || '---'}</p>
                      </td>

                       {/* ព័ត៌មានប្រពន្ធ */}
                       <td className="px-6 py-4">
                        <p className="text-xs font-bold text-slate-700">{item.wName || '---'}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{item.wPhone || '---'}</p>
                      </td>

                      {/* សកម្មភាព (បានកែសម្រួល Button Edit) */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity- group-hover:opacity-100 transition-opacity">
                          {/* Button Edit - ឥឡូវនេះដំណើរការហើយ */}
                          <button onClick={() => handleEdit(item)} className="p-1.5 text-blue-500 hover:bg-blue-50 rounded transition-colors" title="កែសម្រួល">
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded transition-colors" title="លុប">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <SearchX className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="text-sm">មិនទាន់មានទិន្នន័យនៅឡើយទេ</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

    </div>
  );
}