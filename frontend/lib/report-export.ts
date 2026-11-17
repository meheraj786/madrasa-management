import { sanitizeNoticePrintHtml } from "./notice-content";

type ReportCell = string | number;
type PrintReportOptions = {
  institutionName?: string;
  institutionPhone?: string;
  institutionAddress?: string;
  summary?: { label: string; value: ReportCell }[];
  description?: string;
};
type PrintNoticeOptions = {
  institutionName: string;
  institutionPhone: string;
  institutionAddress: string;
  date?: string;
};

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
  options: PrintReportOptions = {},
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
  const contactDetails = [
    options.institutionPhone,
    options.institutionAddress,
  ]
    .filter(Boolean)
    .map((detail) => `<span>${escapeHtml(detail ?? "")}</span>`)
    .join('<span class="contact-separator"> · </span>');
  const institutionHtml = options.institutionName
    ? `<header class="report-heading">
        <p class="institution-name">${escapeHtml(options.institutionName)}</p>
        ${contactDetails ? `<p class="institution-contact">${contactDetails}</p>` : ""}
        <h1>${escapeHtml(title)}</h1>
      </header>`
    : `<h1>${escapeHtml(title)}</h1>`;
  const summaryHtml = options.summary?.length
    ? `<section class="summary">${options.summary
        .map(
          ({ label, value }) =>
            `<div class="summary-item"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`,
        )
        .join("")}</section>`
    : "";
  const descriptionHtml = options.description
    ? `<article class="report-description">${escapeHtml(options.description).replaceAll("\n", "<br>")}</article>`
    : "";
  printWindow.document.write(`<!doctype html>
    <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, "Noto Sans Bengali", sans-serif; padding: 28px; color: #17352b; }
          h1 { font-size: 20px; margin: 5px 0 0; }
          .report-heading { text-align: center; border-bottom: 2px solid #13804a; padding-bottom: 14px; margin-bottom: 16px; }
          .institution-name { color: #08613b; font-size: 25px; font-weight: 700; margin: 0; }
          .institution-contact { color: #527263; font-size: 11px; margin: 5px 0 0; }
          .contact-separator { padding: 0 5px; }
          .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 9px; margin: 0 0 18px; }
          .summary-item { background: #edf8f1; border: 1px solid #b8dfc7; border-radius: 7px; padding: 9px 11px; }
          .summary-item span { display: block; color: #527263; font-size: 10px; margin-bottom: 4px; }
          .summary-item strong { color: #075d38; font-size: 13px; }
          .report-description { min-height: 180px; margin: 20px 0; font-size: 14px; line-height: 1.9; white-space: normal; }
          table { border-collapse: collapse; width: 100%; border: 1.5px solid #52665b; }
          th, td { border: 1.5px solid #68796f; padding: 8px; text-align: left; font-size: 11px; }
          th { background: #127447; color: #fff; font-weight: 700; border-color: #d3e7d9; }
          tbody tr:nth-child(even) { background: #eff8f2; }
          tbody tr:nth-child(odd) { background: #fff; }
          @media print {
            body { padding: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            table, th, td { border: 1.5px solid #52665b !important; }
            th { border-color: #d3e7d9 !important; }
            thead { display: table-header-group; }
            tr { break-inside: avoid; }
            .summary-item { break-inside: avoid; }
          }
        </style>
      </head>
      <body>${institutionHtml}${summaryHtml}${descriptionHtml}<table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
        <script>window.onload = () => { window.print(); window.close(); };</script>
      </body>
    </html>`);
  printWindow.document.close();
}

export function printNotice(
  title: string,
  content: string,
  options: PrintNoticeOptions,
) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.alert("প্রিন্ট উইন্ডো খোলা যায়নি। ব্রাউজারের popup অনুমতি দিন।");
    return;
  }
  const bodyHtml = sanitizeNoticePrintHtml(content);
  const dateHtml = options.date
    ? `<p class="notice-date"><strong>তারিখ:</strong> ${escapeHtml(options.date)}</p>`
    : "";
  printWindow.document.write(`<!doctype html>
    <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(title)}</title>
        <style>
          body { max-width: 800px; margin: 0 auto; padding: 38px 44px; color: #202a24; font-family: Arial, "Noto Sans Bengali", sans-serif; }
          .letterhead { text-align: center; border-bottom: 2px solid #176b43; padding-bottom: 14px; }
          .institution-name { margin: 0; color: #105b38; font-size: 25px; font-weight: 700; }
          .contact { margin: 5px 0 0; color: #46594d; font-size: 12px; line-height: 1.7; }
          h1 { margin: 22px 0; text-align: center; font-size: 20px; }
          .notice-date { margin: 0 0 22px; text-align: right; font-size: 12px; }
          .notice-body { min-height: 220px; font-size: 14px; line-height: 2; overflow-wrap: anywhere; }
          .notice-body p { margin: 0 0 12px; }
          .notice-body ul, .notice-body ol { padding-left: 28px; margin: 8px 0; }
          .notice-body ul { list-style: disc; }
          .notice-body ol { list-style: decimal; }
          .signature { width: 220px; margin: 54px 0 0 auto; text-align: center; font-size: 12px; }
          .signature-line { border-top: 1px solid #38483e; padding-top: 7px; }
          @media print {
            body { max-width: none; padding: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            .letterhead, .signature { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <header class="letterhead">
          <p class="institution-name">${escapeHtml(options.institutionName)}</p>
          <p class="contact">${escapeHtml(options.institutionPhone)}<br>${escapeHtml(options.institutionAddress)}</p>
        </header>
        <h1>${escapeHtml(title)}</h1>
        ${dateHtml}
        <main class="notice-body">${bodyHtml}</main>
        <footer class="signature"><div class="signature-line">প্রধান শিক্ষক / অধ্যক্ষ</div></footer>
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
