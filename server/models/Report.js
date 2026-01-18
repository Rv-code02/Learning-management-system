import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    className: {
      type: String,
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    subjects: {
      Maths: { type: Number, default: 0 },
      Science: { type: Number, default: 0 },
      English: { type: Number, default: 0 }
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

const Report = mongoose.model("Report", reportSchema);
export default Report;
