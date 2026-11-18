import { sanitizeNoticePrintHtml } from "./notice-content";
import { madrasaContent } from "@/content";

type ReportCell = string | number;
type PrintReportOptions = {
  institutionName?: string;
  institutionPhone?: string;
  institutionAddress?: string;
  summary?: { label: string; value: ReportCell }[];
  description?: string;
  pageSize?: "A4 portrait" | "A4 landscape";
};
type PrintNoticeOptions = {
  institutionName: string;
  institutionPhone: string;
  institutionAddress: string;
  date?: string;
};
type ReceiptOptions = {
  title: string;
  receiptNumber: string;
  receivedAt: string;
  payerLabel: string;
  payerName: string;
  payerContact?: string | null;
  details: { label: string; value: ReportCell }[];
  amount: ReportCell;
  paymentMethod: string;
  transactionId?: string | null;
  remarks?: string | null;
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
          ${options.pageSize ? `@page { size: ${options.pageSize}; margin: 14mm; }` : ""}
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

export function printReceipt(options: ReceiptOptions) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    window.alert("প্রিন্ট উইন্ডো খোলা যায়নি। ব্রাউজারের popup অনুমতি দিন।");
    return;
  }
  const detailRows = options.details
    .map(
      ({ label, value }) =>
        `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const payerContact = options.payerContact
    ? `<p>${escapeHtml(options.payerContact)}</p>`
    : "";
  const reference = options.transactionId
    ? `<div><span>লেনদেন আইডি</span><strong>${escapeHtml(options.transactionId)}</strong></div>`
    : "";
  const remarks = options.remarks
    ? `<p class="remarks"><strong>মন্তব্য:</strong> ${escapeHtml(options.remarks)}</p>`
    : "";
  printWindow.document.write(`<!doctype html>
    <html lang="bn">
      <head>
        <meta charset="utf-8">
        <title>${escapeHtml(options.title)}</title>
        <style>
          * { box-sizing: border-box; }
          body { max-width: 720px; margin: 0 auto; padding: 32px; color: #17352b; font-family: Arial, "Noto Sans Bengali", sans-serif; }
          .letterhead { text-align: center; border-bottom: 2px solid #13804a; padding-bottom: 14px; }
          .institution-name { margin: 0; color: #08613b; font-size: 24px; font-weight: 700; }
          .contact { margin: 5px 0 0; color: #527263; font-size: 11px; line-height: 1.7; }
          h1 { margin: 18px 0; text-align: center; font-size: 19px; }
          .receipt-meta { display: flex; justify-content: space-between; gap: 12px; color: #527263; font-size: 11px; }
          .payer { margin: 20px 0 14px; padding: 12px; border: 1px solid #b8dfc7; border-radius: 6px; background: #edf8f1; }
          .payer-label, .receipt-meta span, .summary span { display: block; color: #527263; font-size: 10px; }
          .payer strong { display: block; margin-top: 4px; font-size: 15px; }
          .payer p { margin: 4px 0 0; font-size: 11px; }
          table { width: 100%; margin-top: 12px; border-collapse: collapse; }
          th, td { padding: 9px 10px; border: 1px solid #c8d8ce; text-align: left; font-size: 11px; }
          th { width: 38%; color: #365b48; background: #f5faf6; font-weight: 600; }
          .summary { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 14px; padding: 13px; border-radius: 6px; background: #edf8f1; }
          .summary strong { color: #075d38; font-size: 20px; }
          .remarks { margin-top: 14px; font-size: 11px; }
          footer { margin-top: 50px; display: flex; justify-content: space-between; gap: 40px; font-size: 10px; }
          footer span { width: 42%; padding-top: 8px; border-top: 1px solid #73877b; text-align: center; }
          @media print { body { padding: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <header class="letterhead">
          <p class="institution-name">${escapeHtml(madrasaContent.name)}</p>
          <p class="contact">${escapeHtml(madrasaContent.phone)}<br>${escapeHtml(madrasaContent.address)}</p>
        </header>
        <h1>${escapeHtml(options.title)}</h1>
        <div class="receipt-meta">
          <div><span>রশিদ নম্বর</span><strong>${escapeHtml(options.receiptNumber)}</strong></div>
          <div><span>তারিখ</span><strong>${escapeHtml(options.receivedAt)}</strong></div>
        </div>
        <section class="payer">
          <span class="payer-label">${escapeHtml(options.payerLabel)}</span>
          <strong>${escapeHtml(options.payerName)}</strong>
          ${payerContact}
        </section>
        <table><tbody>${detailRows}
          <tr><th>পরিশোধের মাধ্যম</th><td>${escapeHtml(options.paymentMethod)}</td></tr>
          ${reference}
        </tbody></table>
        <section class="summary"><span>এই রশিদে জমা</span><strong>${escapeHtml(options.amount)}</strong></section>
        ${remarks}
        <footer><span>গ্রহণকারীর স্বাক্ষর</span><span>দাতার / অভিভাবকের স্বাক্ষর</span></footer>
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
