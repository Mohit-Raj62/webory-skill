import { Schema, model, models } from "mongoose";

const BlogSubscriberSchema = new Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      default: "",
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "unsubscribed"],
      default: "active",
    },
    source: {
      type: String,
      default: "blog_page",
    },
  },
  {
    timestamps: true,
  }
);

BlogSubscriberSchema.index({ status: 1, createdAt: -1 });

const BlogSubscriber =
  models.BlogSubscriber || model("BlogSubscriber", BlogSubscriberSchema);

export default BlogSubscriber;
