import mongoose, { Schema, model, models } from "mongoose";

const ApplicationSchema = new Schema({
  student: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  internship: {
    type: Schema.Types.ObjectId,
    ref: "Internship",
    required: true,
  },
  resume: {
    type: String,
    required: true, // URL to resume
  },
  resumeType: {
    type: String, // 'file' or 'link'
    enum: ["file", "link"],
    default: "file",
  },
  college: String,
  collegeApprovalLetter: String,
  course: String,
  branch: String,
  rollNumber: String,
  phone: String,
  currentYear: String,
  startDate: Date,
  preferredDuration: String,
  referralCode: String,
  coverLetter: {
    type: String,
    required: true,
  },
  portfolio: {
    type: String,
    default: "",
  },
  linkedin: {
    type: String,
    default: "",
  },
  status: {
    type: String,
    enum: [
      "pending",
      "exam_pending",
      "exam_completed",
      "interview_pending",
      "accepted",
      "rejected",
      "interview_scheduled",
      "completed",
    ],
    default: "pending",
  },
  assignedExam: {
    type: Schema.Types.ObjectId,
    ref: "Examination",
    default: null,
  },
  examScore: {
    type: Number,
    default: null,
  },
  examPercentage: {
    type: Number,
    default: null,
  },
  examPassed: {
    type: Boolean,
    default: null,
  },
  examAttemptId: {
    type: Schema.Types.ObjectId,
    ref: "ExaminationAttempt",
    default: null,
  },
  examCompletedAt: {
    type: Date,
    default: null,
  },
  transactionId: {
    type: String,
  },
  amountPaid: {
    type: Number,
  },
  selectedTier: {
    type: String,
    enum: ["Basic", "Intermediate", "Advanced"],
    default: "Basic",
  },
  progress: {
    type: Number,
    default: 0, // 0 to 100
  },
  completed: {
    type: Boolean,
    default: false,
  },
  watchedVideos: [
    {
      videoIndex: { type: Number, required: true },
      videoTitle: { type: String, required: true },
      watchedAt: { type: Date, default: Date.now },
      watchedPercentage: { type: Number, default: 0 },
    },
  ],
  notes: [
    {
      videoIndex: { type: Number, required: true },
      videoTitle: { type: String, required: true },
      content: { type: String, required: true },
      timestamp: { type: String, default: "" },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
    },
  ],
  appliedAt: {
    type: Date,
    default: Date.now,
  },
  offerDate: {
    type: Date,
  },
  // Offer Letter fields (set when application is accepted)
  offerStartDate: {
    type: Date,
  },
  offerDuration: {
    type: String, // e.g., "3 months", "6 months"
  },
  // Interview fields
  interviewDate: {
    type: Date,
  },
  interviewLink: {
    type: String,
  },
  interviewNotes: {
    type: String,
  },
  // Certificate fields
  completedAt: {
    type: Date,
  },
  certificateId: {
    type: String,
  },
  certificateKey: {
    type: String,
  },
  isRevoked: {
    type: Boolean,
    default: false,
  },
  revokedReason: {
    type: String,
    default: null,
  },
  revokedAt: {
    type: Date,
    default: null,
  },
});

// Performance indexes for faster queries
ApplicationSchema.index({ student: 1 }); // For user dashboard queries
ApplicationSchema.index({ student: 1, status: 1 }); // For filtered queries (excluding rejected)
ApplicationSchema.index({ internship: 1 }); // For internship-related queries
ApplicationSchema.index({ status: 1 }); // For admin panel filtering

if (models.Application && (!models.Application.schema?.paths?.assignedExam || !models.Application.schema?.paths?.isRevoked || !models.Application.schema?.paths?.course)) {
  delete (models as any).Application;
}

const Application =
  models.Application || model("Application", ApplicationSchema);

export default Application;
