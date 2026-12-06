import { Schema, model, models } from "mongoose";
import { WORK_DEPARTMENTS } from "./WorkTask";

const WorkSessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD (IST)
      required: true,
    },
    department: {
      type: String,
      enum: WORK_DEPARTMENTS,
      default: "General",
    },
    status: {
      type: String,
      enum: ["online", "idle", "break", "offline"],
      default: "online",
    },
    clockIn: {
      type: Date,
      required: true,
      default: Date.now,
    },
    clockOut: {
      type: Date,
      default: null,
    },
    lastHeartbeat: {
      type: Date,
      default: Date.now,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    currentApp: {
      type: String,
      default: "TaskBoard",
    },
    currentTaskId: {
      type: Schema.Types.ObjectId,
      ref: "WorkTask",
      default: null,
    },
    currentTaskKey: {
      type: String,
      default: "",
    },
    activeSeconds: {
      type: Number,
      default: 0,
    },
    idleSeconds: {
      type: Number,
      default: 0,
    },
    awaySeconds: {
      type: Number,
      default: 0,
    },
    tabSwitchCount: {
      type: Number,
      default: 0,
    },
    focusScore: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },
    ecoModeEnabled: {
      type: Boolean,
      default: true,
    },
    deviceSignature: {
      type: String,
      default: "",
    },
    breaks: {
      type: [
        {
          start: { type: Date, required: true },
          end: { type: Date, default: null },
          reason: { type: String, default: "Short Break" },
          breakType: {
            type: String,
            enum: ["morning_tea", "lunch", "evening", "custom"],
            default: "custom",
          },
          allowedMinutes: { type: Number, default: 15 },
          overBreakSeconds: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    totalOverBreakSeconds: {
      type: Number,
      default: 0,
    },
    hourlyBuckets: {
      type: [
        {
          hour: { type: Number, required: true }, // 0-23 IST
          activeSec: { type: Number, default: 0 },
          idleSec: { type: Number, default: 0 },
          awaySec: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    eodReport: {
      completedSummary: { type: String, default: "" },
      blockers: { type: String, default: "" },
      nextDayPlan: { type: String, default: "" },
      submittedAt: { type: Date, default: null },
    },
    presenceCheck: {
      pending: { type: Boolean, default: false },
      sentAt: { type: Date, default: null },
      respondedAt: { type: Date, default: null },
      missedCount: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Eco Mode: strictly 1 document per employee per day
WorkSessionSchema.index({ userId: 1, date: 1 }, { unique: true });
WorkSessionSchema.index({ date: 1, status: 1 });
WorkSessionSchema.index({ lastHeartbeat: -1 });

if (models.WorkSession && !models.WorkSession.schema.path("totalOverBreakSeconds")) {
  delete models.WorkSession;
}

const WorkSession =
  models.WorkSession || model("WorkSession", WorkSessionSchema);

export default WorkSession;
