import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    role: {
      type: String,
      enum: ["admin", "teacher", "student", "parent"],
      required: true
    },

    profilePic: {
      type: String,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    },

    /* ---- OPTIONAL (won’t break anything) ---- */
    className: {
      type: String,
      default: ""
    },

    parentEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: ""
    },

    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    children: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  { timestamps: true }
);

/* ==============================
   HASH PASSWORD BEFORE SAVE
============================== */
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

/* ==============================
   COMPARE PASSWORD FOR LOGIN
============================== */
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
