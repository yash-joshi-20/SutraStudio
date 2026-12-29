"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { VideoCard } from "@/components/media/VideoCard";
import { SUTRA_SERVICES } from "@/data/servicesData";
import {
  findServiceBySlug,
  getServiceDetailSpec,
  type CanonicalServiceItem,
} from "@/config/services";
import { getMainServices } from "@/config/mainServices";
import { LotusSymbol } from "@/components/brand/SutraLogo";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { Interactive3DViewer } from "@/components/spatial/Interactive3DViewer";
import { PanoramicTourViewer } from "@/components/spatial/PanoramicTourViewer";
import { DeviceMockupShowcase } from "@/components/showcase/DeviceMockupShowcase";
import { MetaAdCreativeMockup } from "@/components/showcase/MetaAdCreativeMockup";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Shield,
  Search,
  Sparkles,
  Bot,
  FileText,
  AlertCircle,
  HelpCircle,
  Layers,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Public disciplines used for deep-link resolution (?service= / #hash) only —
 * the main service catalogue itself is rendered from the unified
 * `MAIN_SERVICES` configuration (src/config/mainServices.ts).
 */
const publicServices = SUTRA_SERVICES.filter((s) => s.active !== false);

/** Friendly labels for the canonical catalog categories of the main services. */
const CATEGORY_LABELS: Record<string, string> = {
  Creative: "Image & Video",
  Design: "3D & Spatial",
  Marketing: "Marketing",
  Development: "Web & Apps",
};

/** The eight main services joined with their canonical catalog entries. */
const MAIN_SERVICE_ENTRIES = getMainServices().map((main) => {
  const catalogItem = findServiceBySlug(main.slug);
  return { main, service: catalogItem as CanonicalServiceItem };
});

function matchesSearch(
  entry: (typeof MAIN_SERVICE_ENTRIES)[number],
  query: string
): boolean {
  if (!query) return true;
  const needle = query.toLowerCase();
  const { main, service } = entry;
  return (
    main.title.toLowerCase().includes(needle) ||
    main.shortDescription.toLowerCase().includes(needle) ||
    main.description.toLowerCase().includes(needle) ||
    main.examples.some((example) => example.toLowerCase().includes(needle)) ||
    (service?.name?.toLowerCase().includes(needle) ?? false) ||
    (service?.tagline?.toLowerCase().includes(needle) ?? false) ||
    (service?.deliverables ?? []).some((d) => d.toLowerCase().includes(needle))
  );
}

/* ============================================================================
   MAIN SERVICE CARD — price-free editorial card for the eight main services
   ============================================================================ */
function MainServiceCatalogCard({
  main,
  service,
  onOpenDetail,
}: {
  main: (typeof MAIN_SERVICE_ENTRIES)[number]["main"];
  service: CanonicalServiceItem | undefined;
  onOpenDetail: (service: CanonicalServiceItem) => void;
}) {
  return (
    <motion.article
      layout
      id={main.slug}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.2 }}
      className="group flex flex-col h-full rounded-3xl bg-[#FFFDF9] border border-[#EADFCB] overflow-hidden transition-all duration-300 hover:border-[#D4A35A] hover:shadow-warm-hover scroll-mt-24"
    >
      {/* Media — links to the full service detail page */}
      {service && (
        <Link
          href={`/services/${main.slug}`}
          aria-label={`View ${main.title} service details`}
          className="relative block aspect-[16/10] w-full overflow-hidden bg-[#F4EFE6] cursor-pointer shrink-0"
        >
          <Image
            src={service.thumbnail}
            alt={`${main.title} — studio sample work`}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          />

          {/* Clear sample watermark */}
          <div className="absolute top-3 left-3 z-10">
            <span className="rounded-md bg-black/60 backdrop-blur-xs px-2 py-0.5 text-[10px] font-mono font-medium text-white/95 tracking-wider uppercase border border-white/10">
              Studio Sample
            </span>
          </div>

          {/* Turnaround */}
          {service.turnaround && (
            <div className="absolute top-3 right-3 z-10">
              <span className="rounded-full bg-white/92 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono font-medium text-[#5C3A1E] border border-[#EADFCB] shadow-xs flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-[#A98B57]" />
                {service.turnaround.split(" ")[0]}
              </span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

          <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2 text-[10px] text-[#F8F5EF]/95">
            <span className="rounded-full bg-[#171717]/80 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-semibold text-white border border-white/10 uppercase tracking-wider">
              {service.category}
            </span>
            <span className="text-[#D4A35A] font-semibold shrink-0 whitespace-nowrap drop-shadow-sm">
              {service.badge}
            </span>
          </div>
        </Link>
      )}

      {/* Title, description & scope */}
      <div className="p-5 pb-4 space-y-3.5 flex-1 flex flex-col">
        <div className="space-y-2">
          <h3 className="font-serif text-lg font-semibold text-[#0F172A] tracking-tight group-hover:text-[#5C3A1E] transition-colors leading-snug">
            <Link
              href={`/services/${main.slug}`}
              className="hover:text-[#5C3A1E] transition-colors"
            >
              {main.title}
            </Link>
          </h3>

          <p className="text-xs text-[#64748B] leading-relaxed">
            {main.description}
          </p>
        </div>

        {/* Relevant examples */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A98B57] block">
            Examples
          </span>
          <ul className="flex flex-wrap gap-1.5">
            {main.examples.map((example) => (
              <li
                key={example}
                className="inline-flex items-center rounded-full bg-[#F8F5EF] border border-[#EADFCB] px-2.5 py-0.5 text-[10px] font-medium text-[#5C3A1E]"
              >
                {example}
              </li>
            ))}
          </ul>
        </div>

        {/* What's included */}
        {main.deliverables.length > 0 && (
          <div className="space-y-1.5 pt-3 border-t border-[#EADFCB]/50">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A98B57] block">
              Key deliverables
            </span>
            <ul className="space-y-1.5">
              {main.deliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[11px] text-[#475569] leading-snug"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D4F] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {service && (
          <div className="mt-auto pt-3 flex items-center justify-between gap-2">
            <Link
              href={service.ctaHref || `/orders?service=${service.slug}`}
              className="text-xs text-[#5C3A1E] font-sans font-semibold hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Start an Order</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
            <button
              type="button"
              onClick={() => onOpenDetail(service)}
              title="Inspect Scope & Specifications"
              className="inline-flex items-center justify-center whitespace-nowrap min-h-[32px] px-3 py-1 rounded-xl bg-[#F8F5EF] text-[#5C3A1E] border border-[#EADFCB] hover:border-[#D4A35A] transition-colors cursor-pointer text-xs font-medium shrink-0"
            >
              Details
            </button>
          </div>
        )}
      </div>

      {/* Footer: navigate to the full detail route (no pricing on this page) */}
      <div className="px-5 py-3.5 border-t border-[#EADFCB]/60 bg-[#FAF9F5]/80 flex items-center justify-between gap-2.5">
        <span className="text-[11px] leading-tight text-[#64748B] font-mono min-w-0">
          {service?.turnaround ?? "Studio craft"}
        </span>

        <Link
          href={`/services/${main.slug}`}
          className="shrink-0"
          title={`View ${main.title} Service Page`}
          aria-label={`View Service: ${main.title}`}
        >
          <span className="inline-flex items-center justify-center whitespace-nowrap min-h-[38px] px-3.5 py-2 rounded-xl bg-[#5C3A1E] text-white hover:bg-[#4A2E17] text-xs font-semibold gap-1 transition-all shadow-xs cursor-pointer">
            <span>View Service</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
          </span>
        </Link>
      </div>
    </motion.article>
  );
}

/* ============================================================================
   SERVICES CATALOG PAGE — eight main services, price-free
   ============================================================================ */
export default function ServicesPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] =
    useState<CanonicalServiceItem | null>(null);

  // Category filter pills — derived from the main services' canonical categories.
  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of MAIN_SERVICE_ENTRIES) {
      counts.set(
        entry.service?.category ?? "Creative",
        (counts.get(entry.service?.category ?? "Creative") ?? 0) + 1
      );
    }
    return [
      { value: "All", label: "All Services", count: MAIN_SERVICE_ENTRIES.length },
      ...Array.from(counts.entries()).map(([value, count]) => ({
        value,
        label: CATEGORY_LABELS[value] ?? value,
        count,
      })),
    ];
  }, []);

  // Eight main services, filtered by selected category and free-text search.
  const visibleEntries = useMemo(() => {
    return MAIN_SERVICE_ENTRIES.filter((entry) => {
      const matchesCategory =
        activeCategory === "All" ||
        (entry.service?.category ?? "Creative") === activeCategory;
      return matchesCategory && matchesSearch(entry, searchQuery);
    });
  }, [activeCategory, searchQuery]);

  const resultCount = visibleEntries.length;

  // URL state synchronization: supports direct navigation, reload, back/forward
  const syncFromUrl = useCallback(() => {
    if (typeof window === "undefined") return;

    // 1. Query param: ?service=...
    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = urlParams.get("service");

    // 2. Hash: #...
    const hashParam = window.location.hash.replace(/^#/, "");

    // 3. Pathname segment: /services/:slug
    const pathSegments = window.location.pathname.split("/services/");
    const pathSlug = pathSegments.length > 1
      ? pathSegments[1].replace(/\/$/, "")
      : null;

    const targetSlug = serviceParam || hashParam || pathSlug;

    if (targetSlug) {
      const match =
        publicServices.find(
          (s) => s.slug === targetSlug || s.id === targetSlug
        ) || findServiceBySlug(targetSlug);

      if (match) {
        setSelectedService(match);
        const cardElem = document.getElementById(match.slug);
        if (cardElem) {
          cardElem.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    } else {
      setSelectedService(null);
    }
  }, []);

  useEffect(() => {
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("hashchange", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("hashchange", syncFromUrl);
    };
  }, [syncFromUrl]);

  const handleOpenDetail = (service: CanonicalServiceItem) => {
    setSelectedService(service);
    if (typeof window !== "undefined") {
      const newUrl = `/services?service=${encodeURIComponent(service.slug)}`;
      window.history.pushState({ service: service.slug }, "", newUrl);
    }
  };

  const handleCloseDetail = () => {
    setSelectedService(null);
    if (typeof window !== "undefined") {
      const currentParams = new URLSearchParams(window.location.search);
      if (currentParams.has("service")) {
        currentParams.delete("service");
        const remainingQuery = currentParams.toString();
        const cleanUrl = remainingQuery
          ? `/services?${remainingQuery}`
          : "/services";
        window.history.pushState({}, "", cleanUrl);
      } else {
        window.history.pushState({}, "", "/services");
      }
    }
  };

  const selectedSpec = selectedService
    ? getServiceDetailSpec(selectedService)
    : null;

  return (
    <div className="relative flex-1 flex flex-col bg-[#F8F5EF] text-[#0F172A] overflow-x-clip selection:bg-[#D4A35A]/20 selection:text-[#5C3A1E]">
      <main
        id="main-content"
        className="flex-1 w-full app-container-cap px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 sm:pb-16 space-y-10 sm:space-y-12"
      >
        {/* ===================================================
            1. HEADER INTRO & SEARCH BAR (CONTAINED)
            =================================================== */}
        <section className="relative overflow-hidden rounded-3xl bg-[#FFFDF9] border border-[#EADFCB] px-5 py-10 sm:px-10 sm:py-14 lg:py-16 shadow-xs">
          {/* Subtle Background Lotus Watermark contained inside hero */}
          <div className="absolute -top-24 -right-24 opacity-[0.04] pointer-events-none select-none">
            <LotusSymbol className="w-[380px] h-[380px] sm:w-[520px] sm:h-[520px]" color="gold" />
          </div>

          <div className="relative z-10 text-center max-w-4xl mx-auto space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8F5EF] border border-[#EADFCB] shadow-xs">
              <span className="text-[#D4A35A] text-xs">◆</span>
              <span className="text-[10px] md:text-xs font-semibold tracking-[0.22em] text-[#5C3A1E] uppercase">
                Eight Core Studio Services
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] tracking-tight text-[#0F172A] max-w-3xl mx-auto">
              What Would You Like to{" "}
              <span className="text-gold-gradient">Create Today?</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#64748B] leading-relaxed font-sans max-w-2xl mx-auto">
              Every service below opens a full detail page with scope,
              deliverables and process — no packages to decode, no hidden
              tiers. Looking for pricing? Browse our Packages and Pricing
              pages.
            </p>

            {/* Filter Controls: Search & Responsive Filter System */}
            <div className="pt-3 w-full space-y-3.5">
              {/* Search Input Bar */}
              <div className="relative w-full max-w-2xl mx-auto flex items-center">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search service, example or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search services"
                  className="w-full pl-11 pr-16 py-2.5 rounded-full bg-[#FAF9F5] border border-[#EADFCB] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D4A35A] focus:bg-[#FFFDF9] focus:ring-0 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer py-1 px-1"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Mobile View: Clean Custom Dropdown Filter */}
              <div className="w-full max-w-2xl mx-auto md:hidden">
                <CustomDropdown
                  options={categoryOptions.map((cat) => ({
                    label: cat.label,
                    value: cat.value,
                    badge: `${cat.count}`,
                  }))}
                  value={activeCategory}
                  onChange={(val) => setActiveCategory(val)}
                  placeholder="Filter by Service Group"
                  buttonClassName="!rounded-full !bg-[#FAF9F5] !border-[#EADFCB] py-2.5 shadow-xs"
                />
              </div>

              {/* Desktop View: Tab Pills System */}
              <div className="hidden md:flex flex-wrap items-center justify-center gap-2 pt-1">
                {categoryOptions.map((cat) => {
                  const isActive = activeCategory === cat.value;

                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setActiveCategory(cat.value)}
                      className={`interactive-pill focus-ring px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-[#5C3A1E] text-white shadow-xs border border-[#5C3A1E]"
                          : "bg-[#FAF9F5] text-[#64748B] border border-[#EADFCB] hover:border-[#D4A35A] hover:text-[#0F172A]"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 leading-none rounded-full ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#FFFDF9] border border-[#EADFCB]/80 text-[#64748B]"
                        }`}
                      >
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================
            2. EIGHT MAIN SERVICES CATALOG (price-free)
            =================================================== */}
        <section className="space-y-6">
          {resultCount === 0 ? (
            <div className="py-16 sm:py-20 text-center rounded-3xl bg-[#FFFDF9] border border-[#EADFCB] p-8 sm:p-12 max-w-lg mx-auto space-y-4 shadow-xs">
              <Search className="w-12 h-12 text-[#94A3B8] mx-auto opacity-50" />
              <h2 className="font-serif text-2xl font-semibold text-[#0F172A]">
                No Services Found
              </h2>
              <p className="text-sm text-[#64748B]">
                No services matched &quot;{searchQuery}&quot;. Try resetting
                your filters.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              <motion.div
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6 scroll-mt-24"
              >
                {/* Section header */}
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-[#EADFCB] pb-4">
                  <div className="space-y-1.5 max-w-3xl">
                    <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A98B57]">
                      <span className="font-serif text-sm text-[#5C3A1E]">
                        ◆
                      </span>
                      <span>MAIN STUDIO DISCIPLINES</span>
                    </span>
                    <p className="text-sm text-[#64748B]">
                      Eight core services, each with a dedicated detail page
                      covering scope, deliverables and the production process.
                    </p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-[#FFFDF9] border border-[#EADFCB] px-3 py-1 text-[11px] font-mono text-[#5C3A1E] shrink-0">
                    {resultCount} service
                    {resultCount === 1 ? "" : "s"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 items-stretch">
                  {visibleEntries.map((entry) => (
                    <MainServiceCatalogCard
                      key={entry.main.id}
                      main={entry.main}
                      service={entry.service}
                      onOpenDetail={handleOpenDetail}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </section>

        {/* ===================================================
            3. PACKAGES & PRICING NAVIGATION (no prices shown here)
            =================================================== */}
        <section className="rounded-3xl bg-[#FFFDF9] border border-[#EADFCB] p-6 sm:p-10 shadow-xs space-y-6">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A98B57]">
              Packages &amp; Pricing
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F172A]">
              Ready to Compare Scopes &amp; Rates?
            </h2>
            <p className="text-sm text-[#64748B] leading-relaxed">
              This page shows what each service delivers. Exact prices,
              package inclusions and monthly retainer details live on our
              dedicated Packages &amp; Pricing page.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              href="/pricing#packages"
              className="group p-6 rounded-2xl bg-[#FAF9F5] border border-[#EADFCB] hover:border-[#D4A35A] hover:bg-[#FFFDF9] hover:shadow-warm transition-all flex items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#0F172A] group-hover:text-[#5C3A1E] transition-colors">
                  Production Packages
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Curated deliverable packs, project bundles and monthly
                  retainer packages for ongoing creative work.
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#A98B57] shrink-0 mt-0.5 group-hover:text-[#5C3A1E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>

            <Link
              href="/pricing"
              className="group p-6 rounded-2xl bg-[#FAF9F5] border border-[#EADFCB] hover:border-[#D4A35A] hover:bg-[#FFFDF9] hover:shadow-warm transition-all flex items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#0F172A] group-hover:text-[#5C3A1E] transition-colors">
                  Full Pricing Overview
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  Complete pricing tables for monthly retainers, individual
                  services and standalone packs.
                </p>
              </div>
              <ArrowUpRight className="w-5 h-5 text-[#A98B57] shrink-0 mt-0.5 group-hover:text-[#5C3A1E] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>
          </div>
        </section>

        {/* ===================================================
            4. STUDIO DELIVERY GUARANTEES
            =================================================== */}
        <section aria-labelledby="guarantees-heading">
          <h2 id="guarantees-heading" className="sr-only">
            Studio Delivery Guarantees
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="flex items-start gap-4 p-6 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] shadow-xs h-full">
              <div className="w-10 h-10 rounded-xl bg-[#F8F5EF] border border-[#EADFCB] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D4F]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                  Dedicated Art Director
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Every deliverable is supervised and refined by an experienced
                  creative lead ensuring rigorous brand fidelity.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] shadow-xs h-full">
              <div className="w-10 h-10 rounded-xl bg-[#F8F5EF] border border-[#EADFCB] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#C2761A]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                  24 – 72 Hour Turnarounds
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Accelerated production workflows and responsive revision
                  cycles engineered for fast-moving businesses.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-6 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] shadow-xs h-full">
              <div className="w-10 h-10 rounded-xl bg-[#F8F5EF] border border-[#EADFCB] flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-[#5C3A1E]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-semibold text-[#0F172A]">
                  Client Deliverables Vault
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  4K master renders, 3D assets, and web deliverables securely
                  archived in your private Google Drive deliverables vault.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================
            5. PRE-FOOTER BESPOKE SCOPE CTA
            =================================================== */}
        <section className="relative overflow-hidden rounded-3xl bg-[#FFFDF9] border border-[#EADFCB] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-xs">
          <div className="relative z-10 max-w-3xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-[0.2em] bg-[#F4EFE6] text-[#5C3A1E] border border-[#EADFCB] mx-auto">
              <span className="text-[#D4A35A] text-[10px]">◆</span>
              <span>BESPOKE STUDIO SCOPES</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#0F172A] leading-tight">
              Need a Custom Cross-Discipline Scope?
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] max-w-xl mx-auto leading-relaxed">
              Combine 3D spatial renders, promotional video creation, and custom
              web architecture under a single unified studio retainer.
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto sm:max-w-none">
              <Link href="/contact" className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  withArrow
                  className="w-full sm:w-auto justify-center shadow-warm"
                >
                  Request Custom Proposal
                </Button>
              </Link>
              <Link href="/chat" className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  leftIcon={<Bot className="w-4 h-4 text-[#D4A35A]" />}
                  className="w-full sm:w-auto justify-center"
                >
                  Consult Studio Concierge
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ===================================================
          6. SERVICE DETAIL SPECIFICATION MODAL / DRAWER (price-free)
          =================================================== */}
      <Modal
        isOpen={!!selectedService}
        onClose={handleCloseDetail}
        title={selectedService?.name || "Service Specification"}
        description={selectedService?.tagline}
        maxWidth="2xl"
        variant="auto"
      >
        {selectedService && selectedSpec && (
          <div className="space-y-6 text-[#0F172A]">
            {/* Studio Sample Disclaimer Watermark */}
            <div className="p-3 rounded-2xl bg-[#FFFDF9] border border-[#D4A35A]/35 text-xs text-[#5C3A1E] flex items-start gap-2.5 shadow-2xs">
              <Sparkles className="w-4 h-4 text-[#A98B57] shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <strong className="font-semibold block text-[#0F172A]">
                  STUDIO TECHNICAL SAMPLE
                </strong>
                <span>{selectedSpec.sampleDisclaimer}</span>
              </div>
            </div>

            {/* Interactive Spatial / Real Device / Media Preview */}
            <div className="rounded-2xl overflow-hidden border border-[#EADFCB] bg-[#F4EFE6]">
              {selectedService.mediaType === "3d" ? (
                <Interactive3DViewer
                  height="340px"
                  title={`${selectedService.name} • 3D Mesh`}
                  subtitle="Interactive WebGL 2.0 PBR Orbit"
                  allowPresetSwitch={true}
                />
              ) : selectedService.mediaType === "360" ? (
                <PanoramicTourViewer
                  height="340px"
                  title={`${selectedService.name} • 360° VR`}
                  subtitle="Interactive Equirectangular Spatial Tour"
                />
              ) : selectedService.slug === "website-development" ||
                selectedService.slug === "mobile-app-setup" ||
                selectedService.slug === "web-app-development" ||
                selectedService.slug === "web-mobile-development" ? (
                <DeviceMockupShowcase initialMode="laptop" />
              ) : selectedService.slug === "meta-ads" ||
                selectedService.slug === "meta-ads-launcher" ||
                selectedService.slug === "digital-marketing-ads" ? (
                <MetaAdCreativeMockup
                  headline={selectedService.description}
                  ctaText="Order Meta Ad Bundle"
                  ctaHref={`/orders?service=${selectedService.slug}`}
                />
              ) : selectedService.mediaType === "video" ? (
                <VideoCard
                  video="service-ai-video"
                  badgeText={`${selectedService.category.toUpperCase()} REEL SAMPLE`}
                  allowExpand
                />
              ) : (
                <div className="relative aspect-video w-full">
                  <Image
                    src={selectedService.thumbnail}
                    alt={selectedService.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                    <span className="rounded-full bg-[#171717]/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/10 uppercase tracking-wider">
                      {selectedService.category}
                    </span>
                    <span className="rounded-full bg-[#D4A35A] px-3 py-1 text-xs font-bold text-[#0F172A] shadow-sm">
                      {selectedService.badge}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4 z-10">
                    <span className="rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-xs font-mono font-medium text-[#5C3A1E] border border-[#EADFCB] shadow-xs flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#A98B57]" />
                      {selectedService.turnaround}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Core Scope & Metadata Grid (no pricing shown) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#F8F5EF] border border-[#EADFCB] text-xs">
              <div>
                <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
                  Category
                </span>
                <span className="font-serif text-lg font-bold text-[#5C3A1E] block">
                  {selectedService.category}
                </span>
                <span className="text-[10px] text-[#64748B] block">
                  Core studio discipline
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
                  Turnaround SLA
                </span>
                <span className="font-medium text-[#0F172A] block mt-0.5">
                  {selectedService.turnaround}
                </span>
                <span className="text-[10px] text-[#64748B] block">
                  Accelerated review
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
                  Revision Rounds
                </span>
                <span className="font-medium text-[#0F172A] block mt-0.5">
                  {selectedService.revisionPolicy || "1 to 2 revision rounds"}
                </span>
                <span className="text-[10px] text-[#64748B] block">
                  Consolidated feedback
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono text-[#94A3B8] block">
                  Studio Department
                </span>
                <span
                  className="font-medium text-[#5C3A1E] truncate block mt-0.5"
                  title={selectedService.pipelineEngine}
                >
                  {selectedService.pipelineEngine.split("+")[0].trim()}
                </span>
                <span className="text-[10px] text-[#64748B] block">
                  Art-director led
                </span>
              </div>
            </div>

            {/* Service Purpose & Target Audience */}
            <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A98B57] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-[#D4A35A]" />
                Service Purpose &amp; Intended Clients
              </h4>
              <p className="text-xs text-[#0F172A] leading-relaxed">
                {selectedService.description}
              </p>
              <div className="pt-1.5 border-t border-[#EADFCB]/60 text-xs text-[#64748B]">
                <strong className="text-[#5C3A1E] font-semibold">Ideal For: </strong>
                <span>{selectedSpec.intendedAudience}</span>
              </div>
            </div>

            {/* Master Technical Specifications & Dimensions */}
            <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A98B57] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#D4A35A]" />
                Master Deliverable Formats &amp; Dimensions
              </h4>
              <p className="text-xs text-[#0F172A] font-mono leading-relaxed">
                {selectedSpec.dimensionsSpecs}
              </p>
            </div>

            {/* Exact Deliverables & Quantities */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A98B57] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D4F]" />
                Exact Included Deliverables &amp; Quantities
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedService.deliverables.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 text-xs text-[#0F172A] p-2.5 rounded-xl bg-[#FFFDF9] border border-[#EADFCB]/60"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2E7D4F] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Required Client Inputs */}
            <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#A98B57] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#D4A35A]" />
                Required Client Inputs &amp; Briefing Assets
              </h4>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                {selectedSpec.clientInputs.map((inputItem, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#D4A35A] font-bold mt-0.5">•</span>
                    <span>{inputItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 5-Step Production Pipeline */}
            <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-[#EADFCB] space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#5C3A1E] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D4A35A]" />
                5-Step Production Process (Research → Creative Direction →
                Production → Studio Review → Delivery Vault)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {selectedSpec.productionSteps.map((step) => (
                  <div
                    key={step.step}
                    className="p-3 rounded-xl bg-[#FFFDF9] border border-[#EADFCB]/80 flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#5C3A1E] text-white text-[10px] font-bold mb-1.5">
                        {step.step}
                      </span>
                      <h5 className="font-semibold text-xs text-[#0F172A] leading-tight mb-1">
                        {step.title}
                      </h5>
                    </div>
                    <p className="text-[11px] text-[#64748B] leading-snug mt-1">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Scope Exclusions & Custom Scope Conditions */}
            <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#EADFCB] space-y-2 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-[#A98B57] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-[#C2761A]" />
                Production Scope Exclusions &amp; Custom Conditions
              </h4>
              <ul className="space-y-1 text-[#64748B]">
                {selectedService.exclusions.map((excl, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#C2761A] font-bold">•</span>
                    <span>{excl}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-[#8C6D32] pt-1.5 border-t border-[#EADFCB]/60">
                <strong>Custom Scope Note: </strong>
                {selectedSpec.customQuoteConditions}
              </p>
            </div>

            {/* Pricing pointer — exact rates live on the dedicated pricing page */}
            <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#D4A35A]/40 text-xs font-semibold text-[#8C6D32] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A98B57] shrink-0" />
              <span>
                Viewing scope only —{" "}
                <Link href="/pricing" className="underline hover:text-[#5C3A1E]">
                  see full pricing
                </Link>{" "}
                or{" "}
                <Link href="/pricing#packages" className="underline hover:text-[#5C3A1E]">
                  browse packages
                </Link>
                .
              </span>
            </div>

            {/* Direct Order & Inquiry Action Buttons */}
            <div className="pt-4 border-t border-[#EADFCB] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 order-2 sm:order-1">
                <Link
                  href={`/services/${selectedService.slug}`}
                  className="order-2 sm:order-1"
                >
                  <Button
                    variant="ghost"
                    size="md"
                    className="w-full sm:w-auto justify-center"
                  >
                    Open Service Page
                  </Button>
                </Link>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 order-1 sm:order-2">
                <Link href="/chat" className="order-2 sm:order-2">
                  <Button
                    variant="secondary"
                    size="md"
                    leftIcon={<Bot className="w-4 h-4 text-[#D4A35A]" />}
                    className="w-full sm:w-auto"
                  >
                    Consult Concierge
                  </Button>
                </Link>
                <Link
                  href={selectedService.ctaHref || `/orders?service=${selectedService.slug}`}
                  className="order-1 sm:order-1"
                >
                  <Button
                    variant="primary"
                    size="md"
                    withArrow
                    className="w-full sm:w-auto justify-center"
                  >
                    {selectedService.isCustomQuote
                      ? "Inquire Custom Scope"
                      : `Order ${selectedService.name}`}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
