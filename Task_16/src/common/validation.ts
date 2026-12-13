import z from "zod";
import { Types } from "mongoose";
import { LogoutActionEnum, SystemLanguageEnum } from "./enums/system.enum";
import { GenderEnum } from "./enums/user.enum";
import { messages, t } from "./messages";

const validationFields = (lang: SystemLanguageEnum) => {
  return {
    username: z
      .string({
        error: t(lang, messages.username.string),
      })
      .min(3, {
        error: t(lang, messages.username.min),
      })
      .max(20, {
        error: t(lang, messages.username.max),
      }),
    email: z.email({
      error: t(lang, messages.email.invalid),
    }),
    password: z
      .string({ error: t(lang, messages.password.required) })
      .min(8, {
        error: t(lang, messages.password.min),
      })
      .max(64, {
        error: t(lang, messages.password.max),
      })
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).*$/),
    confirmEmail: z.string({ error: t(lang, messages.password.mismatch) }),
    phone: z.e164({
      error: t(lang, messages.phone.invalid),
    }),
    gender: z.literal(Object.values(GenderEnum), {
      error: t(lang, messages.gender.invalid),
    }),
    DOB: z.coerce.date({ error: t(lang, messages.DOB.invalid) }),
    action: z.coerce
      .number({ error: t(lang, messages.action.invalid) })
      .pipe(
        z.enum(LogoutActionEnum, {
          error: t(lang, messages.action.invalid),
        }),
      )
      .default(LogoutActionEnum.ONE),
    otp: z.string().regex(/^\d{6}$/),
    id: z.string().refine(
      (value) => {
        return Types.ObjectId.isValid(value);
      },
      { error: t(lang, messages.id.invalid) },
    ),
  };
};

export default validationFields;
