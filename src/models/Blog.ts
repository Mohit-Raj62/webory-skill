import mongoose, { Schema, model, models } from "mongoose";
import "./User";

const BlogSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    excerpt: {
      type: String,
      required: [true, "Excerpt is required"],
      maxlength: 300,
    },
    coverImage: {
      type: String,
      default: null,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    customAuthor: {
      firstName: { type: String, default: null },
      lastName: { type: String, default: null },
      avatar: { type: String, default: null },
      bio: { type: String, default: null },
      expertise: { type: String, default: null },
    },
    category: {
      type: String,
      enum: [
        "Technology",
        "Development",
        "Career",
        "Design",
        "AI",
        "Backend",
        "Frontend",
        "DevOps",
        "Mobile",
        "Other",
      ],
      default: "Other",
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "pending", "published", "rejected"],
      default: "draft",
    },
    rejectionReason: {
      type: String,
      default: null,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isAiGenerated: {
      type: Boolean,
      default: false,
    },
    trendSource: {
      type: String,
      default: null,
    },
    keyTakeaways: {
      type: [String],
      default: [],
    },
    faqs: {
      type: [
        {
          q: { type: String, required: true },
          a: { type: String, required: true },
        },
      ],
      default: [],
    },
    readTime: {
      type: Number,
      default: 1,
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    likedBy: {
      type: [String],
      default: [],
      select: false,
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    viewedBy: {
      type: [String],
      default: [],
      select: false,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Index for efficient queries
BlogSchema.index({ author: 1, status: 1 });
BlogSchema.index({ status: 1, publishedAt: -1 });

// Invalidate stale cached model during Next.js hot reloads when new fields are added
if (
  models.Blog &&
  (!models.Blog.schema.path("customAuthor.firstName") ||
    !models.Blog.schema.path("likesCount") ||
    !models.Blog.schema.path("viewsCount"))
) {
  delete models.Blog;
}

const Blog = models.Blog || model("Blog", BlogSchema);

export default Blog;
