import "server-only";
import { luminance } from "./build";
import type { BusinessType, SampleContent } from "./types";

/** Display and body faces per business type (Google Fonts). */
const FONTS: Record<BusinessType, { display: string; body: string; url: string }> = {
  restaurant: { display: "Rozha One", body: "Hanken Grotesk", url: "family=Rozha+One&family=Hanken+Grotesk:wght@400;500;600;700" },
  clinic: { display: "Sora", body: "Source Sans 3", url: "family=Sora:wght@600;700&family=Source+Sans+3:wght@400;500;600;700" },
  salon: { display: "Italiana", body: "Jost", url: "family=Italiana&family=Jost:wght@400;500;600" },
  shop: { display: "Unbounded", body: "DM Sans", url: "family=Unbounded:wght@600;700&family=DM+Sans:wght@400;500;700" },
  business: { display: "Syne", body: "Inter Tight", url: "family=Syne:wght@600;700;800&family=Inter+Tight:wght@400;500;600" },
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Only http(s), tel and mailto links reach the page. */
const safeUrl = (u: string) => (/^(https?:|tel:|mailto:)/i.test(u) ? esc(u) : "");

const link = (href: string, label: string, cls: string) =>
  href && label ? `<a class="btn ${cls}" href="${safeUrl(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noreferrer"' : ""}>${esc(label)}</a>` : "";

const isCutout = (src: string) => /\.png(\?|$)/i.test(src);

export function renderSample(content: SampleContent, opts: { type: BusinessType; slug: string; banner: string; draft: boolean }) {
  const c = content;
  const font = FONTS[opts.type] ?? FONTS.business;
  const heroInk = luminance(c.theme.primary) > 0.32 ? "#1b1210" : "#ffffff";
  const phone = c.contact.phones[0] ?? "";
  const waDigits = c.contact.whatsapp || (phone.startsWith("+") ? phone.replace(/\D/g, "") : "");
  const firstLink = c.primaryLink.url ? c.primaryLink : c.secondaryLink;
  const initials =
    c.name
      .replace(/[^\p{L}\p{N}\s&]/gu, "")
      .split(/\s+/)
      .filter((w) => w && !/^(the|and|&|of|ltd|limited)$/i.test(w))
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || c.name.slice(0, 1).toUpperCase();
  const ratingBadge = c.rating
    ? `<span class="rating"><b>${c.rating.value}★</b><span>${c.rating.count ? `${c.rating.count.toLocaleString("en")} reviews` : "Customer rating"}</span></span>`
    : "";

  const picker = c.highlights.length
    ? `<section class="pick" id="offer"><div class="wrap">
        <div class="pick-intro"><h2>${esc(c.pickerTitle || "What are you looking for?")}</h2></div>
        <div class="tabs" role="tablist" aria-label="${esc(c.pickerTitle)}" id="tabs"></div>
        <div class="panel" role="tabpanel" id="panel" aria-live="polite">
          <div class="panel-pic" id="panel-pic"></div>
          <div>
            <h3 id="panel-heading"></h3>
            <p class="muted" id="panel-text"></p>
            <ul class="items" id="panel-items"></ul>
            <div class="ctas">${link(c.primaryLink.url, c.primaryLink.label, "btn-ink")}${link(c.secondaryLink.url, c.secondaryLink.label, "btn-line")}</div>
          </div>
        </div>
      </div></section>`
    : "";

  const promises = c.promises.length
    ? `<section class="promises"><div class="wrap"><div class="promise-grid">${c.promises
        .map((p) => `<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`)
        .join("")}</div></div></section>`
    : "";

  const contactRows = [
    ...c.contact.phones.map((p, i) => `<a href="tel:${esc(p.replace(/[^\d+]/g, ""))}"><span>${i ? "Or" : "Call"}</span>${esc(p)}</a>`),
    c.contact.email ? `<a href="mailto:${esc(c.contact.email)}"><span>Email</span>${esc(c.contact.email)}</a>` : "",
    ...c.contact.socials.map((s) => `<a href="${safeUrl(s.url)}" target="_blank" rel="noreferrer"><span>${esc(s.label)}</span>Follow us</a>`),
  ].join("");

  const data = {
    highlights: c.highlights,
    planner: c.planner.kind,
    name: c.name,
    wa: waDigits,
    email: c.contact.email,
    phone: phone.replace(/[^\d+]/g, ""),
    book: c.primaryLink.url && /book|reserv|appoint/i.test(c.primaryLink.label) ? c.primaryLink.url : c.secondaryLink.url && /book|reserv|appoint/i.test(c.secondaryLink.label) ? c.secondaryLink.url : "",
    seasonal: opts.type !== "clinic",
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.name)} · Homepage concept</title>
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${font.url}&display=swap" rel="stylesheet">
<style>
:root{--primary:${c.theme.primary};--accent:${c.theme.accent};--hero-ink:${heroInk};--ink:#1b1210;--paper:#fffdf8;--soft:color-mix(in srgb,var(--primary) 14%,#fff);--line:color-mix(in srgb,var(--primary) 30%,#e8e2d8);--display:"${font.display}",Georgia,serif;--body:"${font.body}",system-ui,sans-serif;--heat:0}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:76px}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 var(--body);overflow-x:clip}
img{max-width:100%;display:block}
a{color:inherit}
h1,h2,h3{font-family:var(--display);font-weight:700;line-height:1.04;margin:0;text-wrap:balance}
p{margin:0}
.wrap{max-width:1200px;margin:0 auto;padding-inline:max(5vw,18px)}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.muted{color:color-mix(in srgb,var(--ink) 68%,transparent)}
.concept{background:var(--accent);color:#fff;font-size:13px;text-align:center;padding:7px 12px}
header{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--paper) 92%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;height:68px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--display);font-size:22px}
.brand img{width:40px;height:40px;border-radius:50%;object-fit:cover;background:#fff}
.nav{display:flex;align-items:center;gap:24px;font-weight:500;font-size:15px}
.nav a{text-decoration:none}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 24px;border-radius:999px;font:600 16px/1 var(--body);text-decoration:none;border:2px solid transparent;cursor:pointer;white-space:nowrap}
.btn-ink{background:var(--accent);color:#fff}
.btn-line{border-color:currentColor;background:transparent}
.btn-wa{background:#1f8f4e;color:#fff}
.btn-sm{min-height:42px;padding:0 18px;font-size:15px}
.hero{background:var(--primary);color:var(--hero-ink);overflow:hidden;filter:hue-rotate(calc(var(--heat) * -12deg)) saturate(calc(1 + var(--heat) * .12));transition:filter .5s ease}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:32px;align-items:center;padding-block:64px 72px}
.hero h1{font-size:clamp(46px,7.4vw,98px);letter-spacing:-.01em}
.hero .lead{max-width:36ch;margin-top:18px;font-size:clamp(18px,1.6vw,21px)}
.ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.hero .btn-ink{background:var(--hero-ink);color:var(--primary)}
.dial{margin-top:30px;max-width:520px;background:#fff;color:var(--ink);border-radius:22px;padding:18px 20px 16px;box-shadow:0 18px 40px rgba(0,0,0,.16)}
.dial-top{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.dial-top label{font-weight:700}
.dial-level{font-family:var(--display);font-size:26px;color:#c4381e}
.dial input{width:100%;margin:12px 0 6px;accent-color:#c4381e;height:28px}
.dial-scale{display:flex;justify-content:space-between;font-size:13px;opacity:.7}
.hero-pic{position:relative;justify-self:center;width:min(100%,520px)}
.hero-pic.cutout{aspect-ratio:1}
.hero-pic.cutout::before{content:"";position:absolute;inset:4%;border-radius:50%;background:#fff;box-shadow:0 40px 70px rgba(0,0,0,.25)}
.hero-pic.cutout img{position:relative;width:100%;height:100%;object-fit:contain}
.hero-pic.photo img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:28px;box-shadow:0 30px 60px rgba(0,0,0,.25)}
.hero-pic.mark{aspect-ratio:1;display:grid;place-items:center;align-content:center;gap:14px;border-radius:50%;background:var(--accent);color:var(--primary);box-shadow:inset 0 0 0 14px color-mix(in srgb,var(--primary) 35%,transparent),0 40px 70px rgba(0,0,0,.25);text-align:center;padding:12%}
.mark-letters{font-family:var(--display);font-size:clamp(90px,14vw,190px);line-height:.85;letter-spacing:-.02em}
.mark-name{font-size:clamp(14px,1.3vw,17px);font-weight:600;color:#fff;opacity:.9;max-width:24ch}
.panel.noimg{grid-template-columns:minmax(0,1fr)}
.panel.noimg .panel-pic{display:none}
.panel.noimg .items{columns:2;column-gap:32px}
.panel.noimg .items li{break-inside:avoid}
.rating{position:absolute;right:-6px;top:4%;background:var(--accent);color:#fff;border-radius:18px;padding:12px 16px;text-decoration:none;line-height:1.25;box-shadow:0 14px 30px rgba(0,0,0,.3)}
.rating b{display:block;font-family:var(--display);font-size:28px}
.rating span{font-size:13px}
.pick{padding:92px 0}
.pick h2,.plan h2,.visit h2{font-size:clamp(36px,4.8vw,60px)}
.tabs{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}
.tab{min-height:46px;padding:0 20px;border-radius:999px;border:2px solid var(--accent);background:transparent;color:var(--accent);font:600 16px var(--body);cursor:pointer}
.tab[aria-selected="true"]{background:var(--accent);color:#fff}
.panel{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:40px;align-items:center;margin-top:30px;background:var(--soft);border-radius:36px;padding:clamp(22px,4vw,48px)}
.panel-pic img{width:100%;max-height:420px;object-fit:contain}
.panel-pic.photo img{object-fit:cover;aspect-ratio:4/3;border-radius:24px}
.panel h3{font-size:clamp(30px,3.4vw,44px)}
.panel .muted{margin:10px 0 18px;max-width:44ch}
.items{list-style:none;margin:0 0 24px;padding:0}
.items li{padding:12px 0;border-bottom:1px solid var(--line);font-size:19px;font-weight:500}
.items li:first-child{border-top:1px solid var(--line)}
.promises{background:var(--accent);color:#fff;padding:84px 0}
.promise-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 64px}
.promise-grid h3{font-size:clamp(32px,3.8vw,48px)}
.promise-grid p{margin-top:8px;max-width:40ch;opacity:.85}
.season{background:#c4381e;color:#fff3e4;display:none}
.season .wrap{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:28px;align-items:center;padding-block:32px}
.count{font-family:var(--display);font-size:clamp(60px,9vw,104px);line-height:.9;color:#ffe6a6}
.season h2{font-size:clamp(26px,3vw,38px)}
.season .btn{background:#fff3e4;color:#c4381e}
.plan{padding:92px 0}
.plan-grid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:48px;align-items:start}
.plan-grid > div > p{margin-top:14px;max-width:42ch}
.planner{background:var(--accent);color:#fff;border-radius:32px;padding:clamp(22px,3.5vw,40px);display:grid;gap:22px}
.field{display:grid;gap:8px}
.field > span{font-weight:700}
.stepper{display:flex;align-items:center;gap:14px}
.stepper button{width:48px;height:48px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:transparent;color:#fff;font-size:24px;cursor:pointer}
.stepper output{font-family:var(--display);font-size:42px;min-width:2.4ch;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{min-height:44px;padding:0 16px;border-radius:999px;border:2px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:600 15px var(--body);cursor:pointer}
.chip[aria-pressed="true"]{background:var(--primary);border-color:var(--primary);color:var(--ink)}
.planner input{min-height:48px;border-radius:14px;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;padding:0 14px;font:16px var(--body);color-scheme:dark}
.result{background:rgba(0,0,0,.22);border-radius:20px;padding:18px 20px;display:grid;gap:14px}
.result p{font-size:18px}
.result .btn-line{color:#fff}
.visit{padding:92px 0}
.visit-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:48px}
.visit-grid > div > p{margin-top:14px;max-width:44ch}
.contact{display:grid;align-content:start}
.contact a{display:flex;justify-content:space-between;gap:12px;padding:16px 0;border-bottom:1px solid var(--line);text-decoration:none;font-size:18px}
.contact span{opacity:.6;font-size:15px}
footer{background:var(--accent);color:rgba(255,255,255,.8);font-size:15px;padding:40px 0 120px}
footer .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}
.dock{display:none}
@media (max-width:960px){
  .nav a:not(.btn){display:none}
  .hero-grid,.panel,.plan-grid,.visit-grid{grid-template-columns:minmax(0,1fr)}
  .hero-grid{padding-block:40px 56px}
  .hero-pic{width:min(100%,380px);order:-1}
  .season .wrap{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:600px){
  body{font-size:16px}
  .panel.noimg .items{columns:1}
  .nav .btn{display:none}
  .promise-grid{grid-template-columns:minmax(0,1fr);gap:32px}
  .pick,.plan,.visit{padding:64px 0}
  .dock{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);position:fixed;inset:auto 0 0 0;z-index:40;background:var(--accent);padding:8px 6px calc(8px + env(safe-area-inset-bottom))}
  .dock a{display:grid;justify-items:center;color:#fff;text-decoration:none;font-size:13px;font-weight:600;padding:12px 0}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.hero{transition:none}}
</style>
</head>
<body>
<div class="concept">${esc(opts.banner)}</div>
<header><div class="wrap bar">
  <a class="brand" href="#top">${c.logo ? `<img src="${safeUrl(c.logo)}" alt="">` : ""}${esc(c.name)}</a>
  <nav class="nav" aria-label="Main">
    ${c.highlights.length ? `<a href="#offer">${opts.type === "restaurant" ? "Menu" : "What we offer"}</a>` : ""}
    <a href="#plan">${esc(c.planner.title)}</a>
    <a href="#visit">Find us</a>
    ${firstLink.url ? link(firstLink.url, firstLink.label, "btn-ink btn-sm") : ""}
  </nav>
</div></header>
<main id="top">
<section class="hero" id="hero"><div class="wrap hero-grid">
  <div>
    <h1>${esc(c.headline)}</h1>
    ${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ""}
    ${
      c.spiceDial
        ? `<div class="dial"><div class="dial-top"><label for="heat">How hot do you like it?</label><span class="dial-level" id="heat-level" aria-live="polite">Mild</span></div>
      <input id="heat" type="range" min="0" max="3" step="1" value="0" aria-describedby="heat-note">
      <div class="dial-scale" aria-hidden="true"><span>Mild</span><span>Medium</span><span>Hot</span><span>Extra hot</span></div>
      <p id="heat-note" style="margin-top:10px;font-size:15px">All the flavour, gentle on the tongue. Just ask when you order.</p></div>`
        : ""
    }
    <div class="ctas">${link(c.primaryLink.url, c.primaryLink.label, "btn-ink")}${link(c.secondaryLink.url, c.secondaryLink.label, "btn-line")}</div>
  </div>
  ${
    c.heroImage
      ? `<div class="hero-pic ${isCutout(c.heroImage) ? "cutout" : "photo"}"><img src="${safeUrl(c.heroImage)}" alt="${esc(c.name)}">${ratingBadge}</div>`
      : `<div class="hero-pic mark" aria-hidden="true"><span class="mark-letters">${esc(initials)}</span><span class="mark-name">${esc(c.name)}</span>${ratingBadge}</div>`
  }
</div></section>
${picker}
${promises}
<section class="season" id="season" aria-label="Season"><div class="wrap">
  <div class="count" id="count"></div>
  <div><h2 id="count-label"></h2><p style="margin-top:6px">Plans for the season? Book early, as places fill up fast.</p></div>
  ${data.book ? link(data.book, "Book your place", "") : waDigits ? link(`https://wa.me/${waDigits}`, "Message us", "") : ""}
</div></section>
<section class="plan" id="plan"><div class="wrap plan-grid">
  <div><h2>${esc(c.planner.title)}</h2><p class="muted">${esc(c.planner.lead)}</p></div>
  <form class="planner" id="planner" onsubmit="return false"></form>
</div></section>
<section class="visit" id="visit"><div class="wrap visit-grid">
  <div>
    <h2>${esc(c.contact.address || "Get in touch")}</h2>
    <div class="ctas">${link(c.contact.mapsUrl, "Get directions", "btn-ink")}${waDigits ? link(`https://wa.me/${waDigits}`, "WhatsApp us", "btn-wa") : ""}</div>
  </div>
  <div class="contact">${contactRows}</div>
</div></section>
</main>
<footer><div class="wrap"><span>${esc(c.name)}</span><span>Concept by <a href="https://emmanuelfaniyi.vercel.app" target="_blank" rel="noreferrer">Emmanuel Faniyi</a></span></div></footer>
<nav class="dock" aria-label="Quick actions">
  ${c.primaryLink.url ? `<a href="${safeUrl(c.primaryLink.url)}" target="_blank" rel="noreferrer">${esc(c.primaryLink.label.split(" ")[0])}</a>` : ""}
  ${waDigits ? `<a href="https://wa.me/${esc(waDigits)}" target="_blank" rel="noreferrer">WhatsApp</a>` : ""}
  ${phone ? `<a href="tel:${esc(phone.replace(/[^\d+]/g, ""))}">Call</a>` : ""}
</nav>
<script type="application/json" id="data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>
{
  const D = JSON.parse(document.getElementById("data").textContent);
  const $ = (id) => document.getElementById(id);
  const el = (tag, props) => Object.assign(document.createElement(tag), props);

  // Heat dial
  const heat = $("heat");
  if (heat) {
    const levels = [["Mild","All the flavour, gentle on the tongue. Just ask when you order."],["Medium","A warm, steady glow."],["Hot","Proper heat that builds with every bite."],["Extra hot","For the brave. The kitchen will turn it all the way up."]];
    heat.addEventListener("input", () => {
      const v = Number(heat.value);
      $("hero").style.setProperty("--heat", v);
      $("heat-level").textContent = levels[v][0];
      $("heat-note").textContent = levels[v][1];
    });
  }

  // Picker
  const tabs = $("tabs");
  if (tabs && D.highlights.length) {
    const show = (i) => {
      const h = D.highlights[i];
      const pic = $("panel-pic");
      pic.replaceChildren();
      pic.className = "panel-pic" + (/\\.png(\\?|$)/i.test(h.image) ? "" : " photo");
      if (h.image) pic.append(el("img", { src: h.image, alt: h.heading || h.title }));
      $("panel").classList.toggle("noimg", !h.image);
      $("panel-heading").textContent = h.heading || h.title;
      $("panel-text").textContent = h.text;
      $("panel-items").replaceChildren(...h.items.map((t) => el("li", { textContent: t })));
      [...tabs.children].forEach((t, j) => { t.setAttribute("aria-selected", String(i === j)); t.tabIndex = i === j ? 0 : -1; });
    };
    D.highlights.forEach((h, i) => {
      const b = el("button", { type: "button", className: "tab", textContent: h.title });
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => show(i));
      b.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const n = (i + (e.key === "ArrowRight" ? 1 : D.highlights.length - 1)) % D.highlights.length;
        show(n); tabs.children[n].focus();
      });
      tabs.append(b);
    });
    show(0);
  }

  // Seasonal countdown, December only
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (D.seasonal && now.getMonth() === 11) {
    let target = new Date(now.getFullYear(), 11, 25), label = "Christmas";
    if (today > target) { target = new Date(now.getFullYear() + 1, 0, 1); label = "New Year"; }
    const days = Math.round((target - today) / 86400000);
    $("count").textContent = days === 0 ? "Today" : String(days);
    $("count-label").textContent = days === 0 ? "It's " + label + "!" : (days === 1 ? "day" : "days") + " until " + label;
    $("season").style.display = "block";
  }

  // Planner: writes the visitor's message for them
  const form = $("planner");
  const send = (message) => D.wa ? "https://wa.me/" + D.wa + "?text=" + encodeURIComponent(message)
    : D.email ? "mailto:" + D.email + "?subject=" + encodeURIComponent("Enquiry") + "&body=" + encodeURIComponent(message)
    : D.phone ? "tel:" + D.phone : "";
  const channel = D.wa ? "Send on WhatsApp" : D.email ? "Send by email" : "Call us";
  const state = { size: 4, choice: "", date: "", time: "" };
  const chipsField = (label, options, key) => {
    const field = el("div", { className: "field" });
    field.append(el("span", { textContent: label }));
    const row = el("div", { className: "chips" });
    options.forEach((o, i) => {
      const c = el("button", { type: "button", className: "chip", textContent: o });
      c.setAttribute("aria-pressed", String(i === 0));
      c.addEventListener("click", () => { state[key] = o; [...row.children].forEach((x) => x.setAttribute("aria-pressed", String(x === c))); render(); });
      row.append(c);
    });
    state[key] = options[0];
    field.append(row);
    return field;
  };
  const dateField = (label) => {
    const f = el("label", { className: "field" });
    f.append(el("span", { textContent: label }));
    const pad = (n) => String(n).padStart(2, "0");
    const input = el("input", { type: "date", min: today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate()) });
    input.addEventListener("change", () => { state.date = input.value; render(); });
    f.append(input);
    return f;
  };
  const niceDate = () => {
    if (!state.date) return "";
    const [y, m, d] = state.date.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  };
  const offerNames = D.highlights.map((h) => h.title).slice(0, 5);
  if (D.planner === "group") {
    const f = el("div", { className: "field" });
    f.append(el("span", { textContent: "How many people?" }));
    const row = el("div", { className: "stepper" });
    const out = el("output", { textContent: "4" });
    const less = el("button", { type: "button", textContent: "−", ariaLabel: "Fewer people" });
    const more = el("button", { type: "button", textContent: "+", ariaLabel: "More people" });
    less.addEventListener("click", () => { state.size = Math.max(1, state.size - 1); out.textContent = state.size; render(); });
    more.addEventListener("click", () => { state.size = Math.min(300, state.size + 1); out.textContent = state.size; render(); });
    row.append(less, out, more); f.append(row); form.append(f);
    form.append(chipsField("What's the occasion?", ["Dinner out", "Family meal", "Office lunch", "A celebration", "Catering an event"], "choice"));
    form.append(dateField("Which day?"));
  } else if (D.planner === "appointment") {
    form.append(chipsField("What do you need?", offerNames.length ? offerNames : ["A consultation"], "choice"));
    form.append(dateField("Which day suits you?"));
    form.append(chipsField("What time of day?", ["Morning", "Afternoon", "Evening"], "time"));
  } else {
    form.append(chipsField("What do you need?", offerNames.length ? offerNames : ["A quote"], "choice"));
    form.append(dateField("When do you need it?"));
  }
  const result = el("div", { className: "result" });
  const text = el("p");
  const actions = el("div", { className: "ctas" });
  actions.style.marginTop = "0";
  result.append(text, actions);
  form.append(result);
  const btn = (href, label, cls) => href ? el("a", { className: "btn " + cls, href, textContent: label, target: href.startsWith("http") ? "_blank" : "", rel: "noreferrer" }) : null;
  function render() {
    const when = niceDate();
    let message, summary, primary = null;
    if (D.planner === "group") {
      const big = state.size > 10 || state.choice === "Catering an event";
      message = "Hello " + D.name + ", I'd like to plan " + state.choice.toLowerCase() + " for " + state.size + (state.size === 1 ? " person" : " people") + (when ? " on " + when : "") + ". Could you help with the menu and booking?";
      summary = big ? state.choice + " for " + state.size + (when ? ", " + when : "") + ". For a group this size, the team will plan it with you. Your message is already written."
        : "A table for " + state.size + (when ? " on " + when : "") + ". Book it online and you'll get a confirmation straight away.";
      if (!big && D.book) primary = btn(D.book, "Reserve this table", "btn-ink");
    } else if (D.planner === "appointment") {
      message = "Hello " + D.name + ", I'd like to book " + state.choice.toLowerCase() + (when ? " on " + when : "") + ", " + state.time.toLowerCase() + " if possible.";
      summary = state.choice + (when ? ", " + when : "") + ", " + state.time.toLowerCase() + ". Your request is already written.";
      if (D.book) primary = btn(D.book, "Book online", "btn-ink");
    } else {
      message = "Hello " + D.name + ", I'd like a quote for " + state.choice.toLowerCase() + (when ? ", needed by " + when : "") + ".";
      summary = state.choice + (when ? ", by " + when : "") + ". Your request is already written.";
    }
    text.textContent = summary;
    actions.replaceChildren(...[primary, btn(send(message), channel, primary ? "btn-line" : "btn-wa")].filter(Boolean));
    if (primary) primary.style.cssText = "background:var(--primary);color:var(--ink)";
  }
  render();
}
</script>
</body>
</html>`;
}
