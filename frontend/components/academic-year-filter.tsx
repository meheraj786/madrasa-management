"use client";

import { useState } from "react";
import {
  useAcademicYearSettings,
  useAllAcademicYears,
} from "@/hooks/api-hooks";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const emptyYears: { id: string; name: string }[] = [];

export function useAcademicYearFilter() {
  const yearsQuery = useAllAcademicYears();
  const settingsQuery = useAcademicYearSettings();
  const years = yearsQuery.data?.data ?? emptyYears;
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const currentYear = years.find(
    (item) => item.id === settingsQuery.data?.currentAcademicYearId,
  );
  const year = selectedYear ?? currentYear?.name ?? "all";

  return {
    year,
    setYear: setSelectedYear,
    years,
    yearsQuery,
    settingsQuery,
  };
}

export function AcademicYearFilter({
  value,
  years,
  onChange,
  className,
}: {
  value: string;
  years: { id: string; name: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next ?? "all")}>
      <SelectTrigger aria-label="শিক্ষাবর্ষ নির্বাচন" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">সকল শিক্ষাবর্ষ</SelectItem>
        {years.map((item) => (
          <SelectItem key={item.id} value={item.name}>
            {item.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
