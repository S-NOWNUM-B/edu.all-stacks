import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

// FileRouter для приложения
export const ourFileRouter = {
  // Загрузчик изображений проектов
  projectImageUploader: f({ image: { maxFileSize: "8MB", maxFileCount: 10 } })
