import { Schema, model, models } from "mongoose";

const WorkMessageSchema = new Schema(
  {
    channel: {
      type: String,
      required: true,
      default: "general", // e.g., general, tech, design, marketing, sales, hr, ops, or task:<id>
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderName: {
      type: String,
      required: true,
    },
    senderRole: {
      type: String,
      default: "employee",
    },
    senderDepartment: {
      type: String,
      default: "General",
    },
    text: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    isAnnouncement: {
      type: Boolean,
      default: false,
    },
    huddleRoom: {
      type: String,
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: "60d", // Eco Mode: auto-purge old chat messages after 60 days
    },
  }
);

WorkMessageSchema.index({ channel: 1, createdAt: -1 });

const WorkMessage =
  models.WorkMessage || model("WorkMessage", WorkMessageSchema);

export default WorkMessage;
