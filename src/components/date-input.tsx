"use client";

import { useState } from "react";

export default function DateInput({
  name,
  required,
  defaultValue,
}: {
  name: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const [empty, setEmpty] = useState(!defaultValue);
  const [focused, setFocused] = useState(false);

  return (
    <input
      name={name}
      type="date"
      required={required}
      defaultValue={defaultValue}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onChange={(e) =>
        setEmpty(!e.currentTarget.value && !e.currentTarget.validity.badInput)
      }
      className={`field ${empty && !focused ? "text-transparent" : ""}`}
    />
  );
}
