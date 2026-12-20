import type { Faq } from "./content-types";

// City pages. Google had /locations and five city URLs indexed before the redesign; these bring them back.
// Every city is a delivery-and-installation area, treated the same way. What makes each page worth its own
// URL is the site planning that city's buildings and climate call for, not a swapped city name.
// Rules: no street addresses or local phone numbers (none exist), no prices, no therapeutic claims,
// no installation counts or client names that have not been confirmed.

export type CityPage = {
  slug: string;
  city: string;
  state: string;
  metaTitle: string;
  metaDescription: string;
  headingHtml: string;
  intro: string;
  photo: string;
  areas: string[];
  siteNotes: { title: string; body: string }[];
  sectors: string[];
  products: string[];
  faqs: Faq[];
};

const sharedFaqs = (city: string): Faq[] => [
  {
    question: `Do you install and commission equipment in ${city}?`,
    answer: `Yes. We supply, deliver, install and commission hyperbaric oxygen chambers, cryotherapy chambers, red light therapy beds and the rest of our range in ${city}, and train your operators at handover.`,
  },
  {
    question: `How do I get a quotation for a project in ${city}?`,
    answer: "Send your room dimensions, available electrical supply and expected daily session count through the quotation form. We reply with an equipment specification, an installation scope and written pricing.",
  },
  {
    question: `Is service support available after installation in ${city}?`,
    answer: "Yes. Scheduled maintenance, inspections and service contracts are available for every system we install. The scope is set out in the quotation.",
  },
];

export const cityPages: CityPage[] = [
  {
    slug: "hyderabad",
    city: "Hyderabad",
    state: "Telangana",
    metaTitle: "Wellness Equipment Supplier Hyderabad | HBOT, Cryo & Red Light",
    metaDescription: "Hyperbaric oxygen chambers, cryotherapy and red light therapy beds supplied, installed and serviced in Hyderabad and across Telangana. Request a quotation.",
    headingHtml: "Wellness equipment in <em>Hyderabad.</em>",
    intro: "Hyperbaric oxygen chambers, whole body cryotherapy, red light therapy beds and recovery rooms for clinics, hospitals, gyms and residences across Hyderabad and Telangana.",
    photo: "red-light-cryo-suite",
    areas: ["Hitec City", "Gachibowli", "Jubilee Hills", "Banjara Hills", "Kondapur", "Secunderabad", "Kokapet"],
    siteNotes: [
      { title: "Summer heat and cooling load", body: "Hyderabad summers regularly pass 40°C. Electric cryotherapy chambers reject a lot of heat, so we size the room's air conditioning and the condenser's airflow for the hottest months, not the average." },
      { title: "Hospital and clinic fit-outs", body: "Many projects here sit inside hospitals and multi-speciality clinics. We work with the facility's engineering team on oxygen supply, fire safety and floor loading before the order is placed." },
      { title: "New commercial towers", body: "In the newer towers around Hitec City and Gachibowli, freight lift size and door widths decide which chamber models can go in. We check the access route during the site survey." },
    ],
    sectors: ["clinical-medical", "sports-performance", "gyms-spas-hotels", "personal-residential"],
    products: ["hyperbaric-oxygen-hbot", "whole-body-cryotherapy-chambers", "red-light-pbm-therapy-beds", "red-light-panel"],
    faqs: [
      { question: "Which systems do Hyderabad clinics and gyms most often ask about?", answer: "Hyperbaric oxygen chambers, electric whole body cryotherapy and red light therapy beds. Each has its own buying guide covering room size, power and running cost." },
      ...sharedFaqs("Hyderabad"),
    ],
  },
  {
    slug: "mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    metaTitle: "Wellness Equipment Supplier Mumbai | HBOT, Cryo & Float Tanks",
    metaDescription: "Hyperbaric chambers, cryotherapy, sensory float tanks and red light therapy beds supplied and installed in Mumbai, Navi Mumbai and Thane. Request a quotation.",
    headingHtml: "Wellness equipment in <em>Mumbai.</em>",
    intro: "Hyperbaric oxygen chambers, cryotherapy, sensory float tanks and red light therapy for clinics, studios, hotels and homes across Mumbai, Navi Mumbai and Thane.",
    photo: "recovery-lounge-skyline",
    areas: ["Bandra", "Andheri", "Lower Parel", "Worli", "Powai", "Juhu", "Navi Mumbai", "Thane"],
    siteNotes: [
      { title: "Compact footprints", body: "Floor space in Mumbai is expensive, so we plan the circuit to fit: seated hyperbaric chambers, vertical red light panels and float pods with a small service area." },
      { title: "Humidity and sea air", body: "Coastal humidity affects cryotherapy rooms and float rooms most. We specify dehumidification for cryo rooms and corrosion-resistant fittings near water." },
      { title: "Building access and society rules", body: "Large chambers need a freight lift or a crane window, and many buildings only allow deliveries at set hours. We confirm the route and permissions before dispatch." },
      { title: "Monsoon scheduling", body: "Heavy rain from June to September can hold up road deliveries and civil work. Installation dates for that period are planned with buffer time." },
    ],
    sectors: ["gyms-spas-hotels", "clinical-medical", "personal-residential", "sports-performance"],
    products: ["float-tanks-wet", "hyperbaric-oxygen-hbot", "whole-body-cryotherapy-chambers", "red-light-pbm-therapy-beds"],
    faqs: [
      { question: "Can a sensory float tank go into a Mumbai apartment or studio?", answer: "Often, yes. It needs a floor that can take the filled weight, a drain point and ventilation. We check all three in the site survey before recommending a model." },
      ...sharedFaqs("Mumbai"),
    ],
  },
  {
    slug: "delhi-ncr",
    city: "Delhi NCR",
    state: "Delhi, Haryana & Uttar Pradesh",
    metaTitle: "Wellness Equipment Supplier Delhi NCR | HBOT, Cryo & Red Light",
    metaDescription: "Hyperbaric oxygen chambers, cryotherapy and red light therapy systems supplied and installed in Delhi, Gurugram, Noida and Faridabad. Request a quotation.",
    headingHtml: "Wellness equipment in <em>Delhi NCR.</em>",
    intro: "Hyperbaric oxygen chambers, cryotherapy chambers, cold plunge and red light therapy for clinics, sports facilities, corporate campuses and residences across Delhi, Gurugram, Noida and Faridabad.",
    photo: "sector-corporate",
    areas: ["South Delhi", "Gurugram", "Noida", "Greater Noida", "Faridabad", "Dwarka", "Ghaziabad"],
    siteNotes: [
      { title: "Hot summers, cold winters", body: "Summer peaks near 45°C and cold winters both affect equipment. We size cooling for cryotherapy condensers and cold plunge chillers for the hottest weeks, and check heating for float rooms in winter." },
      { title: "Power quality", body: "Voltage dips and outages are common in parts of the region. We recommend stabilisers and a backup supply sized for each system, so a session is never cut short." },
      { title: "Dust and air quality", body: "Fine dust shortens filter life on chillers, condensers and air handling. We set a filter cleaning schedule as part of the service plan." },
      { title: "Corporate campuses", body: "Gurugram and Noida campuses often want a wellness room that staff can book. We plan session flow and booking capacity with the facilities team." },
    ],
    sectors: ["corporate-wellness", "sports-performance", "clinical-medical", "personal-residential"],
    products: ["hyperbaric-oxygen-hbot", "whole-body-cryotherapy-chambers", "cold-plunge", "red-light-pbm-therapy-beds"],
    faqs: [
      { question: "Do you cover Gurugram, Noida and Faridabad as well as Delhi?", answer: "Yes. Every city in the National Capital Region is covered for supply, installation and service." },
      ...sharedFaqs("Delhi NCR"),
    ],
  },
  {
    slug: "bengaluru",
    city: "Bengaluru",
    state: "Karnataka",
    metaTitle: "Wellness Equipment Supplier Bengaluru | HBOT, Cryo & Red Light",
    metaDescription: "Hyperbaric oxygen chambers, cryotherapy, cold plunge and red light therapy supplied and installed in Bengaluru for gyms, clinics and tech campuses. Request a quote.",
    headingHtml: "Wellness equipment in <em>Bengaluru.</em>",
    intro: "Hyperbaric oxygen chambers, cryotherapy, cold plunge and red light therapy for performance gyms, sports academies, clinics and tech campuses across Bengaluru.",
    photo: "sector-sports",
    areas: ["Whitefield", "Koramangala", "Indiranagar", "HSR Layout", "Electronic City", "Hebbal", "Sarjapur Road"],
    siteNotes: [
      { title: "Mild climate", body: "Bengaluru's moderate temperatures make cooling easier, so cryotherapy chambers and cold plunge chillers run with less strain than in hotter cities. We still size cooling for the warmest months." },
      { title: "Performance gyms and academies", body: "Many projects here are recovery zones for athletes and serious gym members. We plan the circuit for back-to-back sessions: cold plunge, cryotherapy and red light in sequence." },
      { title: "Tech campus wellness rooms", body: "Campuses in Whitefield, Outer Ring Road and Electronic City often want a bookable room for staff. We plan the layout with the facilities and admin teams." },
    ],
    sectors: ["sports-performance", "corporate-wellness", "gyms-spas-hotels", "clinical-medical"],
    products: ["cold-plunge", "whole-body-cryotherapy-chambers", "red-light-pbm-therapy-beds", "hyperbaric-oxygen-hbot"],
    faqs: [
      { question: "What does a recovery zone in a Bengaluru gym usually include?", answer: "Most start with cold plunge and red light therapy, then add a cryotherapy chamber or hyperbaric chamber as member demand grows. We plan the room so later additions fit." },
      ...sharedFaqs("Bengaluru"),
    ],
  },
  {
    slug: "chennai",
    city: "Chennai",
    state: "Tamil Nadu",
    metaTitle: "Wellness Equipment Supplier Chennai | HBOT, Cryo & Red Light",
    metaDescription: "Hyperbaric oxygen chambers, cryotherapy, float tanks and red light therapy beds supplied and installed in Chennai and across Tamil Nadu. Request a quotation.",
    headingHtml: "Wellness equipment in <em>Chennai.</em>",
    intro: "Hyperbaric oxygen chambers, cryotherapy, float tanks and red light therapy for hospitals, clinics, spas and residences across Chennai and Tamil Nadu.",
    photo: "float-pod-suite",
    areas: ["Anna Nagar", "T. Nagar", "Adyar", "OMR", "Velachery", "Nungambakkam", "ECR"],
    siteNotes: [
      { title: "Heat and humidity all year", body: "Chennai is hot and humid for most of the year. Cryotherapy rooms need dehumidification and cooling sized for that, and float rooms need extra ventilation." },
      { title: "Coastal sites", body: "Near the coast, salt air corrodes exposed metal. For sites along ECR and the beachfront we specify corrosion-resistant fittings and a closer service schedule." },
      { title: "Northeast monsoon", body: "Chennai's heaviest rain comes from October to December. Deliveries and civil work in those months are planned with buffer time." },
    ],
    sectors: ["clinical-medical", "gyms-spas-hotels", "personal-residential", "sports-performance"],
    products: ["hyperbaric-oxygen-hbot", "red-light-pbm-therapy-beds", "float-tanks-wet", "whole-body-cryotherapy-chambers"],
    faqs: [
      { question: "Which systems suit a hospital or clinic in Chennai?", answer: "Hyperbaric oxygen chambers and red light therapy beds are the most common choices. The site survey confirms oxygen supply, floor loading and room ventilation." },
      ...sharedFaqs("Chennai"),
    ],
  },
];

// City searches such as "cryotherapy hyderabad" are often people looking for a session. Every city page
// says plainly that AAAyan supplies equipment, so the enquiries it brings are from buyers.
export const buyerNote = (city: string) =>
  `AAAyan Immunotech supplies and installs equipment for clinics, gyms, hotels, workplaces and homes in ${city}. We do not run therapy sessions.`;

export const cityPhoto = (name: string) => `/images/photos/${name}.webp`;

export const locationsIndex = {
  metaTitle: "Wellness Equipment Supply & Installation Across India | Locations",
  metaDescription: "Hyperbaric oxygen chambers, cryotherapy and red light therapy supplied and installed in Hyderabad, Mumbai, Delhi NCR, Bengaluru, Chennai and across India.",
  intro: "We supply, install and service wellness and recovery equipment across India. These city pages cover what site planning looks like in each one. If your city is not listed, we still deliver there.",
  photo: "recovery-centre",
};
