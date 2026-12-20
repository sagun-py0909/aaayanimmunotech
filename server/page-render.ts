// Plain semantic HTML placed inside #root on the first response so search engines and AI crawlers
// read every heading, specification, FAQ and internal link without executing JavaScript.
// React replaces #root cleanly on load. Mirrors server/blog-render.ts.
import type { Block, ContentPage, Faq } from "../shared/content-types";
import { buyerNote, cityPages, locationsIndex } from "../shared/locations";
import { normalisePath } from "../shared/seo";
import {
  catalogue,
  contact,
  equipmentPages,
  guideGroups,
  guideLabels,
  guides,
  plainText,
  productsForLegacyCategory,
  sectors,
  stats,
} from "../shared/site";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const breadcrumb = (trail: [string, string][]) =>
  `<nav aria-label="Breadcrumb">${trail
    .map(([label, href], i) => (i < trail.length - 1 ? `<a href="${href}">${escapeHtml(label)}</a>` : `<span>${escapeHtml(label)}</span>`))
    .join(" / ")}</nav>`;

const renderFaqs = (faqs: Faq[]) =>
  faqs.length
    ? `<section><h2>Frequently asked questions</h2>${faqs
        .map((faq) => `<details><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`)
        .join("")}</section>`
    : "";

const renderBlocks = (blocks: Block[]) =>
  blocks
    .map((block) => {
      if (block.type === "p") return `<p>${block.html}</p>`;
      if (block.type === "list") return `<ul>${block.items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
      if (block.type === "table") {
        const caption = block.caption ? `<caption>${escapeHtml(block.caption)}</caption>` : "";
        const head = block.head.length ? `<thead><tr>${block.head.map((c) => `<th>${c}</th>`).join("")}</tr></thead>` : "";
        const rows = block.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
        return `<table>${caption}${head}<tbody>${rows}</tbody></table>`;
      }
      return `<div>${block.cards
        .map(
          (card) =>
            `<article><h3>${escapeHtml(card.title)}</h3><p>${card.body}</p>${
              card.link ? `<p><a href="${card.link.href}">${escapeHtml(card.link.label)}</a></p>` : ""
            }</article>`,
        )
        .join("")}</div>`;
    })
    .join("");

const siteNav = () =>
  `<header><nav aria-label="Primary"><a href="/">AAAyan Immunotech</a> · <a href="/products">Products</a> · <a href="/sectors">Sectors</a> · <a href="/locations">Locations</a> · <a href="/guides">Buying guides</a> · <a href="/blog">Blog</a> · <a href="/support">Support</a> · <a href="/contact">Contact</a></nav></header>`;

const siteFooter = () =>
  `<footer><p>${escapeHtml(contact.region)} · <a href="mailto:${contact.email}">${contact.email}</a> · <a href="tel:${contact.phone.replace(/\s/g, "")}">${escapeHtml(contact.phone)}</a></p><nav aria-label="Equipment and guides">${equipmentPages
    .map((p) => `<a href="/equipment/${p.slug}">${escapeHtml(p.breadcrumb)}</a>`)
    .join(" · ")} · ${guides.map((g) => `<a href="/guides/${g.slug}">${escapeHtml(guideLabels[g.slug] ?? g.breadcrumb)}</a>`).join(" · ")}</nav><nav aria-label="Locations">${cityPages.map((c) => `<a href="/locations/${c.slug}">Wellness equipment in ${escapeHtml(c.city)}</a>`).join(" · ")}</nav></footer>`;

const wrap = (body: string) => `<div class="blog-ssr">${siteNav()}<main>${body}</main>${siteFooter()}</div>`;

function renderHome(): string {
  const productsHtml = catalogue
    .slice(0, 6)
    .map((p) => `<li><a href="/products/${p.id}"><strong>${escapeHtml(p.name)}</strong></a> — ${escapeHtml(p.type)}. ${escapeHtml(p.description)}</li>`)
    .join("");
  const sectorsHtml = sectors
    .map((s) => `<li><a href="/sectors/${s.slug}"><strong>${escapeHtml(s.title)}</strong></a> — ${escapeHtml(s.subtitle)}</li>`)
    .join("");
  const statsHtml = stats.map((st) => `<li><strong>${escapeHtml(st.value)}</strong> ${escapeHtml(st.label)} — ${escapeHtml(st.body)}</li>`).join("");
  const guidesHtml = guideGroups
    .flatMap((g) => g.slugs)
    .map((slug) => `<li><a href="/guides/${slug}">${escapeHtml(guideLabels[slug] ?? slug)}</a></li>`)
    .join("");

  return wrap(`
    <h1>Wellness &amp; recovery equipment supplier in India.</h1>
    <p>AAAyan Immunotech specifies, installs and services hyperbaric oxygen chambers, whole body cryotherapy chambers and commercial red light therapy beds across India.</p>
    <p><a href="/products">Explore all systems</a> · <a href="/contact">Request a quotation</a></p>
    <section><h2>Featured recovery &amp; longevity systems</h2><ul>${productsHtml}</ul><p><a href="/products">View all ${catalogue.length} products</a></p></section>
    <section><h2>By the numbers</h2><ul>${statsHtml}</ul></section>
    <section><h2>Sectors we install in</h2><ul>${sectorsHtml}</ul></section>
    <section><h2>Buying guides &amp; cost planning</h2><ul>${guidesHtml}</ul></section>
  `);
}

function renderProductsIndex(): string {
  const items = catalogue
    .map((p) => `<li><a href="/products/${p.id}"><h2>${escapeHtml(p.name)}</h2></a><p>${escapeHtml(p.type)} — ${escapeHtml(p.description)}</p></li>`)
    .join("");
  return wrap(`${breadcrumb([["Home", "/"], ["Products", "/products"]])}<h1>Wellness Equipment Supplier India — Full Product Range</h1><p>Infrared sauna, HBOT, floatation, PEMF, red light and cryotherapy systems for wellness and clinical spaces across India.</p><ul>${items}</ul>`);
}

function renderProductDetail(id: string): string | null {
  const product = catalogue.find((p) => p.id === id);
  if (!product) return null;
  const specs = product.specs.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("");
  const features = product.features.map((f) => `<li><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.body)}</p></li>`).join("");
  const gains = product.gains.map((g) => `<li><h3>${escapeHtml(g.title)}</h3><p>${escapeHtml(g.body)}</p></li>`).join("");
  const suited = sectors
    .filter((s) => product.sectors.includes(s.slug))
    .map((s) => `<a href="/sectors/${s.slug}">${escapeHtml(s.title)}</a>`)
    .join(" · ");

  return wrap(`
    ${breadcrumb([["Home", "/"], ["Products", "/products"], [product.name, `/products/${product.id}`]])}
    <p>${escapeHtml(product.type)}</p>
    <h1>${escapeHtml(product.name)}</h1>
    <p>${escapeHtml(product.headline)}</p>
    <p>${escapeHtml(product.description)}</p>
    <p><a href="/contact?product=${encodeURIComponent(product.id)}">Request a quotation</a></p>
    <section><h2>Specifications</h2><dl>${specs}</dl></section>
    ${features ? `<section><h2>What the system does</h2><ul>${features}</ul></section>` : ""}
    ${gains ? `<section><h2>Commercial outcomes</h2><ul>${gains}</ul></section>` : ""}
    ${suited ? `<section><h2>Suited to</h2><p>${suited}</p></section>` : ""}
  `);
}

function renderContentPage(page: ContentPage, section: string, sectionHref: string): string {
  const ledes = page.ledes.map((l) => `<p>${l}</p>`).join("");
  const sections = page.sections.map((s) => `<section><h2>${plainText(s.headingHtml)}</h2>${renderBlocks(s.blocks)}</section>`).join("");
  const products = page.kind === "equipment" ? productsForLegacyCategory(page.slug) : [];
  const productList = products.length
    ? `<section><h2>Models in this category</h2><ul>${products.map((p) => `<li><a href="/products/${p.id}">${escapeHtml(p.name)}</a> — ${escapeHtml(p.description)}</li>`).join("")}</ul></section>`
    : "";
  return wrap(`
    ${breadcrumb([["Home", "/"], [section, sectionHref], [page.breadcrumb, page.kind === "guide" ? `/guides/${page.slug}` : `/equipment/${page.slug}`]])}
    <h1>${plainText(page.headingHtml)}</h1>
    ${ledes}
    ${productList}
    ${sections}
    ${renderFaqs(page.faqs)}
  `);
}

function renderSectorsIndex(): string {
  const items = sectors
    .map((s) => `<li><a href="/sectors/${s.slug}"><h2>${escapeHtml(s.title)}</h2></a><p>${escapeHtml(s.subtitle)}</p><p>${escapeHtml(s.description)}</p></li>`)
    .join("");
  return wrap(`${breadcrumb([["Home", "/"], ["Sectors", "/sectors"]])}<h1>Sectors We Install In</h1><p>Wellness infrastructure for medical clinics, hotels and spas, sports facilities, corporate campuses and private residences.</p><ul>${items}</ul>`);
}

function renderSectorDetail(slug: string): string | null {
  const sector = sectors.find((s) => s.slug === slug);
  if (!sector) return null;
  const features = sector.features.map((f) => `<li><h3>${escapeHtml(f.name)}</h3><p>${escapeHtml(f.description)}</p></li>`).join("");
  const specs = sector.specs.map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`).join("");
  return wrap(`
    ${breadcrumb([["Home", "/"], ["Sectors", "/sectors"], [sector.title, `/sectors/${sector.slug}`]])}
    <h1>${plainText(sector.headingHtml)}</h1>
    <p>${escapeHtml(sector.subtitle)}</p>
    <p>${escapeHtml(sector.description)}</p>
    <section><h2>Equipment &amp; capabilities</h2><ul>${features}</ul></section>
    <section><h2>Specifications</h2><dl>${specs}</dl></section>
    ${renderFaqs(sector.faqs)}
  `);
}

function renderLocationsIndex(): string {
  const items = cityPages
    .map((c) => `<li><a href="/locations/${c.slug}"><h2>Wellness equipment in ${escapeHtml(c.city)}</h2></a><p>${escapeHtml(c.intro)}</p></li>`)
    .join("");
  return wrap(`${breadcrumb([["Home", "/"], ["Locations", "/locations"]])}<h1>Wellness equipment supply and installation across India</h1><p>${escapeHtml(locationsIndex.intro)}</p><ul>${items}</ul><p><a href="/contact">Request a quotation</a></p>`);
}

function renderCity(slug: string): string | null {
  const page = cityPages.find((c) => c.slug === slug);
  if (!page) return null;
  const notes = page.siteNotes.map((n) => `<li><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.body)}</p></li>`).join("");
  const products = page.products
    .map((id) => catalogue.find((p) => p.id === id))
    .filter((p): p is (typeof catalogue)[number] => Boolean(p))
    .map((p) => `<li><a href="/products/${p.id}">${escapeHtml(p.name)}</a> — ${escapeHtml(p.type)}. ${escapeHtml(p.description)}</li>`)
    .join("");
  const sectorLinks = sectors
    .filter((s) => page.sectors.includes(s.slug))
    .map((s) => `<a href="/sectors/${s.slug}">${escapeHtml(s.title)}</a>`)
    .join(" · ");
  const others = cityPages.filter((c) => c.slug !== page.slug).map((c) => `<a href="/locations/${c.slug}">${escapeHtml(c.city)}</a>`).join(" · ");
  return wrap(`
    ${breadcrumb([["Home", "/"], ["Locations", "/locations"], [page.city, `/locations/${page.slug}`]])}
    <h1>${plainText(page.headingHtml)}</h1>
    <p>${escapeHtml(page.intro)}</p>
    <p>${escapeHtml(buyerNote(page.city))}</p>
    <p>Areas covered include ${escapeHtml(page.areas.join(", "))} and the rest of ${escapeHtml(page.state)}.</p>
    <p><a href="/contact?city=${encodeURIComponent(page.city)}">Request a quotation for ${escapeHtml(page.city)}</a></p>
    <section><h2>Site planning in ${escapeHtml(page.city)}</h2><ul>${notes}</ul></section>
    <section><h2>Systems most requested</h2><ul>${products}</ul></section>
    <section><h2>Sectors</h2><p>${sectorLinks}</p></section>
    ${renderFaqs(page.faqs)}
    <section><h2>Other cities</h2><p>${others}</p></section>
  `);
}

function renderGuidesIndex(): string {
  const items = guides
    .map((g) => `<li><a href="/guides/${g.slug}"><h2>${escapeHtml(guideLabels[g.slug] ?? g.breadcrumb)}</h2></a><p>${escapeHtml(g.metaDescription)}</p></li>`)
    .join("");
  return wrap(`${breadcrumb([["Home", "/"], ["Guides", "/guides"]])}<h1>Wellness Equipment Buying Guides India</h1><p>Cost guides for HBOT, cryotherapy and red light therapy equipment, chamber installation requirements, and how to set up a wellness or recovery centre in India.</p><ul>${items}</ul>`);
}

function renderSupport(): string {
  return wrap(`
    ${breadcrumb([["Home", "/"], ["Support", "/support"]])}
    <h1>Installation, Commissioning &amp; Service Support</h1>
    <p>Site survey, installation, commissioning, operator training and service contracts for hyperbaric, cryotherapy and red light therapy equipment across India.</p>
    <ul>
      <li><h2>Site survey &amp; planning</h2><p>Power, floor loading, access route, ventilation and heat rejection confirmed before an order is placed.</p></li>
      <li><h2>Installation &amp; commissioning</h2><p>Positioning, pressure testing, calibration and handover documentation by our own engineers.</p></li>
      <li><h2>Operator training</h2><p>Operating protocol, contraindication screening and emergency procedure training for your staff.</p></li>
      <li><h2>Service &amp; maintenance</h2><p>Scheduled maintenance and inspection so the equipment stays revenue-generating.</p></li>
    </ul>
    <p><a href="/contact">Contact support</a></p>
  `);
}

function renderContact(): string {
  return wrap(`
    ${breadcrumb([["Home", "/"], ["Contact", "/contact"]])}
    <h1>Request a quotation — AAAyan Immunotech</h1>
    <p>Contact AAAyan Immunotech, wellness equipment supplier in ${escapeHtml(contact.city)}. Send your room dimensions, available electrical supply and expected daily session count for hyperbaric, cryotherapy and red light therapy projects across India.</p>
    <p>Email: <a href="mailto:${contact.email}">${contact.email}</a> · Phone: <a href="tel:${contact.phone.replace(/\s/g, "")}">${escapeHtml(contact.phone)}</a> · ${escapeHtml(contact.region)}</p>
  `);
}

export function renderSeoPage(pathname: string): string {
  const path = normalisePath(pathname);
  if (path === "/") return renderHome();
  if (path === "/products") return renderProductsIndex();
  if (path.startsWith("/products/")) return renderProductDetail(path.slice("/products/".length)) ?? "";
  if (path.startsWith("/equipment/")) {
    const page = equipmentPages.find((p) => p.slug === path.slice("/equipment/".length));
    return page ? renderContentPage(page, "Products", "/products") : "";
  }
  if (path === "/sectors") return renderSectorsIndex();
  if (path.startsWith("/sectors/")) return renderSectorDetail(path.slice("/sectors/".length)) ?? "";
  if (path === "/locations") return renderLocationsIndex();
  if (path.startsWith("/locations/")) return renderCity(path.slice("/locations/".length)) ?? "";
  if (path === "/guides") return renderGuidesIndex();
  if (path.startsWith("/guides/")) {
    const page = guides.find((p) => p.slug === path.slice("/guides/".length));
    return page ? renderContentPage(page, "Guides", "/guides") : "";
  }
  if (path === "/support") return renderSupport();
  if (path === "/contact") return renderContact();
  return "";
}
