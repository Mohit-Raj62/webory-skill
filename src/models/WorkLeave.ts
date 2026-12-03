import { Schema, model, models } from "mongoose";
import { WORK_DEPARTMENTS } from "./WorkTask";

const WorkLeaveSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: String,
      enum: WORK_DEPARTMENTS,
      default: "General",
    },
    leaveType: {
      type: String,
      enum: ["sick", "casual", "half_day", "wfh"],
      required: true,
    },
    startDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    endDate: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    daysCount: {
      type: Number,
      required: true,
      min: 0.5,
    },
    reason: {
      type: String,
      required: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewNote: {
      type: String,
      default: "",
      maxlength: 500,
    },
  },
  { timestamps: true }
);

WorkLeaveSchema.index({ userId: 1, createdAt: -1 });
WorkLeaveSchema.index({ status: 1, startDate: 1 });

const WorkLeave = models.WorkLeave || model("WorkLeave", WorkLeaveSchema);

export default WorkLeave;
