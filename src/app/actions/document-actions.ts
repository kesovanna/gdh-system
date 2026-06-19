'use server'
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore';

/**
 * បន្ថែមឯកសារទៅក្នុងបណ្ណាល័យ
 */
export async function addDepartmentDocument(data: {
  title: string;
  documentNumber?: string;
  fileUrl: string;
  uploaderId: string;
}) {
  try {
    const docRef = await addDoc(collection(db, 'departmentDocuments'), {
      title: data.title,
      documentNumber: data.documentNumber || null,
      fileUrl: data.fileUrl,
      uploaderId: data.uploaderId,
      createdAt: Timestamp.now(),
    });
    return { 
      success: true, 
      data: {
        id: docRef.id,
        title: data.title,
        documentNumber: data.documentNumber || null,
        fileUrl: data.fileUrl,
        uploaderId: data.uploaderId,
        createdAt: new Date(),
      } 
    };
  } catch (error) {
    console.error("Error adding document:", error);
    return { success: false, message: "បរាជ័យក្នុងការរក្សាទុកឯកសារ" };
  }
}

/**
 * ទាញយកឯកសារបណ្ណាល័យទាំងអស់
 */
export async function getDepartmentDocuments() {
  try {
    const q = query(collection(db, 'departmentDocuments'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.title,
        documentNumber: d.documentNumber,
        fileUrl: d.fileUrl,
        uploaderId: d.uploaderId,
        createdAt: d.createdAt?.toDate() || new Date(),
        uploader: { name: 'Current User' }
      };
    });
    return data;
  } catch (error) {
    console.error("Get Department Documents Error:", error);
    return [];
  }
}

/**
 * ស្វែងរកឯកសារក្នុង Database (Server-side Search)
 */
export async function searchDepartmentDocuments(term: string) {
  try {
    const q = query(collection(db, 'departmentDocuments'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const allDocs = snapshot.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        title: d.title,
        documentNumber: d.documentNumber,
        fileUrl: d.fileUrl,
        uploaderId: d.uploaderId,
        createdAt: d.createdAt?.toDate() || new Date(),
        uploader: { name: 'Current User' }
      };
    });

    const filtered = allDocs.filter(doc => {
      const titleMatch = doc.title?.toLowerCase().includes(term.toLowerCase());
      const numMatch = doc.documentNumber?.toLowerCase().includes(term.toLowerCase());
      return titleMatch || numMatch;
    });

    return { success: true, data: filtered };
  } catch (error) {
    console.error("Search Documents Error:", error);
    return { success: false, message: "បរាជ័យក្នុងការស្វែងរកទិន្នន័យ", data: [] };
  }
}

// Alias
export const submitDepartmentDocument = addDepartmentDocument;
