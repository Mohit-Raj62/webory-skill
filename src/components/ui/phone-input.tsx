"use client";

import React from "react";

const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+971", label: "AE +971" },
  { code: "+61", label: "AU +61" },
  { code: "+65", label: "SG +65" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+81", label: "JP +81" },
  { code: "+977", label: "NP +977" },
  { code: "+880", label: "BD +880" },
];

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  id?: string;
  name?: string;
  className?: string;
  selectClassName?: string;
  inputClassName?: string;
}

function splitPhoneValue(value: string): { stdCode: string; number: string } {
  const trimmed = (value || "").trim();
  const match = trimmed.match(/^(\+\d{1,4})\s*(.*)$/);
  if (match) {
    return {
      stdCode: match[1],
      number: match[2].replace(/\D/g, "").slice(0, 10),
    };
  }
  return {
    stdCode: "+91",
    number: trimmed.replace(/\D/g, "").slice(0, 10),
  };
}

export function PhoneInput({
  value,
  onChange,
  required = true,
  placeholder = "9876543210",
  id,
  name = "phone",
  className = "",
  selectClassName = "",
  inputClassName = "",
}: PhoneInputProps) {
  const { stdCode, number } = splitPhoneValue(value);

  const handleCodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCode = e.target.value;
    onChange(number ? `${newCode} ${number}` : `${newCode} `);
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    onChange(digits ? `${stdCode} ${digits}` : `${stdCode} `);
  };

  return (
    <div className={`flex items-stretch gap-2 ${className}`}>
      <select
        aria-label="Country STD Code"
        value={stdCode}
        onChange={handleCodeChange}
        className={`w-[84px] shrink-0 ${
          selectClassName ||
          "h-11 rounded-xl border border-white/10 bg-[#06080c] px-2 text-xs text-white focus:outline-none focus:border-blue-500/70"
        }`}
      >
        {COUNTRY_CODES.map((c) => (
          <option key={c.code} value={c.code} className="bg-[#0b0f17] text-white">
            {c.label}
          </option>
        ))}
      </select>

      <input
        id={id}
        name={name}
        type="tel"
        inputMode="numeric"
        required={required}
        pattern="^\d{10}$"
        maxLength={10}
        title="Enter 10-digit mobile number"
        value={number}
        onChange={handleNumberChange}
        placeholder={placeholder}
        className={
          inputClassName ||
          "w-full h-11 rounded-xl border border-white/10 bg-[#06080c] px-3.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500/70"
        }
      />
    </div>
  );
}
