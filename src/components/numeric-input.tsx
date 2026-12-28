"use client";

import { useState } from "react";

function sanitize(raw: string, allowNegative: boolean) {
  let out = raw.replace(allowNegative ? /[^\d.-]/g : /[^\d.]/g, "");
  const negative = allowNegative && out.startsWith("-");
  out = out.replace(/-/g, "");
  const firstDot = out.indexOf(".");
  if (firstDot !== -1) {
    out = out.slice(0, firstDot + 1) + out.slice(firstDot + 1).replace(/\./g, "");
  }
  return (negative ? "-" : "") + out;
}

export default function NumericInput({
  name,
  required,
  allowNegative = false,
  defaultValue,
  placeholder,
}: {
  name: string;
  required?: boolean;
  allowNegative?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");

  return (
    <input
      name={name}
      type="text"
      inputMode={allowNegative ? undefined : "decimal"}
      autoComplete="off"
      required={required}
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(sanitize(e.target.value, allowNegative))}
      pattern={allowNegative ? "-?(\\d+\\.?\\d*|\\.\\d+)" : "(\\d+\\.?\\d*|\\.\\d+)"}
      title={allowNegative ? "Enter a number, e.g. 250 or -75.5" : "Enter a number, e.g. 12.5"}
      className="rounded border px-3 py-2"
    />
  );
}
