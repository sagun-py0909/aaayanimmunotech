import { ArrowRight, MapPin } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Html, PageShell, ProductCard, SiteFooter, SiteHeader, StatsStrip, pad } from "@/components/SiteChrome";
import { catalogue, sectors, type Product } from "@/data/site";
import { buyerNote, cityPages, cityPhoto, locationsIndex } from "@shared/locations";
import { Faqs } from "./ContentPages";
import NotFound from "./NotFound";

export function Locations() {
  return <PageShell eyebrow="Locations / Across India" title={<>Supplied and installed<br /><em>across India.</em></>} intro={locationsIndex.intro} breadcrumb="Locations" after={<StatsStrip />}>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cityPages.map((page, index) => <Link key={page.slug} href={`/locations/${page.slug}`} className="group relative min-h-[380px] overflow-hidden bg-[#651B26]">
        <img src={cityPhoto(page.photo)} alt={`Wellness equipment installation in ${page.city}`} loading={index < 3 ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2E0A10]/90 via-[#2E0A10]/30 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 text-white">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#C5A059]">{pad(index)} / {page.state}</div>
          <h2 className="mt-2 font-serif text-4xl">{page.city}</h2>
          <p className="mt-3 max-w-[360px] text-xs leading-5 text-white/70">{page.intro}</p>
          <span className="mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/80">View city <ArrowRight size={13} className="transition group-hover:translate-x-1" /></span>
        </div>
      </Link>)}
      <Link href="/contact" className="group flex min-h-[380px] flex-col justify-between bg-[#4E141D] p-8 text-white">
        <MapPin className="text-[#C5A059]" />
        <div><h2 className="font-serif text-4xl leading-tight">Somewhere else in India?</h2><p className="mt-3 text-sm leading-6 text-white/65">We deliver and install across the country. Tell us the city and the room.</p><span className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#C5A059]">Request a quotation <ArrowRight size={13} className="transition group-hover:translate-x-1" /></span></div>
      </Link>
    </div>
  </PageShell>;
}

export function CityDetail() {
  const [, params] = useRoute<{ slug: string }>("/locations/:slug");
  const page = cityPages.find((item) => item.slug === params?.slug);
  if (!page) return <NotFound />;

  const products = page.products.map((id) => catalogue.find((product) => product.id === id)).filter((product): product is Product => Boolean(product));
  const citySectors = sectors.filter((sector) => page.sectors.includes(sector.slug));
  const others = cityPages.filter((item) => item.slug !== page.slug);
  const quoteHref = `/contact?city=${encodeURIComponent(page.city)}`;

  return <div className="min-h-screen bg-[#f4f1ea] text-[#4E141D]">
    <SiteHeader />
    <main>
      <section className="relative overflow-hidden bg-[#4E141D] pt-24 text-[#f9f7f1]">
        <div className="relative mx-auto grid max-w-[1440px] items-end gap-12 px-5 pb-16 pt-8 lg:grid-cols-[1.1fr_.9fr] lg:px-16">
          <div>
            <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/55"><Link href="/" className="hover:text-white">Home</Link><span>/</span><Link href="/locations" className="hover:text-white">Locations</Link><span>/</span><span className="text-[#C5A059]">{page.city}</span></nav>
            <div className="mb-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.32em] text-[#d7c79e]"><span className="h-px w-10 bg-[#d7c79e]" /> {page.state}</div>
            <Html as="h1" html={page.headingHtml} className="font-serif text-[clamp(3rem,5.6vw,6rem)] leading-[.88] tracking-[-0.045em] [&_em]:font-light [&_em]:text-[#d6c6a1]" />
            <p className="mt-6 max-w-[580px] text-[15px] leading-7 text-white/70">{page.intro}</p>
            <p className="mt-4 max-w-[580px] text-sm leading-6 text-white/80">{buyerNote(page.city)}</p>
            <p className="mt-4 max-w-[580px] text-xs leading-6 text-white/50">Areas covered include {page.areas.join(", ")} and the rest of {page.state}.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={quoteHref} className="group inline-flex items-center gap-3 bg-[#C5A059] px-5 py-3.5 text-[10px] uppercase tracking-[0.18em] text-[#4E141D] transition hover:bg-[#f4e9cc]">Request a quotation <ArrowRight size={14} className="transition group-hover:translate-x-1" /></Link>
              <a href="#site-planning" className="inline-flex items-center gap-3 border border-white/35 px-5 py-3.5 text-[10px] uppercase tracking-[0.18em] text-white transition hover:border-white hover:bg-white/10">Site planning in {page.city}</a>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#651B26] lg:aspect-square">
            <img src={cityPhoto(page.photo)} alt={`Wellness equipment installation in ${page.city}`} fetchPriority="high" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section id="site-planning" className="scroll-mt-20 px-5 py-20 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="border-b border-[#4E141D]/15 pb-10"><div className="mb-4 text-[10px] uppercase tracking-[0.28em] text-[#8a7657]">Site planning / 01</div><h2 className="font-serif text-[clamp(2.6rem,4.6vw,5rem)] leading-[.92] tracking-[-0.04em]">What {page.city} <em className="font-light text-[#C5A059]">asks of a room.</em></h2></div>
          <div className="grid gap-x-8 gap-y-10 pt-12 md:grid-cols-2">{page.siteNotes.map((note, index) => <div key={note.title} className="border-t border-[#4E141D]/25 pt-4"><span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059]">{pad(index)}</span><h3 className="mt-6 font-serif text-3xl leading-tight">{note.title}</h3><p className="mt-3 max-w-[520px] text-sm leading-6 text-[#6f6a61]">{note.body}</p></div>)}</div>
        </div>
      </section>

      <section className="bg-[#e9e4da] px-5 py-20 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-8 border-b border-[#4E141D]/15 pb-10 lg:flex-row lg:items-end">
            <div><div className="mb-4 text-[10px] uppercase tracking-[0.28em] text-[#8a7657]">Systems / 02</div><h2 className="max-w-[760px] font-serif text-[clamp(2.6rem,4.6vw,5rem)] leading-[.92] tracking-[-0.04em]">Most requested in <em className="font-light text-[#C5A059]">{page.city}.</em></h2></div>
            <Link href="/products" className="inline-flex w-fit items-center gap-2 border-b border-[#4E141D] pb-2 text-[10px] uppercase tracking-[0.18em]">View full range <ArrowRight size={14} /></Link>
          </div>
          <div className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2 xl:grid-cols-4">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
        </div>
      </section>

      <section className="px-5 py-20 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-10"><div className="mb-4 text-[10px] uppercase tracking-[0.28em] text-[#8a7657]">Sectors / 03</div><h2 className="font-serif text-[clamp(2.2rem,3.6vw,3.8rem)] leading-[.95] tracking-[-0.03em]">Who we install for in {page.city}.</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{citySectors.map((sector) => <Link key={sector.slug} href={`/sectors/${sector.slug}`} className="group relative min-h-[280px] overflow-hidden bg-[#651B26]"><img src={sector.image} alt={sector.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-[#2E0A10]/90 via-[#2E0A10]/25 to-transparent" /><div className="absolute inset-x-5 bottom-5 text-white"><div className="text-[9px] uppercase tracking-[0.18em] text-[#C5A059]">{sector.label}</div><h3 className="mt-2 font-serif text-2xl">{sector.title}</h3></div></Link>)}</div>
        </div>
      </section>

      <Faqs faqs={page.faqs} />

      <section className="bg-[#e9e4da] px-5 py-16 lg:px-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-[10px] uppercase tracking-[0.28em] text-[#8a7657]">Other cities</div>
          <div className="flex flex-wrap gap-3">{others.map((item) => <Link key={item.slug} href={`/locations/${item.slug}`} className="inline-flex items-center gap-2 border border-[#4E141D]/25 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] transition hover:border-[#4E141D]"><MapPin size={13} className="text-[#C5A059]" />{item.city}</Link>)}</div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#3D0F17] px-5 py-20 text-white lg:px-16 lg:py-24"><div className="relative mx-auto flex max-w-[1440px] flex-col justify-between gap-10 lg:flex-row lg:items-end"><div><div className="mb-4 text-[10px] uppercase tracking-[0.28em] text-[#C5A059]">Make the first move</div><h2 className="max-w-[760px] font-serif text-[clamp(2.6rem,5vw,5.2rem)] leading-[.9] tracking-[-0.04em]">Planning a room in <em className="font-light text-[#C5A059]">{page.city}?</em></h2><p className="mt-6 max-w-[520px] text-sm leading-7 text-white/60">Send the room size, power supply and how many sessions a day you expect. We reply with a specification, an installation scope and written pricing.</p></div><div className="flex flex-wrap gap-3"><Link href={quoteHref} className="inline-flex items-center gap-3 bg-[#C5A059] px-5 py-3.5 text-[10px] uppercase tracking-[0.18em] text-[#4E141D] transition hover:bg-[#f4e9cc]">Request a quotation <ArrowRight size={14} /></Link><Link href="/guides/build-your-centre" className="inline-flex items-center gap-3 border border-white/30 px-5 py-3.5 text-[10px] uppercase tracking-[0.18em] transition hover:border-white">Build your centre</Link></div></div></section>
    </main>
    <SiteFooter />
  </div>;
}
