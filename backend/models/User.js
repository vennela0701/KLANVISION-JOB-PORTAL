import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["admin", "candidate", "company", "patient", "doctor"],
      default: "candidate",
    },
    companyName: { type: String, trim: true },
    location: { type: String, trim: true },
    industry: { type: String, trim: true },
    phone: { type: String, trim: true },
skills: { type: [String], default: [] },
education: { type: String, trim: true },
experience: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", schema);