import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  // កំណត់ uploader សម្រាប់ឯកសាររដ្ឋបាល
  documentUploader: f({
    pdf: { maxFileSize: "1GB" },
    image: { maxFileSize: "1GB", maxFileCount: 1 },
  })
    .middleware(async () => {
      // កន្លែងសម្រាប់ត្រួតពិនិត្យការអនុញ្ញាត (Auth)
      return { userId: "admin" };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Upload complete for userId:", metadata.userId);
      console.log("File URL:", file.ufsUrl);
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
