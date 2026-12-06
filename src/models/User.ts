import mongoose, { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  firstName: {
    type: String,
    required: [true, "First name is required"],
  },
  lastName: {
    type: String,
    required: [true, "Last name is required"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
  },
  phone: {
    type: String,
    default: null,
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    select: false, // Don't return password by default
  },
  role: {
    type: String,
    enum: ["student", "admin", "teacher", "superadmin", "intern", "employee", "manager"],
    default: "student",
  },
  workProfile: {
    department: {
      type: String,
      enum: ["Tech", "Design", "Marketing", "Sales", "HR", "Operations", "Content", "Support", "Finance", "General"],
      default: "General",
    },
    designation: { type: String, default: "" },
    employeeCode: { type: String, default: null },
    employmentType: {
      type: String,
      enum: ["full_time", "part_time", "intern", "contract"],
      default: "intern",
    },
    shiftStart: { type: String, default: "10:00" },
    shiftEnd: { type: String, default: "19:00" },
    monthlyStipendOrSalary: { type: Number, default: 0 },
    paidLeaveQuota: { type: Number, default: 2 },
    reportingManager: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    isWorkOSActive: { type: Boolean, default: true },
    offboardedAt: { type: Date, default: null },
    previousWorkRole: { type: String, default: null },
    bankDetails: {
      accountHolderName: { type: String, default: "" },
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      ifscCode: { type: String, default: "" },
      upiId: { type: String, default: "" },
      panNumber: { type: String, default: "" },
      kycStatus: {
        type: String,
        enum: ["not_submitted", "pending", "verified", "rejected"],
        default: "not_submitted",
      },
      kycNote: { type: String, default: "" },
      updatedAt: { type: Date, default: null },
    },
  },
  bio: {
    type: String,
    default: "",
  },
  expertise: {
    type: String,
    default: "",
  },
  socialLinks: {
    type: {
      linkedin: String,
      twitter: String,
      github: String,
      website: String,
    },
    default: {},
  },
  skills: {
    type: [String],
    default: [],
  },
  projects: {
    type: [
      {
        title: String,
        description: String,
        url: String, // Optional URL or base64
        image: String, // Optional URL or base64
        technologies: [String],
        startDate: Date,
        endDate: Date,
      },
    ],
    default: [],
  },
  experience: {
    type: [
      {
        title: String, // Job Title
        company: String,
        location: String,
        startDate: Date,
        endDate: Date,
        current: Boolean,
        description: String,
        learnings: String,
        achievements: String,
      },
    ],
    default: [],
  },
  education: {
    type: [
      {
        degree: String,
        institution: String, // School/University
        location: String,
        startDate: Date,
        endDate: Date,
        current: Boolean,
        description: String, // Grade/GPA etc
        learnings: String,
        achievements: String,
      },
    ],
    default: [],
  },
  externalHackathons: {
    type: [
      {
        title: String,
        projectName: String,
        description: String,
        certificateUrl: String,
        date: Date,
        role: String,
      }
    ],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  currentSessionId: {
    type: String,
    default: null,
  },
  resetPasswordToken: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  },
  loginOtp: {
    type: String,
    default: null,
  },
  loginOtpExpires: {
    type: Date,
    default: null,
  },
  loginOtpAttempts: {
    type: Number,
    default: 0,
  },
  oauthProvider: {
    type: String,
    enum: ["google", "apple", "github", null],
    default: null,
  },
  oauthId: {
    type: String,
    default: null,
  },
  avatar: {
    type: String,
    default: null,
  },
  xp: {
    type: Number,
    default: 0,
  },
  streak: {
    count: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: null },
  },
  completedSessions: {
    type: [String],
    default: [],
  },
  referredBy: {
    type: String, // Referral Code of the ambassador
    default: null,
  },
  pushSubscriptions: {
    type: [{
      endpoint: String,
      expirationTime: Number,
      keys: {
        p256dh: String,
        auth: String
      }
    }],
    default: [],
  },
  twoFactorSecret: {
    type: String,
    default: null,
  },
  isTwoFactorEnabled: {
    type: Boolean,
    default: false,
  },
  twoFactorMethod: {
    type: String,
    enum: ["app", "email"],
    default: "app",
  },
  twoFactorEmailOtp: {
    type: String,
    default: null,
  },
  twoFactorEmailOtpExpires: {
    type: Date,
    default: null,
  },
  twoFactorRecoveryCodes: {
    type: [String],
    default: [],
  },
  marketingPreferences: {
    type: Boolean,
    default: false,
  },
  acceptedTermsVersion: {
    type: String,
    default: null,
  },
  acceptedPrivacyVersion: {
    type: String,
    default: null,
  },
  lastConsentUpdate: {
    type: Date,
    default: Date.now,
  },
  teacherProfile: {
    commissionRate: { type: Number, default: 70 },
    walletBalance: { type: Number, default: 0 },
    totalWithdrawn: { type: Number, default: 0 },
    upiId: { type: String, default: null },
    bankDetails: {
      accountNo: String,
      ifsc: String,
      holderName: String,
      bankName: String,
    },
  },
});

// Performance indexes for faster queries
UserSchema.index({ role: 1 });
UserSchema.index({ xp: -1 });
UserSchema.index({ createdAt: -1 });
UserSchema.index({ "workProfile.employeeCode": 1 }, { sparse: true });

if (models.User && !models.User.schema.path("workProfile.bankDetails.accountNumber")) {
  delete models.User;
}

const User = models.User || model("User", UserSchema);

export default User;
