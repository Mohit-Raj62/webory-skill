import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Application from "@/models/Application";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { sendEmail, emailTemplates } from "@/lib/mail";
import User from "@/models/User";
import Internship from "@/models/Internship";
import Activity from "@/models/Activity";
import mongoose from "mongoose";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    const {
      internshipId,
      resume,
      resumeType,
      coverLetter,
      portfolio,
      linkedin,
      college,
      collegeApprovalLetter,
      course,
      branch,
      rollNumber,
      phone,
      currentYear,
      startDate,
      preferredDuration,
      referralCode,
      transactionId,
      amountPaid,
      selectedTier,
    } = await req.json();

    if (!internshipId || !resume || !coverLetter) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const isIdValid = mongoose.isValidObjectId(internshipId);
    
    // Check if internship exists and is currently active
    const targetQuery: any = { isActive: { $ne: false } };
    if (isIdValid) {
      targetQuery.$or = [{ _id: internshipId }, { slug: internshipId }];
    } else {
      targetQuery.slug = internshipId;
    }

    const internshipDoc = await Internship.findOne(targetQuery);
    if (!internshipDoc) {
      return NextResponse.json(
        { error: "This internship is currently closed or unavailable for applications." },
        { status: 404 }
      );
    }

    if (internshipDoc.status === "coming_soon") {
      return NextResponse.json(
        { error: "Applications for this internship are coming soon. Please stay tuned!" },
        { status: 400 }
      );
    }

    if (internshipDoc.status === "closed") {
      return NextResponse.json(
        { error: "Registrations for this batch are currently closed." },
        { status: 400 }
      );
    }

    const actualInternshipId = internshipDoc._id;

    // Check if already applied
    let application = await Application.findOne({
      student: decoded.userId,
      internship: actualInternshipId,
    });

    if (application) {
      const isPaidValues = amountPaid > 0;
      
      // Allow re-application if selecting a different tier or if previously rejected/pending-paid
      const isDifferentTier = selectedTier && application.selectedTier !== selectedTier;

      if (
        application.status === "rejected" ||
        (application.status === "pending" && isPaidValues) ||
        isDifferentTier
      ) {
        // Re-open/Update the application
        application.status = "pending";
        // Preserve old resume if already present
        if (!application.resume || application.resume === "") {
          application.resume = resume;
          application.resumeType = resumeType;
        }
        application.coverLetter = coverLetter;
        application.portfolio = portfolio;
        application.linkedin = linkedin;
        application.college = college;
        application.collegeApprovalLetter = collegeApprovalLetter;
        application.course = course;
        application.branch = branch;
        application.rollNumber = rollNumber;
        application.phone = phone;
        application.currentYear = currentYear;
        application.startDate = startDate;
        application.preferredDuration = preferredDuration;
        application.referralCode = referralCode;
        application.transactionId = transactionId || "PENDING_UPGRADE";
        application.amountPaid = amountPaid;
        application.selectedTier = selectedTier || "Basic";
        application.appliedAt = new Date(); // Reset applied date
        await application.save();
      } else {
        return NextResponse.json(
          { error: "Already applied to this internship" },
          { status: 400 },
        );
      }
    } else {
      // Create new
      application = await Application.create({
        student: decoded.userId,
        internship: actualInternshipId,
        resume,
        resumeType,
        coverLetter,
        portfolio,
        linkedin,
        college,
        collegeApprovalLetter,
        course,
        branch,
        rollNumber,
        phone,
        currentYear,
        startDate,
        preferredDuration,
        referralCode,
        transactionId,
        amountPaid,
        selectedTier: selectedTier || "Basic",
      });

      // Increment filled seats
      await Internship.findByIdAndUpdate(actualInternshipId, { $inc: { filledSeats: 1 } });
    }

    // Record Activity
    await Activity.create({
      student: decoded.userId,
      type: "internship_applied",
      category: "internship",
      relatedId: actualInternshipId,
      metadata: {
        internshipName: internshipDoc.title || "Internship",
        tier: selectedTier || "Basic",
      },
      date: new Date(),
    });

    // Fetch details for email
    const student = await User.findById(decoded.userId);

    if (student && internshipDoc) {
      await sendEmail(
        student.email,
        `Application Received: ${internshipDoc.title}`,
        emailTemplates.applicationReceived(student.firstName, internshipDoc.title),
      );

      // Optional: Notify Admin
      // await sendEmail(process.env.ADMIN_EMAIL, "New Application", ...);
    }

    return NextResponse.json(
      { message: "Application submitted successfully", application },
      { status: 201 },
    );
  } catch (error) {
    console.error("Application error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
