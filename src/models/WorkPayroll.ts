import { Schema, model, models } from "mongoose";

const WorkPayrollSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    month: {
      type: String, // YYYY-MM
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    basePay: {
      type: Number,
      default: 0,
    },
    workingDaysInMonth: {
      type: Number,
      default: 26,
    },
    presentDays: {
      type: Number,
      default: 0,
    },
    paidLeavesCovered: {
      type: Number,
      default: 0,
    },
    payableDays: {
      type: Number,
      default: 0,
    },
    paidAmount: {
      type: Number,
      default: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "upi", "neft", "imps", "cash", "other"],
      default: "bank_transfer",
    },
    utrNumber: {
      type: String,
      default: "",
    },
    remarks: {
      type: String,
      default: "",
    },
    paidAt: {
      type: Date,
      default: null,
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    paidByName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

WorkPayrollSchema.index({ userId: 1, month: 1 }, { unique: true });
WorkPayrollSchema.index({ month: 1, status: 1 });

const WorkPayroll = models.WorkPayroll || model("WorkPayroll", WorkPayrollSchema);

export default WorkPayroll;
