"use strict";
// import type { NextFunction, Request, Response } from "express";
// import {
//   processFields,
//   processFile,
//   processFiles,
// } from "../common/services/multer.service";
// import { multerFileTypes } from "../common/types/multer.types";
Object.defineProperty(exports, "__esModule", { value: true });
// export async function checkFileContent({
//   req,
//   acceptedFileTypes = [],
//   folderName,
// }: {
//   req: Request;
//   acceptedFileTypes: any;
//   folderName: string;
// }) {
//   if (req.file) {
//     await processFile({
//       file: req.file as multerFileTypes,
//       acceptedFileTypes,
//       folderName,
//     });
//   } else if (Array.isArray(req.files)) {
//     await processFiles({
//       files: req.files as multerFileTypes[],
//       acceptedFileTypes,
//       folderName,
//     });
//   } else if (typeof req.files == "object") {
//     await processFields({ fields: req.files, acceptedFileTypes, folderName });
//   }
// }
// export function handelFileMiddleware({
//   multerMiddleware,
//   folderName,
//   acceptedFileTypes,
// }: {
//   multerMiddleware: (req: Request, res: Response, next: NextFunction) => void;
//   folderName: string;
//   acceptedFileTypes: any;
// }) {
//   return async (req: Request, res: Response, next: NextFunction) => {
//     const customNext: NextFunction = async (error?: string) => {
//       if (error) {
//         next(error);
//         return;
//       }
//       try {
//         await checkFileContent({
//           req,
//           folderName,
//           acceptedFileTypes,
//         });
//         next();
//       } catch (error) {
//         next(error);
//       }
//     };
//     return multerMiddleware(req, res, customNext);
//   };
// }
