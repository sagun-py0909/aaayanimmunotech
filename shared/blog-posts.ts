// Posts that ship with the code. They are the blog's contents until the desk saves its first post
// (see readDatabase in server/store.ts), which keeps them live on hosts with no persistent disk.
// The body is already clean HTML; run it through server/sanitize.ts rules if you edit it by hand.
import type { Post } from "./blog";

export const seedPosts: Post[] = [
  {
    id: 1,
    slug: "hard-shell-vs-soft-shell-hyperbaric-chamber",
    title: "Hard shell vs soft shell hyperbaric chambers: which suits a commercial facility?",
    metaTitle: "Hard Shell vs Soft Shell Hyperbaric Chamber | AAAyan",
    metaDescription: "How hard shell and soft shell hyperbaric chambers differ in pressure, footprint, installation and staffing, and which suits a clinic, gym or hotel in India.",
    excerpt: "The two chamber types look similar on a brochure and behave very differently on site. Pressure range, footprint, installation, staffing and paperwork — what to weigh before you shortlist.",
    coverImage: "/images/photos/hbot-multiplace-interior.webp",
    coverAlt: "Interior of a multiplace hard shell hyperbaric chamber with seating for several occupants",
    category: "Equipment explained",
    tags: ["hyperbaric", "hbot", "buying", "installation"],
    relatedProducts: ["hyperbaric-oxygen-hbot"],
    author: "AAAyan Immunotech",
    status: "published",
    publishAt: "2026-09-25T04:30:00.000Z",
    createdAt: "2026-09-25T04:30:00.000Z",
    updatedAt: "2026-09-25T04:30:00.000Z",
    previousSlugs: [],
    bodyHtml: `<p>When operators first ask us about <a href="/products/hyperbaric-oxygen-hbot">hyperbaric oxygen chambers</a>, the question is usually "which model?". The better first question is "which type?". Hard shell and soft shell chambers look similar in a brochure photograph, but they differ in almost everything that matters on site: the pressure they run at, what the floor has to carry, who needs to be in the room, and what paperwork you should expect from the supplier.</p>
<p>This article sets the two side by side from a facility's point of view. It does not cover clinical use — that is a decision for qualified practitioners — only the equipment and what it asks of the building and the team.</p>
<h2 id="the-short-answer">The short answer</h2>
<p>A <strong>soft shell</strong> chamber is a flexible, zippered enclosure that inflates to a mild pressure. It is lighter, smaller and simpler to install, and it is common in wellness studios, recovery lounges and residences.</p>
<p>A <strong>hard shell</strong> chamber is a rigid pressure vessel — steel, aluminium or acrylic — built to run at higher pressures, with a control console, certified valves and an operator. It is heavier, needs more planning, and is the type specified by clinics and higher-throughput facilities.</p>
<figure>
  <img src="/images/photos/hbot-chamber-residence.webp" alt="A single-occupant hyperbaric chamber installed in a private residence" loading="lazy" decoding="async" />
  <figcaption>A single-occupant chamber in a residential setting. Soft shell units are common where floor loading and access are limited.</figcaption>
</figure>
<h2 id="pressure-range">Pressure range</h2>
<p>Pressure is expressed in atmospheres absolute (ATA). Sea-level air is 1.0 ATA.</p>
<ul>
  <li><strong>Soft shell</strong> chambers typically operate at around 1.3 to 1.5 ATA. The fabric and zips set the ceiling.</li>
  <li><strong>Hard shell</strong> chambers are commonly rated to 2.0 ATA and above, depending on the vessel and its certification.</li>
</ul>
<p>The figure on a specification sheet should be the <em>rated working pressure</em> of that exact model, backed by its certificate. A number without a certificate behind it is marketing.</p>
<h2 id="footprint-and-floor-loading">Footprint and floor loading</h2>
<p>This is where the two types part ways for most buildings.</p>
<table>
  <thead><tr><th>Consideration</th><th>Soft shell</th><th>Hard shell</th></tr></thead>
  <tbody>
    <tr><td>Weight</td><td>Light enough for most upper floors</td><td>Can run from several hundred kilograms to well over a tonne</td></tr>
    <tr><td>Delivery route</td><td>Folds or packs down; fits standard doors and lifts</td><td>Arrives as a rigid vessel; doors, lifts and corridor turns must be measured</td></tr>
    <tr><td>Floor</td><td>Standard commercial slab is usually sufficient</td><td>Point load needs checking by a structural engineer, especially above ground floor</td></tr>
    <tr><td>Room</td><td>Chamber plus clearance to enter and exit</td><td>Chamber, console, service clearance on all sides, and space for supporting plant</td></tr>
  </tbody>
</table>
<p>Our <a href="/guides/installation-requirements">installation requirements guide</a> covers floor loading, power and ventilation in more detail, and it is worth reading before a site visit.</p>
<h2 id="air-oxygen-and-power">Air, oxygen and power</h2>
<p>Both types need a supply of air to pressurise the chamber. Soft shell units usually come with a compact compressor and, where specified, an oxygen concentrator delivering through a mask. Hard shell systems are more involved: a larger compressor, filtration, certified relief valves, and in some configurations a medical-gas supply that brings its own storage and handling rules.</p>
<p>Plan for:</p>
<ul>
  <li>A dedicated electrical circuit, with earthing checked, and a UPS for the control console on hard shell systems</li>
  <li>A location for compressors outside the session room where possible — they are the main source of noise</li>
  <li>Room ventilation and, where oxygen is used, oxygen monitoring</li>
</ul>
<h2 id="staffing-and-operation">Staffing and operation</h2>
<p>A soft shell chamber is designed around simple controls, and many can be operated from inside. A hard shell chamber is run from an external console by a trained operator, who stays with the chamber for the whole session. For a commercial facility, that is a staffing line in the business plan, not a footnote.</p>
<p>Whichever you choose, ask what training the supplier provides at handover, who is certified to operate the unit, and what the written operating and emergency procedures look like. We include operator training in every <a href="/support">commissioning</a>.</p>
<h2 id="certificates-to-ask-for">Certificates to ask for</h2>
<blockquote>Ask for the pressure vessel certificate before you ask for the brochure.</blockquote>
<p>For hard shell chambers, ask for the design standard the vessel is built to — PVHO-1 is the one most often cited for vessels that people occupy — along with the pressure test records and the certificates for the relief valves. For both types, ask about electrical safety certification, whether the unit is registered as a medical device where its intended use requires it, and what the warranty and service terms cover.</p>
<p>A supplier who cannot produce these on request is telling you something.</p>
<h2 id="which-suits-which-facility">Which suits which facility?</h2>
<p>There is no universal answer, but the pattern we see across projects in India is consistent:</p>
<ul>
  <li><strong>Wellness studios, spas and hotels</strong> — often soft shell, where the room is small, the floor is upstairs and the service is part of a wider menu. See <a href="/sectors/gyms-spas-hotels">gyms, spas and hotels</a>.</li>
  <li><strong>Residences</strong> — usually soft shell, for the same reasons. See <a href="/sectors/personal-residential">personal and residential</a>.</li>
  <li><strong>Clinics and hospitals</strong> — hard shell, operated by trained staff under clinical governance. See <a href="/sectors/clinical-medical">clinical and medical</a>.</li>
  <li><strong>Sports and performance centres</strong> — either, decided by throughput, space and staffing. See <a href="/sectors/sports-performance">sports and performance</a>.</li>
</ul>
<h2 id="next-steps">Next steps</h2>
<p>If you are comparing options, start with the room rather than the chamber: its floor, its access, its power and who will run it. The <a href="/guides/hbot-buying-guide">HBOT equipment cost guide</a> explains what drives the quotation, and a <a href="/contact?product=hyperbaric-oxygen-hbot">site-specific quotation</a> from us starts with exactly those questions.</p>`,
  },
  {
    id: 2,
    slug: "electric-vs-nitrogen-cryotherapy-chamber-india",
    title: "Electric vs nitrogen cryotherapy chambers: running costs, safety and room requirements",
    metaTitle: "Electric vs Nitrogen Cryotherapy Chamber India | AAAyan",
    metaDescription: "Compare electric whole body cryotherapy chambers and nitrogen cryo cabins in India: power, ventilation, liquid nitrogen supply, safety and operating cost.",
    excerpt: "Both drop skin temperature in three minutes, but they ask completely different things of your building, your staff and your monthly operating budget.",
    coverImage: "/images/photos/cryo-whole-body-cabin.webp",
    coverAlt: "Electric whole body cryotherapy cabin with blue interior lighting",
    category: "Equipment explained",
    tags: ["cryotherapy", "whole body cryo", "buying", "installation"],
    relatedProducts: ["whole-body-cryotherapy-chambers", "partial-body-cryo", "localized-cryotherapy-chillers"],
    author: "AAAyan Immunotech",
    status: "published",
    publishAt: "2026-10-18T04:30:00.000Z",
    createdAt: "2026-10-18T04:30:00.000Z",
    updatedAt: "2026-10-18T04:30:00.000Z",
    previousSlugs: [],
    bodyHtml: `<p>When facilities shortlist <a href="/equipment/cryotherapy-chambers">cryotherapy chambers in India</a>, the first fork in the road is whether to specify a nitrogen-free <a href="/products/whole-body-cryotherapy-chambers">electric whole body cryo cabin</a> or a liquid-nitrogen <a href="/products/partial-body-cryo">partial body cryo unit</a>. Both deliver a two-to-three-minute cold exposure session, yet their utility requirements, ongoing consumables and room safety rules are very different.</p>
<h2 id="how-each-system-cools">How each system cools</h2>
<p>A <strong>nitrogen cryosauna</strong> cools the cabin by evaporating liquid nitrogen stored in pressurised dewars. The user's head remains above the cabin rim so they breathe room air.</p>
<p>An <strong>electric cryotherapy chamber</strong> uses closed-loop refrigeration compressors and heat exchangers to chill breathable air inside an enclosed walk-in cabin — no liquid nitrogen enters the building.</p>
<h2 id="side-by-side-comparison">Side-by-side comparison for Indian facilities</h2>
<table>
  <thead><tr><th>Factor</th><th>Electric Whole Body Cryo</th><th>Nitrogen Partial Body Cryo</th></tr></thead>
  <tbody>
    <tr><td>Consumables</td><td>Electricity only — no gas deliveries</td><td>Liquid nitrogen dewar refills and evaporation loss</td></tr>
    <tr><td>Power requirement</td><td>Dedicated three-phase commercial supply</td><td>Standard single-phase supply for controls and fans</td></tr>
    <tr><td>Ventilation &amp; sensors</td><td>Heat rejection / exhaust for chillers</td><td>Forced room exhaust and oxygen-depletion alarm</td></tr>
    <tr><td>Head exposure</td><td>Full-body walk-in, uniform temperature</td><td>Head outside the cabin</td></tr>
    <tr><td>Best suited to</td><td>High-throughput clubs, hospitals, hotels</td><td>Lower daily volume or sites without 3-phase power</td></tr>
  </tbody>
</table>
<h2 id="operating-cost-and-supply-chain">Operating cost and supply chain</h2>
<p>In metro cities, liquid nitrogen is readily available, but dewar boil-off means you pay for gas even on quiet days. An electric chamber carries a higher upfront equipment price, yet the per-session marginal cost drops sharply once you run more than eight to ten sessions a day. Our <a href="/guides/cryotherapy-buying-guide">cryotherapy buying guide</a> breaks down these capital vs operating trade-offs.</p>
<h2 id="installation-checks">What to verify before ordering</h2>
<ul>
  <li>Confirm whether three-phase power and outdoor condenser/heat-rejection routing are available in the <a href="/guides/installation-requirements">installation requirements</a>.</li>
  <li>For nitrogen rooms, plan dewar delivery access (service lift or ground-floor roll-in) and mandatory oxygen monitoring.</li>
  <li>Match the unit to your target audience — <a href="/sectors/sports-performance">sports performance centres</a> often favour electric walk-in cabins for back-to-back squad recovery.</li>
</ul>
<h2 id="next-steps">Requesting a room-matched specification</h2>
<p>Share your room dimensions, floor level and electrical capacity via our <a href="/contact?product=whole-body-cryotherapy-chambers">quotation form</a>, and our engineers will confirm which architecture fits your site.</p>`,
  },
  {
    id: 3,
    slug: "red-light-therapy-bed-wavelengths-and-roi",
    title: "Commercial red light therapy beds: wavelengths, irradiance and room ROI",
    metaTitle: "Commercial Red Light Therapy Bed Guide & ROI | AAAyan",
    metaDescription: "What to check when buying a commercial red light therapy bed in India: 660nm and 850nm wavelengths, irradiance, session throughput and payback.",
    excerpt: "Not all LED beds are built equal. Here is how wavelength mix, irradiance at skin distance and cooling design determine both session quality and commercial payback.",
    coverImage: "/images/photos/red-light-bed.webp",
    coverAlt: "Full-body commercial red light photobiomodulation therapy bed with canopy open",
    category: "Buying guides",
    tags: ["red light therapy", "photobiomodulation", "pbm", "buying"],
    relatedProducts: ["red-light-pbm-therapy-beds", "red-light-panel"],
    author: "AAAyan Immunotech",
    status: "published",
    publishAt: "2026-11-05T04:30:00.000Z",
    createdAt: "2026-11-05T04:30:00.000Z",
    updatedAt: "2026-11-05T04:30:00.000Z",
    previousSlugs: [],
    bodyHtml: `<p>Among all recovery modalities, a <a href="/products/red-light-pbm-therapy-beds">commercial red light therapy bed</a> is often the easiest room to add to an existing clinic, gym or hotel spa. It needs no plumbing, no gas cylinders and minimal supervision. However, brochure specs vary widely — knowing which numbers matter protects your investment.</p>
<h2 id="wavelengths-that-matter">Wavelengths: red vs near-infrared</h2>
<p>Commercial photobiomodulation (PBM) beds combine visible red light (typically <strong>630 nm – 660 nm</strong>) with near-infrared light (<strong>810 nm – 850 nm</strong>, and on multi-band beds, 940 nm). Dual- or multi-wavelength arrays ensure uniform coverage across both surface tissue and deeper muscle groups in a single 10-to-15-minute session.</p>
<h2 id="irradiance-and-cooling">Irradiance and thermal management</h2>
<ul>
  <li><strong>Irradiance (mW/cm²):</strong> Look for verified irradiance measured at the acrylic bed surface, not at the bare diode. Higher, even output keeps sessions to 10–15 minutes, increasing daily room capacity.</li>
  <li><strong>Active cooling:</strong> High-density LED arrays generate heat. Quiet internal fans and medical-grade acrylic keep the client comfortable and extend LED lifespan.</li>
  <li><strong>Bed vs panel:</strong> A <a href="/products/red-light-panel">free-standing red light panel</a> suits compact studios or home setups, while a clamshell or tunnel <a href="/equipment/red-light-therapy">photobiomodulation bed</a> delivers 360-degree exposure in half the time.</li>
</ul>
<h2 id="commercial-throughput">Throughput and room economics</h2>
<p>Because a PBM bed is self-contained and non-invasive, staff turnover between clients takes under five minutes (wipe-down and preset selection). In <a href="/sectors/gyms-spas-hotels">gyms, spas and hotels</a>, operators routinely pair a 12-minute red light session with cryotherapy or floatation as a bundled recovery pass.</p>
<p>For a full breakdown of equipment tiers and room budgeting, read our <a href="/guides/red-light-therapy-buying-guide">red light therapy buying guide</a> or <a href="/contact?product=red-light-pbm-therapy-beds">request a written quotation</a>.</p>`,
  },
  {
    id: 4,
    slug: "how-to-plan-a-commercial-recovery-room-in-india",
    title: "How to plan a commercial recovery room in India: layout, sequence and utilities",
    metaTitle: "Commercial Recovery Room Design & Setup India | AAAyan",
    metaDescription: "Plan a commercial wellness and recovery room in India: combining HBOT, cryotherapy, red light therapy and cold plunge with proper power and flow.",
    excerpt: "Buying three machines is easy; fitting them into one floor plan with clean client flow, acoustic separation and adequate electrical load is where projects succeed.",
    coverImage: "/images/photos/recovery-centre.webp",
    coverAlt: "Commercial wellness recovery centre interior with dedicated therapy zones",
    category: "Facility design",
    tags: ["facility design", "recovery centre", "installation", "turnkey"],
    relatedProducts: ["hyperbaric-oxygen-hbot", "whole-body-cryotherapy-chambers", "red-light-pbm-therapy-beds", "cold-plunge"],
    author: "AAAyan Immunotech",
    status: "published",
    publishAt: "2026-11-22T04:30:00.000Z",
    createdAt: "2026-11-22T04:30:00.000Z",
    updatedAt: "2026-11-22T04:30:00.000Z",
    previousSlugs: [],
    bodyHtml: `<p>More clinics, athletic academies and <a href="/sectors/corporate-wellness">corporate wellness campuses</a> in India are moving from single-device rooms to multi-modality recovery circuits. Designing the space before ordering equipment avoids costly civil rework later.</p>
<h2 id="zoning-wet-vs-dry">Separate wet and dry zones</h2>
<p>A common mistake is placing dry electrical equipment next to wet stations. Group your floor plan into two clear zones:</p>
<ul>
  <li><strong>Dry zone:</strong> <a href="/products/hyperbaric-oxygen-hbot">Hyperbaric oxygen chambers</a>, <a href="/products/red-light-pbm-therapy-beds">red light therapy beds</a> and <a href="/products/whole-body-cryotherapy-chambers">electric cryotherapy cabins</a>. These need climate control, dedicated circuits and acoustic buffering for compressors.</li>
  <li><strong>Wet zone:</strong> <a href="/products/cold-plunge">Cold plunge tubs</a> and <a href="/products/float-tanks-wet">sensory floatation pods</a>, which require floor drains, waterproof tiling, humidity extraction and nearby shower access.</li>
</ul>
<h2 id="client-circuit-sequence">Design around the client circuit</h2>
<p>Most high-performing facilities schedule 45-to-60-minute circuits — for example, 3 minutes of whole-body cryo or 12 minutes of red light followed by 60 minutes in HBOT. Keeping changing rooms central between wet and dry zones cuts turnaround time between bookings.</p>
<h2 id="utilities-checklist">Early-stage utilities checklist</h2>
<ul>
  <li><strong>Electrical load:</strong> Sum the peak kW draw of all chillers, compressors and HVAC, plus 20% headroom.</li>
  <li><strong>Doorways &amp; lifts:</strong> Check clear width and turning radius for rigid vessels before civil partitions go up.</li>
  <li><strong>Service access:</strong> Leave rear/side clearance as specified in our <a href="/guides/installation-requirements">installation requirements guide</a>.</li>
</ul>
<p>Planning a new facility? Start with <a href="/guides/build-your-centre">Build Your Centre</a> or <a href="/contact">send us your floor plan</a> for a turnkey layout and quotation.</p>`,
  },
];
