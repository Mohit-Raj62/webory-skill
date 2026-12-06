import { NextRequest, NextResponse } from "next/server";
import User from "@/models/User";
import EmployeeVerification from "@/models/EmployeeVerification";
import { getWorkforceUser, isWorkforceMember } from "@/lib/workforce";
import { escapeRegex } from "@/lib/auth-lookup";

export async function GET() {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const profileBank = user.workProfile?.bankDetails;
    if (profileBank?.accountNumber || profileBank?.upiId) {
      return NextResponse.json({
        bankDetails: {
          accountHolderName: profileBank.accountHolderName || `${user.firstName} ${user.lastName}`.trim(),
          bankName: profileBank.bankName || "",
          accountNumberMasked: profileBank.accountNumber
            ? `••••${String(profileBank.accountNumber).slice(-4)}`
            : "",
          ifscCode: profileBank.ifscCode || "",
          upiId: profileBank.upiId || "",
          panNumber: profileBank.panNumber || "",
          kycStatus: profileBank.kycStatus || "pending",
          kycNote: profileBank.kycNote || "",
          updatedAt: profileBank.updatedAt || null,
        },
      });
    }

    const legacyKyc = await EmployeeVerification.findOne({
      $or: [
        { userId: user._id },
        { email: { $regex: new RegExp(`^${escapeRegex(user.email || "")}$`, "i") } },
      ],
    })
      .select("fullName bankDetails status")
      .lean() as any;

    if (legacyKyc?.bankDetails?.accountNumber) {
      return NextResponse.json({
        bankDetails: {
          accountHolderName: legacyKyc.fullName || `${user.firstName} ${user.lastName}`.trim(),
          bankName: legacyKyc.bankDetails.bankName || "",
          accountNumberMasked: `••••${String(legacyKyc.bankDetails.accountNumber).slice(-4)}`,
          ifscCode: legacyKyc.bankDetails.ifscCode || "",
          upiId: "",
          panNumber: "",
          kycStatus: "verified",
          kycNote: "Imported from Employee Verification",
          updatedAt: null,
        },
      });
    }

    return NextResponse.json({
      bankDetails: {
        accountHolderName: `${user.firstName} ${user.lastName}`.trim(),
        bankName: "",
        accountNumberMasked: "",
        ifscCode: "",
        upiId: "",
        panNumber: "",
        kycStatus: "not_submitted",
        kycNote: "",
        updatedAt: null,
      },
    });
  } catch (err: any) {
    console.error("WorkOS bank-kyc GET error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user, error, status } = await getWorkforceUser();
    if (!user) return NextResponse.json({ error }, { status });
    if (!isWorkforceMember(user.role)) {
      return NextResponse.json({ error: "Workforce access required" }, { status: 403 });
    }

    const body = await req.json();
    const accountHolderName = String(body.accountHolderName || "").trim();
    const bankName = String(body.bankName || "").trim();
    const accountNumber = String(body.accountNumber || "").replace(/\s+/g, "").trim();
    const ifscCode = String(body.ifscCode || "").replace(/\s+/g, "").toUpperCase().trim();
    const upiId = String(body.upiId || "").trim();
    const panNumber = String(body.panNumber || "").replace(/\s+/g, "").toUpperCase().trim();

    if (!accountHolderName) {
      return NextResponse.json({ error: "Account holder name is required." }, { status: 400 });
    }
    if (!bankName || !accountNumber || !ifscCode) {
      return NextResponse.json(
        { error: "Bank Name, Account Number, and IFSC Code are required." },
        { status: 400 }
      );
    }
    if (!/^\d{6,20}$/.test(accountNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid 6–20 digit bank account number." },
        { status: 400 }
      );
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) {
      return NextResponse.json(
        { error: "Please enter a valid 11-character IFSC code (e.g. SBIN0001234)." },
        { status: 400 }
      );
    }
    if (panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-character PAN number (or leave blank)." },
        { status: 400 }
      );
    }

    const now = new Date();
    const updatedUser = (await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          "workProfile.bankDetails": {
            accountHolderName,
            bankName,
            accountNumber,
            ifscCode,
            upiId,
            panNumber,
            kycStatus: "pending",
            kycNote: "",
            updatedAt: now,
          },
        },
      },
      { new: true, strict: false }
    )
      .select("workProfile.bankDetails")
      .lean()) as any;

    const saved = updatedUser?.workProfile?.bankDetails;
    return NextResponse.json({
      success: true,
      message: "Bank KYC submitted for admin verification.",
      bankDetails: {
        accountHolderName: saved?.accountHolderName || accountHolderName,
        bankName: saved?.bankName || bankName,
        accountNumberMasked: `••••${accountNumber.slice(-4)}`,
        ifscCode: saved?.ifscCode || ifscCode,
        upiId: saved?.upiId || upiId,
        panNumber: saved?.panNumber || panNumber,
        kycStatus: saved?.kycStatus || "pending",
        updatedAt: saved?.updatedAt || now,
      },
    });
  } catch (err: any) {
    console.error("WorkOS bank-kyc POST error:", err);
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
