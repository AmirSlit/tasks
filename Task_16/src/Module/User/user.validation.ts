import z, { email } from "zod";
import validationFields from "../../common/validation.js";
import { SystemLanguageEnum } from "../../common/enums/system.enum.js";

export const logoutSchema = (lang: SystemLanguageEnum) => {
  return z.object({
    body: z.object({
      action: validationFields(lang).action,
    }),
  });
};
