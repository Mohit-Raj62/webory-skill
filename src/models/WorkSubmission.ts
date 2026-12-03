import { Schema, model, models } from "mongoose";
import { WORK_DEPARTMENTS } from "./WorkTask";

const WorkSubmissionSchema = new Schema(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "WorkTask",
      required: true,
    },
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: "WorkSession",
      default: null,
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: String,
      enum: WORK_DEPARTMENTS,
      default: "Tech",
    },
    deliverableType: {
      type: String,
      enum: ["code", "link", "file", "report"],
      default: "report",
    },
    deliverableUrl: {
      type: String,
      default: "",
    },
    codeSnapshot: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
    attachments: {
      type: [
        {
          name: String,
          url: String,
        },
      ],
      default: [],
    },
    playback: {
      type: [
        {
          offsetSeconds: { type: Number, required: true },
          content: { type: String, required: true },
        },
      ],
      default: [],
    },
    timeSpentSeconds: {
      type: Number,
      default: 0,
    },
    activeSecondsAtSubmit: {
      type: Number,
      default: 0,
    },
    focusScoreAtSubmit: {
      type: Number,
      default: 100,
    },
    reviewStatus: {
      type: String,
      enum: ["pending", "changes_requested", "approved"],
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
    reviewComments: {
      type: String,
      default: "",
    },
    qualityRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
  },
  { timestamps: true }
);

WorkSubmissionSchema.index({ taskId: 1, createdAt: -1 });
WorkSubmissionSchema.index({ reviewStatus: 1, createdAt: -1 });
WorkSubmissionSchema.index({ submittedBy: 1, createdAt: -1 });

const WorkSubmission =
  models.WorkSubmission || model("WorkSubmission", WorkSubmissionSchema);

export default WorkSubmission;
