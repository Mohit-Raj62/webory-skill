import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Application from "@/models/Application";
import User from "@/models/User";
import Internship from "@/models/Internship";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs";
import path from "path";
import sharp from "sharp";

export const dynamic = "force-dynamic";

async function getPngBuffer(filePath: string): Promise<Buffer | null> {
  if (!fs.existsSync(filePath)) return null;
  try {
    return await sharp(filePath).png().toBuffer();
  } catch (e) {
    console.error("Failed to convert image to PNG:", filePath, e);
    return null;
  }
}

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id: internshipSlugOrId } = params;

    await dbConnect();

    // 1. Auth Check
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let userId: string;
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      userId = decoded.userId;
    } catch {
      return NextResponse.json({ error: "Invalid session" }, { status: 401 });
    }

    if (!mongoose.models.User) mongoose.model("User", User.schema);
    if (!mongoose.models.Internship) mongoose.model("Internship", Internship.schema);
    if (!mongoose.models.Application) mongoose.model("Application", Application.schema);

    // 2. Resolve internship ID
    let actualInternshipId = internshipSlugOrId;
    if (!mongoose.isValidObjectId(internshipSlugOrId)) {
      const intDoc = await Internship.findOne({ slug: internshipSlugOrId }).select("_id");
      if (!intDoc) {
        return NextResponse.json({ error: "Internship not found" }, { status: 404 });
      }
      actualInternshipId = intDoc._id.toString();
    }

    // 3. Find Application
    const application = await Application.findOne({ student: userId, internship: actualInternshipId })
      .populate({ path: "student", model: User })
      .populate({ path: "internship", model: Internship });

    if (!application) {
      return NextResponse.json(
        { error: "Application record not found for this internship" },
        { status: 404 }
      );
    }

    // 4. Generate Corporate NOC PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontItalic = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
    const fontTimes = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

    // Color Palette
    const navyColor = rgb(0.043, 0.11, 0.24); // #0b1c3d
    const darkTextColor = rgb(0.12, 0.16, 0.23); // #1f2937
    const mutedColor = rgb(0.39, 0.45, 0.55); // #64748b
    const goldColor = rgb(0.77, 0.63, 0.35); // #c5a059
    const lineColor = rgb(0.85, 0.88, 0.92);

    // Load Image Assets
    const sealPath = path.join(process.cwd(), "public/assets/webory-official-seal.png");
    const sigPath = path.join(process.cwd(), "public/signatures/ceo-signature.png");
    const skillIndiaPath = path.join(process.cwd(), "public/assets/skill-india-clean.png");
    const msmeLogoPath = path.join(process.cwd(), "public/assets/msme-clean.png");
    const watermarkPath = path.join(process.cwd(), "public/assets/webory-watermark.png");

    // Optional Security Background Watermark
    const watermarkPng = await getPngBuffer(watermarkPath);
    if (watermarkPng) {
      const wmImage = await pdfDoc.embedPng(watermarkPng);
      page.drawImage(wmImage, {
        x: (width - 320) / 2,
        y: (height - 320) / 2,
        width: 320,
        height: 320,
        opacity: 0.045,
      });
    }

    // Header Top Section - Brand Name & 3 Indian Tricolor Dots
    page.drawText("WEBORY", {
      x: 50,
      y: height - 50,
      size: 16,
      font: fontTimes,
      color: navyColor,
    });

    const weboryWidth = fontTimes.widthOfTextAtSize("WEBORY", 16);
    const spaceWidth = 7;
    const skillsX = 50 + weboryWidth + spaceWidth;

    page.drawText("SKILLS", {
      x: skillsX,
      y: height - 50,
      size: 16,
      font: fontTimes,
      color: navyColor,
    });

    // 3 Indian Tricolor Dots placed precisely above S, K, and I in "SKILLS"
    const wS = fontTimes.widthOfTextAtSize("S", 16);
    const wK = fontTimes.widthOfTextAtSize("K", 16);
    const wI = fontTimes.widthOfTextAtSize("I", 16);

    const sCenterX = skillsX + (wS / 2);
    const kCenterX = skillsX + wS + (wK / 2);
    const iCenterX = skillsX + wS + wK + (wI / 2);
    const dotY = height - 33; // Elevated cleanly above top of capital letters

    // 1. Saffron / Orange dot above 'S' (#FF9933)
    page.drawCircle({
      x: sCenterX,
      y: dotY,
      size: 2.2,
      color: rgb(1.0, 0.6, 0.2),
    });

    // 2. White / Silver dot above 'K' with crisp border
    page.drawCircle({
      x: kCenterX,
      y: dotY,
      size: 2.2,
      color: rgb(0.96, 0.97, 0.99),
      borderColor: rgb(0.7, 0.75, 0.8),
      borderWidth: 0.6,
    });

    // 3. Indian Green dot above 'I' (#138808)
    page.drawCircle({
      x: iCenterX,
      y: dotY,
      size: 2.2,
      color: rgb(0.075, 0.533, 0.031),
    });

    page.drawText("EXCELLENCE IN EDUCATION • EMPOWERING FUTURE ENGINEERS", {
      x: 50,
      y: height - 63,
      size: 8,
      font: fontBold,
      color: goldColor,
    });

    page.drawText("Govt. of India Recognized Startup  |  MSME Reg: UDYAM-BR-26-0208472", {
      x: 50,
      y: height - 76,
      size: 8.5,
      font: fontRegular,
      color: darkTextColor,
    });

    // Company Contact Info (Right Aligned)
    const contactLines = [
      "Headquarters: Patna, Bihar, India",
      "Web: www.weboryskills.in",
      "Email: info@weboryskills.in",
      "Phone: +91 94734 71153",
    ];
    let contactY = height - 50;
    for (const cLine of contactLines) {
      const textWidth = fontRegular.widthOfTextAtSize(cLine, 7.5);
      page.drawText(cLine, {
        x: width - 50 - textWidth,
        y: contactY,
        size: 7.5,
        font: fontRegular,
        color: mutedColor,
      });
      contactY -= 10;
    }

    // Top Divider Line
    page.drawLine({
      start: { x: 50, y: height - 92 },
      end: { x: width - 50, y: height - 92 },
      thickness: 1.5,
      color: navyColor,
    });

    // Reference & Date
    const dateFormatted = new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const refCode = `WS/NOC/${new Date().getFullYear()}/${String(
      parseInt(application._id.toString().slice(-5), 16) % 100000
    ).padStart(5, "0")}`;

    page.drawText(`Ref No: ${refCode}`, {
      x: 50,
      y: height - 110,
      size: 9,
      font: fontBold,
      color: navyColor,
    });

    const dateText = `Date: ${dateFormatted}`;
    const dateTextWidth = fontRegular.widthOfTextAtSize(dateText, 9);
    page.drawText(dateText, {
      x: width - 50 - dateTextWidth,
      y: height - 110,
      size: 9,
      font: fontRegular,
      color: darkTextColor,
    });

    // NOC Document Title Box
    const titleBoxY = height - 146;
    page.drawRectangle({
      x: 50,
      y: titleBoxY,
      width: width - 100,
      height: 28,
      color: rgb(0.97, 0.98, 1.0),
      borderColor: goldColor,
      borderWidth: 1,
    });

    const titleText = "NO OBJECTION CERTIFICATE (NOC) & ACCEPTANCE LETTER";
    const titleWidth = fontBold.widthOfTextAtSize(titleText, 11);
    page.drawText(titleText, {
      x: (width - titleWidth) / 2,
      y: titleBoxY + 8,
      size: 11,
      font: fontBold,
      color: navyColor,
    });

    // Student & College Details Setup
    const studentFullName = `${application.student?.firstName || "Student"} ${application.student?.lastName || ""}`.trim();
    const studentCollege = application.college?.trim() || application.student?.college?.trim() || "Respected Academic Institution";
    const studentCourse = application.course?.trim() || "Technical Degree";
    const studentBranch = application.branch?.trim() || "Engineering / IT";
    const studentRoll = application.rollNumber?.trim() || "Enrolled Student";
    const internshipRole = application.internship?.title || "Software Engineering Intern";
    const internshipDuration = application.duration || application.preferredDuration || "3 Months";
    const commencementDate = new Date(application.startDate || application.appliedAt || new Date()).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

    // Addressed to College Authority
    const recipientY = height - 176;
    page.drawText("To,", { x: 50, y: recipientY, size: 9.5, font: fontBold, color: navyColor });
    page.drawText("The Principal / Head of Department (HOD) / Training & Placement Officer (TPO),", {
      x: 50,
      y: recipientY - 14,
      size: 9,
      font: fontRegular,
      color: darkTextColor,
    });
    page.drawText(`${studentCollege},`, {
      x: 50,
      y: recipientY - 27,
      size: 9.5,
      font: fontBold,
      color: darkTextColor,
    });

    // Subject
    page.drawText(`Subject: Formal Internship Acceptance & No Objection Certificate for ${studentFullName}`, {
      x: 50,
      y: recipientY - 48,
      size: 9.5,
      font: fontBold,
      color: navyColor,
    });

    // Opening Statement
    const introText =
      `Respected Sir / Madam,\n\nWe are pleased to certify that Webory Skills Platform has formally accepted and approved the internship engagement of the below-mentioned student of ${studentCollege}. Webory Skills has No Objection to the student undertaking this technical internship program:`;

    let currentY = recipientY - 70;
    for (const paragraph of introText.split("\n\n")) {
      page.drawText(paragraph, {
        x: 50,
        y: currentY,
        size: 8.5,
        font: fontRegular,
        color: darkTextColor,
        maxWidth: width - 100,
        lineHeight: 12,
      });
      currentY -= 28;
    }

    // Student & Internship Details Box (2 Columns)
    const tableY = currentY - 10;
    const tableHeight = 96;
    page.drawRectangle({
      x: 50,
      y: tableY - tableHeight,
      width: width - 100,
      height: tableHeight,
      color: rgb(0.985, 0.99, 1.0),
      borderColor: lineColor,
      borderWidth: 1,
    });

    // Details Grid Items (Clean without redundant "(Internship)" text and with clear spacing)
    const detailsLeft = [
      { label: "Student Full Name", value: studentFullName },
      { label: "Institution / College", value: studentCollege },
      { label: "Course & Branch", value: [studentCourse, studentBranch].filter(Boolean).join(" - ") },
      { label: "College Roll No / ID", value: studentRoll },
    ];

    const detailsRight = [
      { label: "Allotted Role", value: internshipRole },
      { label: "Internship Duration", value: internshipDuration },
      { label: "Commencement Date", value: commencementDate },
      { label: "Work & Delivery Mode", value: "Virtual / Remote (Flexible)" },
    ];

    let rowY = tableY - 18;
    for (let i = 0; i < detailsLeft.length; i++) {
      // Left Col (Label x: 60, Value x: 155, maxWidth: 125)
      page.drawText(`${detailsLeft[i].label}:`, { x: 60, y: rowY, size: 8, font: fontBold, color: navyColor });
      page.drawText(detailsLeft[i].value, { x: 155, y: rowY, size: 8, font: fontRegular, color: darkTextColor, maxWidth: 130 });

      // Right Col (Label x: 295, Value x: 405, maxWidth: 135)
      page.drawText(`${detailsRight[i].label}:`, { x: 295, y: rowY, size: 8, font: fontBold, color: navyColor });
      page.drawText(detailsRight[i].value, { x: 405, y: rowY, size: 8, font: fontRegular, color: darkTextColor, maxWidth: 135 });

      rowY -= 21;
    }

    // Declarations & Undertaking to College
    currentY = tableY - tableHeight - 20;
    page.drawText("Terms & Institutional Declarations:", {
      x: 50,
      y: currentY,
      size: 9,
      font: fontBold,
      color: navyColor,
    });

    const declarations = [
      "1. Academic Schedule Priority: The internship operates under a flexible virtual/hybrid model ensuring the student's regular university lectures, lab practicals, and semester examinations will not be hindered.",
      "2. Curriculum & Industry Alignment: The intern will receive practical hands-on training on enterprise architectures, modern frameworks, and industrial capstone projects guided by seasoned mentors.",
      "3. Conduct & Attendance: The intern is expected to maintain professionalism, adhere to corporate NDAs, and submit weekly progress deliverables.",
      "4. Completion & Reporting: Upon successful conclusion, Webory Skills will issue a verified Internship Certificate and performance feedback for institutional records.",
    ];

    currentY -= 14;
    for (const d of declarations) {
      page.drawText(d, {
        x: 50,
        y: currentY,
        size: 7.8,
        font: fontRegular,
        color: darkTextColor,
        maxWidth: width - 100,
        lineHeight: 11,
      });
      currentY -= 20;
    }

    // Closing Statement
    currentY -= 6;
    const closing = "This No Objection Certificate and Acceptance Letter is hereby issued upon the request of the student for official submission to their academic institution.";
    page.drawText(closing, {
      x: 50,
      y: currentY,
      size: 8,
      font: fontItalic,
      color: mutedColor,
      maxWidth: width - 100,
    });

    // Official Seals & Signatures Section
    const signSectionY = 75;

    // 1. Embed Official Seal
    const sealPng = await getPngBuffer(sealPath);
    if (sealPng) {
      const sealImage = await pdfDoc.embedPng(sealPng);
      page.drawImage(sealImage, {
        x: 55,
        y: signSectionY,
        width: 80,
        height: 80,
      });
    }

    // 2. Govt. Accreditation Logos (Center-Bottom)
    let logoX = 180;
    const siPng = await getPngBuffer(skillIndiaPath);
    if (siPng) {
      const siImage = await pdfDoc.embedPng(siPng);
      page.drawImage(siImage, {
        x: logoX,
        y: signSectionY + 15,
        width: 75,
        height: 38,
      });
      logoX += 85;
    }

    const msmePng = await getPngBuffer(msmeLogoPath);
    if (msmePng) {
      const msmeImage = await pdfDoc.embedPng(msmePng);
      page.drawImage(msmeImage, {
        x: logoX,
        y: signSectionY + 15,
        width: 75,
        height: 38,
      });
    }

    // 3. Embed CEO Handwritten Signature & Designation (Right Side)
    const sigPng = await getPngBuffer(sigPath);
    if (sigPng) {
      const sigImage = await pdfDoc.embedPng(sigPng);
      page.drawImage(sigImage, {
        x: width - 210,
        y: signSectionY + 35,
        width: 140,
        height: 55,
      });
    }

    // Signatory Underline & Name
    page.drawLine({
      start: { x: width - 220, y: signSectionY + 30 },
      end: { x: width - 50, y: signSectionY + 30 },
      thickness: 1,
      color: navyColor,
    });

    page.drawText("MOHIT SINHA", {
      x: width - 220,
      y: signSectionY + 18,
      size: 10,
      font: fontBold,
      color: navyColor,
    });

    page.drawText("Founder & CEO • Webory Skills", {
      x: width - 220,
      y: signSectionY + 8,
      size: 8,
      font: fontRegular,
      color: darkTextColor,
    });

    page.drawText("Authorized Signatory", {
      x: width - 220,
      y: signSectionY - 1,
      size: 7.5,
      font: fontBold,
      color: goldColor,
    });

    // Bottom Footer
    page.drawLine({
      start: { x: 50, y: 35 },
      end: { x: width - 50, y: 35 },
      thickness: 0.5,
      color: lineColor,
    });

    const footerText = "Webory Skills • Govt. Recognized Startup • MSME Registered • Electronic Verification Code: WS-NOC-VALID";
    const footerWidth = fontRegular.widthOfTextAtSize(footerText, 7);
    page.drawText(footerText, {
      x: (width - footerWidth) / 2,
      y: 24,
      size: 7,
      font: fontRegular,
      color: mutedColor,
    });

    // 5. Return PDF Response
    const studentIdentifier = application.student?._id
      ? application.student._id.toString()
      : (typeof application.student === "string" ? application.student : application._id.toString());
    const safeStudentId = studentIdentifier.replace(/[^a-zA-Z0-9_-]/g, "").slice(-6);

    const pdfBytes = await pdfDoc.save();
    const finalFileBuffer = Buffer.from(pdfBytes);

    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", `inline; filename="Webory_NOC_Letter_${safeStudentId}.pdf"`);

    return new NextResponse(finalFileBuffer, {
      status: 200,
      headers,
    });
  } catch (error: any) {
    console.error("=== NOC LETTER API Error ===", error);
    return NextResponse.json(
      { error: `Server error: ${error.message}` },
      { status: 500 }
    );
  }
}
