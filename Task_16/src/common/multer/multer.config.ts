import multer, { FileFilterCallback } from "multer";
import { mkdir } from "fs/promises";
import { resolve } from "path";
import { randomUUID } from "crypto";
import { unlink } from "fs";
import type { Request } from "express";

const localUpload = ({
  acceptedFileTypes = [],
  fileSize = 5,
  folderName,
}: {
  acceptedFileTypes: string[];
  fileSize?: number;
  folderName: string;
}) => {
  // const storage = multer.diskStorage({
  //   destination: async (req, file, cb) => {
  //     const dist = `./assets/${folderName}`;
  //     await mkdir(resolve(dist), { recursive: true });
  //     cb(null, dist);
  //   },
  //   filename: (req, file, cb) => {
  //     cb(null, randomUUID() + file.originalname);
  //   },
  // });
  const storage = multer.memoryStorage();
  const fileFilter = async (
    req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback,
  ) => {
    if (
      acceptedFileTypes.length &&
      !acceptedFileTypes.includes(file.mimetype)
    ) {
      callback(
        new Error("Invalid File Format", { cause: { statusCode: 400 } }),
      );
      return;
    }
    callback(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: fileSize * 1024 * 1024 },
  });
};

export default localUpload;
