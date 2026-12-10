import "server-only";
import { join } from "node:path";
import PDFDocument from "pdfkit";
import { getProfile } from "@/lib/data/profile";
import { resolveTheme } from "@/lib/themes";
import type { StudioDoc } from "./documents";
import { longDate, lineTotal, money, share } from "./format";
import { getSettings } from "./owner";

const INK = "#0d0f0c";
const MUTED = "#5b6056";
const RULE = "#dfe3da";
const M = 52;

const fontFile = (file: string) => join(process.cwd(), "assets/fonts", file);

/** Characters outside the fonts (emoji, mostly) would print as empty boxes. */
const clean = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/ {2,}/g, " ").trim();

/** Renders a proposal or invoice as an A4 PDF with the owner's signature as a watermark on every page. */
export async function renderDocument(userId: string, d: StudioDoc): Promise<Buffer> {
  const [profile, settings] = await Promise.all([getProfile(userId), getSettings(userId)]);
  const scale = resolveTheme(profile?.accent)?.scale;
  const BRAND = scale?.[500] ?? "#10b981";
  const DEEP = scale?.[700] ?? "#047857";
  const TINT = scale?.[50] ?? "#ecfdf5";
  const name = profile?.name ?? "";
  const site = profile?.mainUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? "";
  const invoice = d.kind === "invoice";

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: M, bottom: 74, left: M, right: M },
    bufferPages: true,
    autoFirstPage: false,
    info: { Title: `${invoice ? "Invoice" : "Proposal"} ${d.number}`, Author: name },
  });
  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.registerFont("regular", fontFile("Archivo-Regular.ttf"));
  doc.registerFont("semi", fontFile("Archivo-SemiBold.ttf"));
  doc.registerFont("bold", fontFile("Archivo-ExtraBold.ttf"));
  doc.registerFont("sign", fontFile("MrsSaintDelafield.ttf"));

  // Joined letters like "fi" lose a character when the client copies or searches
  // the text, so they are switched off everywhere.
  const draw = doc.text.bind(doc) as (t: string, x?: number, y?: number, o?: object) => typeof doc;
  doc.text = ((t: string, x?: number | object, y?: number, o?: object) => {
    const plain = { features: { liga: false } };
    return typeof x === "object" ? draw(t, undefined, undefined, { ...plain, ...x }) : draw(t, x, y, { ...plain, ...o });
  }) as typeof doc.text;

  // Drawn as each page opens, so it always sits behind the text.
  doc.on("pageAdded", () => {
    const { width, height } = doc.page;
    doc.save();
    doc.rect(0, 0, width, 7).fill(BRAND);
    doc.font("sign").fontSize(116).fillColor(BRAND).fillOpacity(0.09);
    const w = doc.widthOfString(name);
    doc.rotate(-32, { origin: [width / 2, height / 2] });
    doc.text(name, (width - w) / 2, height / 2 - 70, { lineBreak: false });
    doc.restore();
    doc.fillOpacity(1).fillColor(INK).font("regular").fontSize(10);
    doc.x = M;
    doc.y = M;
  });
  doc.addPage();

  const W = doc.page.width - M * 2;
  const right = M + W;
  const bottom = () => doc.page.height - doc.page.margins.bottom;
  const room = (needed: number) => {
    if (doc.y + needed > bottom()) doc.addPage();
  };
  const label = (text: string, x: number, y: number, opts: PDFKit.Mixins.TextOptions = {}) =>
    doc.font("semi").fontSize(7.5).fillColor(MUTED).text(text.toUpperCase(), x, y, { characterSpacing: 1.1, ...opts });
  const heading = (text: string, keepWith = 60) => {
    room(34 + keepWith);
    doc.y += 20;
    doc.font("bold").fontSize(14).fillColor(INK).text(text, M, doc.y, { width: W });
    doc.y += 6;
  };
  const para = (text: string) => doc.font("regular").fontSize(10).fillColor(INK).text(clean(text), M, doc.y, { width: W, lineGap: 3.2 });

  // ─── Letterhead ───────────────────────────────────────────────────────
  doc.font("sign").fontSize(38).fillColor(DEEP).text(name, M - 2, M - 8, { lineBreak: false });
  doc.font("regular").fontSize(8.5).fillColor(MUTED);
  doc.text([profile?.title, profile?.location].filter(Boolean).join("  ·  "), M, M + 42, { width: W / 2 });
  doc.font("bold").fontSize(26).fillColor(INK).text(invoice ? "Invoice" : "Proposal", M, M - 2, { width: W, align: "right" });
  doc.font("semi").fontSize(10).fillColor(DEEP).text(d.number, M, M + 30, { width: W, align: "right" });
  if (invoice && d.status === "paid") {
    const text = `PAID${d.paidDate ? `  ${longDate(d.paidDate)}` : ""}`;
    doc.font("bold").fontSize(9);
    const w = doc.widthOfString(text) + 18;
    doc.roundedRect(right - w, M + 48, w, 19, 9.5).fill(BRAND);
    doc.fillColor("#ffffff").text(text, right - w, M + 53, { width: w, align: "center", lineBreak: false });
  }

  // ─── Who, when ────────────────────────────────────────────────────────
  const top = M + 84;
  doc.moveTo(M, top).lineTo(right, top).lineWidth(0.8).strokeColor(RULE).stroke();
  const col = W / 3;
  const block = (title: string, lines: (string | null | undefined)[], x: number) => {
    label(title, x, top + 14, { width: col - 14 });
    doc.y += 3;
    lines.filter((l): l is string => Boolean(l?.trim())).forEach((line, i) => {
      doc.font(i === 0 ? "semi" : "regular").fontSize(i === 0 ? 10.5 : 9).fillColor(i === 0 ? INK : MUTED).text(clean(line), x, doc.y + 1.5, { width: col - 14 });
    });
    return doc.y;
  };
  const ends = [
    block(invoice ? "Billed to" : "Prepared for", [d.clientName, d.clientCompany, d.clientEmail, d.clientPhone], M),
    block("From", [name, profile?.email, profile?.phone, site], M + col),
    block(invoice ? "Dates" : "Date", [longDate(d.issueDate), `${invoice ? "Due" : "Valid until"} ${longDate(d.dueDate)}`], M + col * 2),
  ];
  doc.y = Math.max(...ends) + 22;

  doc.font("bold").fontSize(invoice ? 15 : 22).fillColor(INK).text(clean(d.title), M, doc.y, { width: W });

  // ─── Proposal sections ────────────────────────────────────────────────
  if (d.body) {
    doc.y += 8;
    para(d.body.intro);

    if (d.body.included.length) {
      heading("What you get");
      for (const line of d.body.included) {
        const h = doc.font("regular").fontSize(10).heightOfString(clean(line), { width: W - 20, lineGap: 2.5 });
        room(h + 6);
        const y = doc.y;
        doc.circle(M + 4, y + 6, 2.6).fill(BRAND);
        doc.font("regular").fontSize(10).fillColor(INK).text(clean(line), M + 18, y, { width: W - 20, lineGap: 2.5 });
        doc.y += 4;
      }
    }

    if (d.body.steps.length) {
      heading("How we will work", 80);
      d.body.steps.forEach((s, i) => {
        const detail = clean(s.detail);
        const h = doc.font("regular").fontSize(9.5).heightOfString(detail, { width: W - 34, lineGap: 2.5 });
        room(h + 30);
        const y = doc.y + 2;
        doc.circle(M + 10, y + 9, 10).fill(TINT);
        doc.font("bold").fontSize(9).fillColor(DEEP).text(String(i + 1), M, y + 4.5, { width: 20, align: "center" });
        doc.font("semi").fontSize(10.5).fillColor(INK).text(clean(s.title), M + 34, y + 1, { width: W - 150 });
        const under = doc.y + 2;
        if (s.when) doc.font("regular").fontSize(9).fillColor(MUTED).text(clean(s.when), right - 110, y + 2, { width: 110, align: "right" });
        doc.font("regular").fontSize(9.5).fillColor(MUTED).text(detail, M + 34, under, { width: W - 34, lineGap: 2.5 });
        doc.y += 7;
      });
    }
  }

  // ─── Items and total ──────────────────────────────────────────────────
  if (d.body) heading("Cost", 110);
  else doc.y += 12;
  const cols = { qty: M + W * 0.58, rate: M + W * 0.66, amount: M + W * 0.83 };
  const head = () => {
    const y = doc.y;
    doc.roundedRect(M, y, W, 22, 5).fill(INK);
    const cell = (t: string, x: number, width: number, align: "left" | "right" = "right") =>
      doc.font("semi").fontSize(8).fillColor("#ffffff").text(t, x, y + 7, { width, align, lineBreak: false });
    cell("Description", M + 12, W * 0.5, "left");
    cell("Qty", cols.qty, W * 0.07);
    cell("Price", cols.rate, W * 0.16);
    cell("Amount", cols.amount, W * 0.17 - 12);
    doc.y = y + 22;
  };
  head();
  for (const item of d.items) {
    const text = clean(item.description);
    const h = doc.font("regular").fontSize(10).heightOfString(text, { width: W * 0.54, lineGap: 2 });
    if (doc.y + h + 18 > bottom()) {
      doc.addPage();
      head();
    }
    const y = doc.y + 9;
    doc.fillColor(INK).text(text, M + 12, y, { width: W * 0.54, lineGap: 2 });
    doc.text(String(item.quantity), cols.qty, y, { width: W * 0.07, align: "right" });
    doc.text(money(item.rate, d.currency), cols.rate, y, { width: W * 0.16, align: "right" });
    doc.font("semi").text(money(lineTotal(item), d.currency), cols.amount, y, { width: W * 0.17 - 12, align: "right" });
    doc.y = y + h + 9;
    doc.moveTo(M, doc.y).lineTo(right, doc.y).lineWidth(0.6).strokeColor(RULE).stroke();
  }

  room(90);
  const boxW = 236;
  const boxX = right - boxW;
  let y = doc.y + 12;
  doc.roundedRect(boxX, y, boxW, 40, 8).fill(TINT);
  doc.font("semi").fontSize(10).fillColor(DEEP).text(invoice ? (d.status === "paid" ? "Total paid" : "Amount due") : "Total", boxX + 14, y + 14, { lineBreak: false });
  doc.font("bold").fontSize(17).fillColor(INK).text(money(d.total, d.currency), boxX, y + 10, { width: boxW - 14, align: "right" });
  y += 46;
  if (!invoice && d.depositPercent) {
    const deposit = share(d.total, d.depositPercent);
    doc.font("regular").fontSize(9).fillColor(MUTED);
    doc.text(`Deposit to start (${d.depositPercent}%): ${money(deposit, d.currency)}`, boxX, y, { width: boxW - 14, align: "right" });
    if (d.depositPercent < 100) doc.text(`Balance: ${money(d.total - deposit, d.currency)}`, boxX, doc.y + 2, { width: boxW - 14, align: "right" });
    y = doc.y;
  }
  doc.x = M;
  doc.y = y + 4;

  // ─── How to pay ───────────────────────────────────────────────────────
  if (invoice && d.status !== "paid") {
    const lines =
      d.currency === "USD"
        ? settings.usdDetails.split("\n").map((l) => l.trim()).filter(Boolean)
        : [
            settings.bankName && `Bank: ${settings.bankName}`,
            settings.accountName && `Account name: ${settings.accountName}`,
            settings.accountNumber && `Account number: ${settings.accountNumber}`,
          ].filter(Boolean);
    if (lines.length) {
      heading("How to pay", 70);
      for (const l of lines) doc.font("semi").fontSize(10.5).fillColor(INK).text(clean(String(l)), M, doc.y + 2, { width: W });
      doc.font("regular").fontSize(9.5).fillColor(MUTED).text(`Please use ${d.number} as the payment reference.`, M, doc.y + 5, { width: W });
    }
  }

  if (d.body?.work.length) {
    heading("Similar work", 60);
    for (const w of d.body.work) {
      const detail = clean(w.detail);
      const h = doc.font("regular").fontSize(9.5).heightOfString(detail, { width: W, lineGap: 2 });
      room(h + 24);
      doc.font("semi").fontSize(10.5).fillColor(DEEP).text(clean(w.title), M, doc.y + 2, { width: W, link: w.url || undefined, underline: Boolean(w.url) });
      doc.font("regular").fontSize(9.5).fillColor(MUTED).text(detail, M, doc.y + 1, { width: W, lineGap: 2, link: undefined, underline: false });
      doc.y += 5;
    }
  }

  if (d.notes?.trim()) {
    heading("Notes", 30);
    para(d.notes);
  }
  if (d.terms?.trim()) {
    heading("Terms", 30);
    para(d.terms);
  }

  if (!invoice) {
    room(120);
    doc.y += 26;
    const y0 = doc.y;
    const half = W / 2 - 14;
    label("To go ahead", M, y0, { width: W });
    doc.font("regular").fontSize(9.5).fillColor(INK).text(`Reply to ${profile?.email ?? "me"} to accept, or sign below and send it back.`, M, doc.y + 3, { width: W });
    const line = doc.y + 46;
    doc.font("sign").fontSize(30).fillColor(DEEP).text(name, M, line - 32, { lineBreak: false });
    [M, M + half + 28].forEach((x) => doc.moveTo(x, line).lineTo(x + half, line).lineWidth(0.8).strokeColor(MUTED).stroke());
    doc.font("regular").fontSize(8.5).fillColor(MUTED);
    doc.text(name, M, line + 5, { width: half });
    doc.text(`${d.clientName}, date`, M + half + 28, line + 5, { width: half });
  }

  // ─── Footers, once the page count is known ────────────────────────────
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    // Text below the bottom margin would otherwise open a new page.
    doc.page.margins.bottom = 0;
    const fy = doc.page.height - 44;
    doc.moveTo(M, fy - 10).lineTo(right, fy - 10).lineWidth(0.6).strokeColor(RULE).stroke();
    doc.font("regular").fontSize(8).fillColor(MUTED);
    doc.text([name, site, profile?.phone].filter(Boolean).join("  ·  "), M, fy, { width: W * 0.75, lineBreak: false });
    doc.text(`${d.number}  ·  Page ${i + 1} of ${count}`, M, fy, { width: W, align: "right", lineBreak: false });
  }
  doc.end();
  return done;
}
