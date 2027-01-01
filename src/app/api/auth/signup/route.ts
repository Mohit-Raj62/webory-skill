import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Ambassador from "@/models/Ambassador";
import ConsentLog from "@/models/ConsentLog";
import PolicyVersion from "@/models/PolicyVersion";
import { sendEmail, emailTemplates } from "@/lib/mail";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { firstName, lastName, email, password, phone, referralCode, termsAccepted, privacyAccepted, marketingAccepted } =
      await req.json();

    if (!firstName || !lastName || !email || !password || !phone || !termsAccepted || !privacyAccepted || !marketingAccepted) {
      return NextResponse.json(
        { error: "Missing required fields or mandatory consent not provided" },
        { status: 400 },
      );
    }

    const phoneRegex = /^\+[1-9]\d{0,3}[\s-]?\d{10}$/;
    if (!phoneRegex.test(String(phone).trim())) {
      return NextResponse.json(
        { error: "Phone number must include country/STD code followed by 10 digits (e.g. +91 9876543210)" },
        { status: 400 },
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 },
      );
    }

    // Referral Logic
    let validReferralCode = null;
    if (referralCode) {
      const ambassador = await Ambassador.findOne({ referralCode });
      if (ambassador) {
        validReferralCode = referralCode;
        // Award Points (e.g., 10 points per signup)
        ambassador.points += 10;
        ambassador.totalSignups += 1;
        
        // Safety fallback for records missing 'category' (prevents validation error)
        if (!ambassador.category) {
          ambassador.category = "student";
        }

        await ambassador.save();
        console.log(
          `✅ Referral applied: ${referralCode} for ambassador ${ambassador._id}`,
        );
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Fetch active policy versions
    const termsPolicy = await PolicyVersion.findOne({ documentType: "terms", isActive: true }) || { version: "v1.0.0" };
    const privacyPolicy = await PolicyVersion.findOne({ documentType: "privacy", isActive: true }) || { version: "v1.0.0" };
    const marketingPolicy = await PolicyVersion.findOne({ documentType: "marketing", isActive: true }) || { version: "v1.0.0" };

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone,
      referredBy: validReferralCode,
      marketingPreferences: !!marketingAccepted,
      acceptedTermsVersion: termsPolicy.version,
      acceptedPrivacyVersion: privacyPolicy.version,
    });

    const ipAddress = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    const userAgent = req.headers.get("user-agent") || "unknown";
    const source = "web-signup";

    const consentLogs = [
      {
        userId: user._id,
        action: "granted",
        consentType: "terms",
        policyVersion: termsPolicy.version,
        ipAddress,
        userAgent,
        source
      },
      {
        userId: user._id,
        action: "granted",
        consentType: "privacy",
        policyVersion: privacyPolicy.version,
        ipAddress,
        userAgent,
        source
      },
      {
        userId: user._id,
        action: marketingAccepted ? "granted" : "rejected",
        consentType: "marketing",
        policyVersion: marketingPolicy.version,
        ipAddress,
        userAgent,
        source
      }
    ];

    await ConsentLog.insertMany(consentLogs);

    // Send welcome email
    try {
      await sendEmail({
        to: user.email,
        subject: "Welcome to Skill Webory! 🎉",
        html: emailTemplates.welcomeSignup(user.firstName),
        from: "no-reply@weboryskills.in",
        replyTo: "no-reply@weboryskills.in",
        category: "website_accounts",
      });
      console.log("✅ Welcome email sent to:", user.email);
    } catch (emailError) {
      console.error("❌ Failed to send welcome email:", emailError);
      // Don't fail signup if email fails
    }

    // Send WhatsApp Welcome Message (If phone number exists)
    if (user.phone) {
      try {
        // We import it dynamically here so we don't break the build if the file isn't needed everywhere
        const { sendWhatsAppTemplateMessage } = await import("@/lib/whatsapp");
        
        // Ensure phone number starts with country code (e.g., 91 for India)
        // This is a basic sanitization. Meta requires country code without '+'.
        let cleanPhone = user.phone.replace(/\D/g, "");
        if (cleanPhone.length === 10) cleanPhone = `91${cleanPhone}`; 
        
        await sendWhatsAppTemplateMessage(
          cleanPhone,
          "welcome_message", // Change this to your actual template name in Meta
          "en",
          [
            {
              type: "body",
              parameters: [
                { type: "text", text: user.firstName } // Maps to {{1}} in template
              ]
            }
          ]
        );
        console.log("✅ Welcome WhatsApp message sent to:", cleanPhone);
      } catch (waError) {
        console.error("❌ Failed to send WhatsApp welcome message:", waError);
        // Don't fail signup if WhatsApp fails
      }
    }

    return NextResponse.json(
      { message: "User created successfully", userId: user._id },
      { status: 201 },
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
