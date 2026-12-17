import mongoose, { HydratedDocument, Schema, Types } from "mongoose";
import {
  AccountStatusEnum,
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../../common/enums/user.enum";
import { IUser } from "../../common/interface/user.interface";
import { hashValue } from "../../common/security/hash";
import { encryptValue } from "../../common/security/encryption";

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      minLength: 2,
      maxLength: 15,
      required: true,
    },
    lastName: {
      type: String,
      minLength: 2,
      maxLength: 15,
      required: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      required: function (): boolean {
        return this.provider === ProviderEnum.SYSTEM;
      },
    },
    phone: {
      type: String,
    },
    gender: {
      type: Number,
      enum: GenderEnum,
      default: GenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: RoleEnum,
      default: RoleEnum.USER,
    },
    friends: [{ type: Types.ObjectId, ref: "Users" }],
    provider: {
      type: Number,
      enum: ProviderEnum,
      default: ProviderEnum.SYSTEM,
    },
    DOB: Date,
    confirmEmail: {
      type: Boolean,
      default: false,
    },
    profilePicPath: String,
    coverPicPath: [String],
    changeCredentialTime: Date,
    status: {
      type: Number,
      enum: AccountStatusEnum,
      default: AccountStatusEnum.ACTIVE,
    },
    changeStatusAt: Date,
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
  },
);

userSchema
  .virtual("username")
  .set(function (value) {
    const [firstName, lastName] = value.split(" ") || [];
    this.set({ firstName, lastName });
  })
  .get(function () {
    return `${this.get("firstName")} ${this.get("lastName")}`;
  });

userSchema.pre("save", async function () {
  // console.log("pre save");

  if (this.isModified("password"))
    this.password = await hashValue({ value: this.password });

  if (this.isModified("phone"))
    this.phone = await encryptValue({ value: this.phone });
});

userSchema.post("save", function () {
  // console.log("post save");
});

userSchema.pre("validate", function () {
  // console.log("pre validation");
  if (this.provider == ProviderEnum.GOOGLE && this.password) {
    throw new Error("You can't enter password with signup method");
  }
});

userSchema.pre(["findOne", "find", "countDocuments"], async function () {
  // console.log("pre findOne");
  const filter = this.getFilter();
  if (!filter.paranoid) {
    this.setQuery({ ...filter, status: { $ne: AccountStatusEnum.ARCHIVE } });
  }
});
userSchema.pre("updateOne", async function () {
  // console.log("pre updateOne");
  const filter = this.getFilter();
  const updateData = this.getUpdate() as IUser;
  if (!filter.paranoid) {
    this.setQuery({ ...filter, status: { $ne: AccountStatusEnum.ARCHIVE } });
  }
  if (updateData.status) {
    this.setQuery({ ...filter, status: { $ne: updateData.status } });
  }
});

userSchema.pre("deleteOne", async function () {
  // console.log("pre deleteOne");
  const filter = this.getFilter();
  if (!filter.force) {
    this.setQuery({ ...filter, status: AccountStatusEnum.ARCHIVE });
  }
});
const userModel = mongoose.model<IUser>("Users", userSchema);
export type HUser = HydratedDocument<IUser>;
export default userModel;
