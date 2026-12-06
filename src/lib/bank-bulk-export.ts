export type BankBulkFormat =
  | "generic_neft"
  | "sbi_bulk"
  | "hdfc_enet"
  | "icici_cib"
  | "upi_bulk";

export const BANK_BULK_FORMATS: { id: BankBulkFormat; label: string; hint: string }[] = [
  {
    id: "generic_neft",
    label: "Standard NEFT / IMPS CSV",
    hint: "Universal beneficiary format accepted by most Indian bank portals",
  },
  {
    id: "sbi_bulk",
    label: "SBI Corporate (CINB Bulk NEFT)",
    hint: "State Bank of India Corporate Internet Banking bulk upload",
  },
  {
    id: "hdfc_enet",
    label: "HDFC Bank ENet Bulk NEFT",
    hint: "HDFC ENet corporate salary / vendor NEFT/IMPS template",
  },
  {
    id: "icici_cib",
    label: "ICICI Corporate (CIB Bulk)",
    hint: "ICICI Corporate Internet Banking bulk NEFT/IMPS CSV",
  },
  {
    id: "upi_bulk",
    label: "UPI Bulk Payout CSV",
    hint: "For members who submitted UPI ID (ideal for instant intern stipends)",
  },
];

function safeCsvCell(value: string | number | undefined | null): string {
  const raw = String(value ?? "").trim();
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export interface BulkExportOptions {
  rows: any[];
  month: string;
  format: BankBulkFormat;
  debitAccountNo?: string;
  onlyVerifiedKyc?: boolean;
}

export interface BulkExportResult {
  csvContent: string;
  filename: string;
  exportedRows: any[];
  totalAmount: number;
  skippedAlreadyPaid: number;
  skippedZeroPay: number;
  skippedMissingKyc: number;
  skippedUnverified: number;
}

export function buildBankBulkExport({
  rows,
  month,
  format,
  debitAccountNo = "",
  onlyVerifiedKyc = false,
}: BulkExportOptions): BulkExportResult {
  let skippedAlreadyPaid = 0;
  let skippedZeroPay = 0;
  let skippedMissingKyc = 0;
  let skippedUnverified = 0;

  const isUpiMode = format === "upi_bulk";
  const cleanDebitAcc = debitAccountNo.replace(/\s+/g, "");
  const exportedRows: any[] = [];

  for (const r of rows) {
    if (r.payoutStatus === "paid") {
      skippedAlreadyPaid++;
      continue;
    }
    const amt = Math.round(Number(r.estimatedPayout) || 0);
    if (amt <= 0) {
      skippedZeroPay++;
      continue;
    }
    const bd = r.bankDetails;
    const hasDestination = isUpiMode
      ? Boolean(bd?.upiId)
      : Boolean(bd?.accountNumber && bd?.ifscCode);

    if (!hasDestination) {
      skippedMissingKyc++;
      continue;
    }
    if (onlyVerifiedKyc && r.kycStatus !== "verified") {
      skippedUnverified++;
      continue;
    }
    exportedRows.push(r);
  }

  const narrationFor = (r: any) =>
    `${r.role === "intern" ? "Stipend" : "Salary"} ${month} ${r.employeeCode || ""}`.trim().slice(0, 40);

  let headers: string[] = [];
  let dataLines: string[] = [];

  if (format === "sbi_bulk") {
    headers = [
      "Debit Account Number",
      "Beneficiary Name",
      "Beneficiary Account Number",
      "IFSC Code",
      "Transaction Type",
      "Amount",
      "Remarks",
      "Beneficiary Email",
    ];
    dataLines = exportedRows.map((r) =>
      [
        safeCsvCell(cleanDebitAcc),
        safeCsvCell(r.bankDetails.accountHolderName || r.name),
        safeCsvCell(r.bankDetails.accountNumber),
        safeCsvCell(r.bankDetails.ifscCode),
        safeCsvCell("NEFT"),
        Math.round(Number(r.estimatedPayout) || 0),
        safeCsvCell(narrationFor(r)),
        safeCsvCell(r.email),
      ].join(",")
    );
  } else if (format === "hdfc_enet") {
    headers = [
      "Transaction Type",
      "Beneficiary Code",
      "Beneficiary Account Number",
      "Instrument Amount",
      "Beneficiary Name",
      "Drawee Location",
      "Print Location",
      "Bene Address 1",
      "Payment Details 1",
      "Payment Details 2",
      "Beneficiary Email",
      "IFSC Code",
      "Bank Name",
    ];
    dataLines = exportedRows.map((r) =>
      [
        safeCsvCell("N"),
        safeCsvCell(r.employeeCode || r.userId.slice(-8)),
        safeCsvCell(r.bankDetails.accountNumber),
        Math.round(Number(r.estimatedPayout) || 0),
        safeCsvCell(r.bankDetails.accountHolderName || r.name),
        safeCsvCell(""),
        safeCsvCell(""),
        safeCsvCell(""),
        safeCsvCell(narrationFor(r)),
        safeCsvCell(`Webory Skills ${month}`),
        safeCsvCell(r.email),
        safeCsvCell(r.bankDetails.ifscCode),
        safeCsvCell(r.bankDetails.bankName),
      ].join(",")
    );
  } else if (format === "icici_cib") {
    headers = [
      "Debit Account No",
      "Beneficiary Account No",
      "Beneficiary Name",
      "Amount",
      "Payment Mode",
      "Beneficiary IFSC Code",
      "Payable Location",
      "Print Location",
      "Beneficiary Email ID",
      "Narration",
    ];
    dataLines = exportedRows.map((r) =>
      [
        safeCsvCell(cleanDebitAcc),
        safeCsvCell(r.bankDetails.accountNumber),
        safeCsvCell(r.bankDetails.accountHolderName || r.name),
        Math.round(Number(r.estimatedPayout) || 0),
        safeCsvCell("NEFT"),
        safeCsvCell(r.bankDetails.ifscCode),
        safeCsvCell(""),
        safeCsvCell(""),
        safeCsvCell(r.email),
        safeCsvCell(narrationFor(r)),
      ].join(",")
    );
  } else if (format === "upi_bulk") {
    headers = [
      "Beneficiary Name",
      "UPI ID",
      "Amount (INR)",
      "Remarks",
      "Employee Code",
      "Email",
    ];
    dataLines = exportedRows.map((r) =>
      [
        safeCsvCell(r.bankDetails.accountHolderName || r.name),
        safeCsvCell(r.bankDetails.upiId),
        Math.round(Number(r.estimatedPayout) || 0),
        safeCsvCell(narrationFor(r)),
        safeCsvCell(r.employeeCode),
        safeCsvCell(r.email),
      ].join(",")
    );
  } else {
    // generic_neft
    headers = [
      "Beneficiary Name",
      "Account Number",
      "IFSC Code",
      "Amount (INR)",
      "Payment Mode",
      "Bank Name",
      "Employee Code",
      "Narration",
      "Email",
    ];
    dataLines = exportedRows.map((r) =>
      [
        safeCsvCell(r.bankDetails.accountHolderName || r.name),
        safeCsvCell(r.bankDetails.accountNumber),
        safeCsvCell(r.bankDetails.ifscCode),
        Math.round(Number(r.estimatedPayout) || 0),
        safeCsvCell("NEFT"),
        safeCsvCell(r.bankDetails.bankName),
        safeCsvCell(r.employeeCode),
        safeCsvCell(narrationFor(r)),
        safeCsvCell(r.email),
      ].join(",")
    );
  }

  const totalAmount = exportedRows.reduce(
    (sum, r) => sum + Math.round(Number(r.estimatedPayout) || 0),
    0
  );

  return {
    csvContent: [headers.join(","), ...dataLines].join("\n"),
    filename: `webory-${format}-${month}.csv`,
    exportedRows,
    totalAmount,
    skippedAlreadyPaid,
    skippedZeroPay,
    skippedMissingKyc,
    skippedUnverified,
  };
}
