import { Schema, model, models } from "mongoose";

export const WORK_DEPARTMENTS = [
  "Tech",
  "Design",
  "Marketing",
  "Sales",
  "HR",
  "Operations",
  "Content",
  "Support",
  "Finance",
  "General",
] as const;

const WorkTaskSchema = new Schema(
  {
    ticketKey: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      enum: WORK_DEPARTMENTS,
      default: "Tech",
    },
    taskType: {
      type: String,
      enum: ["code", "design", "marketing", "sales", "operations", "hr", "content", "general"],
      default: "general",
    },
    priority: {
      type: String,
      enum: ["P0", "P1", "P2", "P3"],
      default: "P2",
    },
    status: {
      type: String,
      enum: ["todo", "in_progress", "in_review", "changes_requested", "done"],
      default: "todo",
    },
    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    sprintName: {
      type: String,
      default: "Sprint-1",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    estimatedMinutes: {
      type: Number,
      default: 120,
    },
    checklist: {
      type: [
        {
          id: { type: String, required: true },
          text: { type: String, required: true },
          done: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    referenceLinks: {
      type: [
        {
          label: String,
          url: String,
        },
      ],
      default: [],
    },
    workspaceDraft: {
      code: { type: String, default: "" },
      language: { type: String, default: "typescript" },
      notes: { type: String, default: "" },
      deliverableUrl: { type: String, default: "" },
      attachments: {
        type: [
          {
            name: String,
            url: String,
            size: Number,
          },
        ],
        default: [],
      },
    },
    activeSecondsSpent: {
      type: Number,
      default: 0,
    },
    lastWorkedAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

WorkTaskSchema.index({ assignee: 1, status: 1 });
WorkTaskSchema.index({ department: 1, status: 1 });
WorkTaskSchema.index({ dueDate: 1 });

const WorkTask = models.WorkTask || model("WorkTask", WorkTaskSchema);

export default WorkTask;
