import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
  AccountStatusEnum,
} from "../enums/user.enum";

export interface IUser {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  gender: GenderEnum;
  role: RoleEnum;
  provider: ProviderEnum;
  DOB: string;
  confirmEmail: boolean;
  profilePicPath: string;
  coverPicPath: [string];
  changeCredentialTime: string;
  status: AccountStatusEnum;
  changeStatusAt: string;
}
