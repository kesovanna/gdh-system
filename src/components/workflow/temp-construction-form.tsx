'use client'

import React, { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { submitTempConstruction } from '@/app/actions/construction-actions';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const formSchema = z.object({
  houseCode: z.string().min(1, 'សូមបញ្ចូលលេខកូដផ្ទះ'),
  photoUrl: z.string().url('URL រូបថតមិនត្រឹមត្រូវ').optional().or(z.literal('')),
  husbandName: z.string().min(1, 'សូមបញ្ចូលឈ្មោះប្តី'),
  husbandDob: z.string().optional().or(z.literal('')),
  husbandId: z.string().optional().or(z.literal('')),
  husbandPhone: z.string().optional().or(z.literal('')),
  wifeName: z.string().min(1, 'សូមបញ្ចូលឈ្មោះប្រពន្ធ'),
  wifeDob: z.string().optional().or(z.literal('')),
  wifeId: z.string().optional().or(z.literal('')),
  wifePhone: z.string().optional().or(z.literal('')),
  occupationSize: z.string().min(1, 'សូមបញ្ចូលទំហំកាន់កាប់'),
  yearOccupied: z.string().regex(/^\d+$/, 'សូមបញ្ចូលឆ្នាំជាលេខ'),
  occupationStatus: z.string().min(1, 'សូមជ្រើសរើសស្ថានភាពកាន់កាប់'),
  houseStatus: z.string().min(1, 'សូមជ្រើសរើសស្ថានភាពផ្ទះ'),
  rentPrice: z.string().optional().or(z.literal('')),
});

type FormValues = z.infer<typeof formSchema>;

export default function TempConstructionForm() {
  const [isPending, startTransition] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      houseCode: '',
      photoUrl: '',
      husbandName: '',
      wifeName: '',
      occupationSize: '',
      yearOccupied: new Date().getFullYear().toString(),
      occupationStatus: 'រស់នៅផ្ទាល់',
      houseStatus: 'ថ្មី',
    }
  });

  const onSubmit = (data: FormValues) => {
    startTransition(async () => {
      const result = await submitTempConstruction(data);
      if (result.success) {
        toast.success('រក្សាទុកទិន្នន័យបានជោគជ័យ');
        reset();
      } else {
        toast.error(result.message || 'មានបញ្ហាក្នុងការរក្សាទុក');
      }
    });
  };

  return (
    <Card className="shadow-lg border-blue-100">
      <CardHeader className="bg-blue-50/50 border-b border-blue-100">
        <CardTitle className="text-xl font-bold text-blue-900 flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          ទម្រង់បញ្ចូលទិន្នន័យសំណង់បណ្តោះអាសន្ន
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* General Info */}
            <div className="space-y-4">
              <h3 className="text-md font-bold text-gray-700 border-l-4 border-blue-500 pl-2">ព័ត៌មានទូទៅ</h3>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">លេខកូដផ្ទះ</label>
                <input {...register('houseCode')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" placeholder="ឧ. H-001" />
                {errors.houseCode && <p className="text-xs text-red-500">{errors.houseCode.message}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-600">រូបថត (URL)</label>
                <input {...register('photoUrl')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" placeholder="https://example.com/photo.jpg" />
                {errors.photoUrl && <p className="text-xs text-red-500">{errors.photoUrl.message}</p>}
              </div>
            </div>

            {/* Occupation Info */}
            <div className="space-y-4">
              <h3 className="text-md font-bold text-gray-700 border-l-4 border-blue-500 pl-2">ព័ត៌មានការកាន់កាប់</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">ទំហំកាន់កាប់</label>
                  <input {...register('occupationSize')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" placeholder="ឧ. 5m x 10m" />
                  {errors.occupationSize && <p className="text-xs text-red-500">{errors.occupationSize.message}</p>}
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">ឆ្នាំមករស់នៅ</label>
                  <input {...register('yearOccupied')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition" placeholder="2024" />
                  {errors.yearOccupied && <p className="text-xs text-red-500">{errors.yearOccupied.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">ស្ថានភាពកាន់កាប់</label>
                  <select {...register('occupationStatus')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition">
                    <option value="រស់នៅផ្ទាល់">រស់នៅផ្ទាល់</option>
                    <option value="ជួល">ជួល</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-600">ស្ថានភាពផ្ទះ</label>
                  <select {...register('houseStatus')} className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none transition">
                    <option value="ថ្មី">ថ្មី</option>
                    <option value="ចាស់ទ្រុឌទ្រោម">ចាស់ទ្រុឌទ្រោម</option>
                    <option value="មានតែដី">មានតែដី</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Husband Info */}
            <div className="bg-gray-50 p-4 rounded-xl space-y-4">
              <h3 className="text-md font-bold text-indigo-700 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                ព័ត៌មានប្តី
              </h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">ឈ្មោះប្តី</label>
                  <input {...register('husbandName')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                  {errors.husbandName && <p className="text-[10px] text-red-500">{errors.husbandName.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">ថ្ងៃខែឆ្នាំកំណើត</label>
                    <input type="date" {...register('husbandDob')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">អត្តសញ្ញាណប័ណ្ណ</label>
                    <input {...register('husbandId')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">លេខទូរស័ព្ទ</label>
                  <input {...register('husbandPhone')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
            </div>

            {/* Wife Info */}
            <div className="bg-gray-50 p-4 rounded-xl space-y-4">
              <h3 className="text-md font-bold text-rose-700 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                ព័ត៌មានប្រពន្ធ
              </h3>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">ឈ្មោះប្រពន្ធ</label>
                  <input {...register('wifeName')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-rose-500 outline-none" />
                  {errors.wifeName && <p className="text-[10px] text-red-500">{errors.wifeName.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">ថ្ងៃខែឆ្នាំកំណើត</label>
                    <input type="date" {...register('wifeDob')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-rose-500 outline-none" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">អត្តសញ្ញាណប័ណ្ណ</label>
                    <input {...register('wifeId')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-rose-500 outline-none" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">លេខទូរស័ព្ទ</label>
                  <input {...register('wifePhone')} className="w-full px-3 py-2 text-sm rounded-md border border-gray-200 focus:ring-2 focus:ring-rose-500 outline-none" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button type="button" variant="outline" onClick={() => reset()} className="px-8 font-bold text-gray-500">
              សម្អាត
            </Button>
            <Button type="submit" disabled={isPending} className="bg-blue-600 hover:bg-blue-700 px-12 font-bold shadow-md">
              {isPending ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកទិន្នន័យ'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
