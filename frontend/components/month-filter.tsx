"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const months = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

export function MonthFilter({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  const [storedYear, storedMonth] = value.split("-");
  const year = /^\d{4}$/.test(storedYear)
    ? storedYear
    : String(new Date().getFullYear());
  const month = /^\d{2}$/.test(storedMonth ?? "") ? storedMonth : "";

  return (
    <div className="flex items-center gap-1.5">
      <Select
        value={month}
        onValueChange={(nextMonth) => {
          if (nextMonth) onChange(`${year}-${nextMonth}`);
        }}
      >
        <SelectTrigger aria-label={ariaLabel} className="h-9 w-36 bg-white text-xs">
          <SelectValue placeholder="মাস নির্বাচন" />
        </SelectTrigger>
        <SelectContent>
          {months.map((label, index) => {
            const monthValue = String(index + 1).padStart(2, "0");
            return (
              <SelectItem key={monthValue} value={monthValue}>
                {label}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
      <Input
        type="number"
        min="1900"
        max="2200"
        value={year}
        onChange={(event) => {
          const nextYear = event.target.value;
          if (!nextYear) {
            onChange(month ? `-${month}` : "");
            return;
          }
          onChange(month ? `${nextYear}-${month}` : nextYear);
        }}
        aria-label={`${ariaLabel} - বছর`}
        className="h-9 w-24 bg-white text-xs"
      />
    </div>
  );
}
