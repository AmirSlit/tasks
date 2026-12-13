import { mkdir, readFile, writeFile } from "fs/promises";
import { resolve } from "path";
import { fileTypeFromBuffer } from "file-type";
import { randomUUID } from "crypto";
import { unlink } from "fs/promises";
import { BadRequestException } from "../types/exception";
import { multerFileTypes } from "../types/multer.types";

class MulterService {
  constructor() {}
  async processFile({
    file,
    acceptedFileTypes = [],
    folderName = "General",
  }: {
    file: multerFileTypes;
    acceptedFileTypes: string[];
    folderName?: string;
  }) {
    let fileContent;

    if (file.path) {
      const filePath = file.path;
      fileContent = await readFile(resolve(filePath));
    } else {
      fileContent = file.buffer;
    }
    file.buffer = fileContent
    const actualFileType = await fileTypeFromBuffer(fileContent);

    if (
      !actualFileType ||
      (acceptedFileTypes.length &&
        !acceptedFileTypes.includes(actualFileType.mime))
    ) {
      if (file.path) await unlink(file.path);
      throw new BadRequestException("Invalid Actual File Format");
    }

    if (!file.path) {
      const dirPath = `./assets/${folderName}`;
      const finalPath = `${dirPath}/${randomUUID()}.${actualFileType.ext}`;
      await mkdir(dirPath, { recursive: true });
      await writeFile(resolve(finalPath), fileContent);
      file.finalPath = finalPath;
    } else {
      file.finalPath = file.path;
    }
  }
  // req.files => [{},{}]
  async processFiles({
    files,
    acceptedFileTypes,
    folderName,
  }: {
    files: multerFileTypes[];
    acceptedFileTypes: string[];
    folderName: string;
  }) {
    for (const file of files) {
      await this.processFile({ file, acceptedFileTypes, folderName });
    }
  }
  // req.files => {profile-pic:[{},{}],cover-pic:[{},{}]}
  async processFields({
    fields,
    acceptedFileTypes,
    folderName,
  }: {
    fields: any;
    acceptedFileTypes: string[];
    folderName: string;
  }) {
    for (const key of Object.keys(fields)) {
      await this.processFiles({
        files: fields[key]!,
        acceptedFileTypes,
        folderName,
      });
    }
  }
}

export default MulterService;
