'use server'

import { revalidatePath } from 'next/cache';

// ឯកសារនេះត្រូវបានផ្លាស់ប្តូរពី Prisma មកទម្រង់ត្រៀមសម្រាប់ Firebase វិញ។
// រាល់មុខងារខាងក្រោមនេះ គ្រាន់តែជាទម្រង់បណ្តោះអាសន្ន (Placeholder) ដើម្បីកុំឱ្យប្រព័ន្ធលោត Error ជាមួយទំព័រចាស់។

export async function getTempConstructions() {
  return { success: true, data: [] };
}

export async function getConstructionById(id: string) {
  return { success: true, data: null };
}

// បានបន្ថែមមុខងារនេះដើម្បីឱ្យ Form អាចទាញយកបានដោយមិន Error
export async function submitTempConstruction(data: any) {
  revalidatePath('/admin-workflow/temp-construction');
  return { success: true, message: "ទិន្នន័យត្រៀមរក្សាទុកទៅកាន់ Firebase" };
}

export async function addConstruction(data: any) {
  revalidatePath('/admin-workflow/temp-construction');
  return { success: true };
}

export async function updateConstruction(id: string, data: any) {
  revalidatePath('/admin-workflow/temp-construction');
  return { success: true };
}

export async function deleteConstruction(id: string) {
  revalidatePath('/admin-workflow/temp-construction');
  return { success: true };
}