type ReportCell = string | number;

const escapeCsv = (value: ReportCell) =>
  `"${String(value).replaceAll('"', '""')}"`;

const escapeHtml = (value: ReportCell) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function exportCsv(
  filename: string,
  headers: string[],
  rows: ReportCell[][],
) {
  const content = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function printReport(
  title: string,
  headers: string[],
  rows: ReportCell[][],
) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.alert("প্রিন্ট উইন্ডো খোলা যায়নি। ব্রাউজারের popup অনুমতি দিন।");
    return;
  }
  const headerHtml = headers.map((cell) => `<th>${escapeHtml(cell)}</th>`).join("");
  const bodyHtml = rows
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`,
    )
    .join("");
  printWindow.document.write(`<!doctype html>
    <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, "Noto Sans Bengali", sans-serif; padding: 24px; color: #17251d; }
          h1 { font-size: 20px; margin: 0 0 16px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #9ca3af; padding: 7px; text-align: left; font-size: 12px; }
          th { background: #e8f4ec; }
          @media print { body { padding: 0; } thead { display: table-header-group; } tr { break-inside: avoid; } }
        </style>
      </head>
      <body><h1>${escapeHtml(title)}</h1><table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
        <script>window.onload = () => { window.print(); window.close(); };</script>
      </body>
    </html>`);
  printWindow.document.close();
}

export function matchesDatePeriod(
  value: string | undefined,
  period: "all" | "date" | "month" | "year",
  selected: string,
) {
  if (period === "all") return true;
  if (!value || !selected) return false;
  const date = value.slice(0, 10);
  if (period === "date") return date === selected;
  if (period === "month") return date.slice(0, 7) === selected;
  return date.slice(0, 4) === selected;
}
