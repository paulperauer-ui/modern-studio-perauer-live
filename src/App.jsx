
import { useEffect, useMemo, useRef, useState } from "react";
import { updateMetadata } from "./metadata.js";
import {
  MapPin,
  Mail,
  Phone,
  Mountain,
  Trees,
  Snowflake,
  Check,
  ChevronRight,
  Globe,
  PawPrint,
  CreditCard,
  Home,
  Euro,
  Sparkles,
  ExternalLink,
  Wifi,
  UtensilsCrossed,
  BedDouble,
  ShowerHead,
  WashingMachine,
  Monitor,
  KeyRound,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  FileText,
  Bike,
  Waves,
  MountainSnow,
  MessageCircle,
  Menu,
  X,
} from "lucide-react";

function Button({ children, href, outline = false, target, rel }) {
  const className = `btn ${outline ? "btn-outline" : "btn-solid"}`;
  if (href) return <a className={className} href={href} target={target} rel={rel}>{children}</a>;
  return <button className={className} type="button">{children}</button>;
}

function Card({ children, className = "" }) {
  return <div className={`card ${className}`.trim()}>{children}</div>;
}

function SectionTitle({ eyebrow, title, text }) {
  return (
    <div className="section-title">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}

const galleryData = {
  de: [
    {
      title: "Schlafen & Entspannen",
      images: [
        { src: "/images/hero-bed.jpg", alt: "Bett und Schlafbereich" },
        { src: "/images/table-wardrobe.jpg", alt: "Tisch und offener Kasten" },
      ],
    },
    {
      title: "Küche & Wohnen",
      images: [
        { src: "/images/entry-kitchen.jpg", alt: "Eingangsbereich und Küche" },
        { src: "/images/kitchen-line.jpg", alt: "Küchenzeile" },
        { src: "/images/fridge-dishwasher.jpg", alt: "Kühlschrank und Geschirrspüler" },
      ],
    },
    {
      title: "Bad & Komfort",
      images: [
        { src: "/images/bathroom-shower.jpg", alt: "Badezimmer mit Dusche" },
        { src: "/images/sink-toilet.jpg", alt: "Waschbecken und Toilette" },
        { src: "/images/sink-towelwarmer.jpg", alt: "Waschbecken und Handtuchwärmer" },
      ],
    },
  ],
  en: [
    {
      title: "Sleep & unwind",
      images: [
        { src: "/images/hero-bed.jpg", alt: "Bed and sleeping area" },
        { src: "/images/table-wardrobe.jpg", alt: "Table and open wardrobe" },
      ],
    },
    {
      title: "Kitchen & living",
      images: [
        { src: "/images/entry-kitchen.jpg", alt: "Entry and kitchen" },
        { src: "/images/kitchen-line.jpg", alt: "Kitchen line" },
        { src: "/images/fridge-dishwasher.jpg", alt: "Fridge and dishwasher" },
      ],
    },
    {
      title: "Bathroom & comfort",
      images: [
        { src: "/images/bathroom-shower.jpg", alt: "Bathroom with shower" },
        { src: "/images/sink-toilet.jpg", alt: "Sink and toilet" },
        { src: "/images/sink-towelwarmer.jpg", alt: "Sink and towel warmer" },
      ],
    },
  ],
};

function StudioPhoto({ image, mode = "grid", sizes }) {
  const full = mode === "full";
  const hero = mode === "hero";
  const widths = full || hero ? [640, 1280, 1920] : [640, 1280];
  const base = image.src.replace(/\.jpg$/, "");
  return (
    <picture className={"photo-" + mode}>
      <source type="image/webp" sizes={sizes}
        srcSet={widths.map(w => base + "-" + w + ".webp " + w + "w").join(", ")} />
      <img className={full ? "lightbox-image" : hero ? "hero-image" : undefined}
        src={image.src} alt={image.alt} decoding="async" loading={mode === "grid" ? "lazy" : "eager"}
        fetchpriority={hero ? "high" : "auto"} />
    </picture>
  );
}

function Lightbox({ images, index, lang, onClose, onPrev, onNext }) {
  const dialog = useRef(null);
  const touchStart = useRef(null);
  const open = index !== null;
  const de = lang === "de";
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const trigger = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    const surface = element.querySelector(".lightbox-inner");
    // Prevent a one-finger swipe from starting a fling that swallows the next tap.
    function handleMove(event) {
      if (touchStart.current && event.cancelable && event.touches.length === 1) event.preventDefault();
    }
    surface.addEventListener("touchmove", handleMove, { passive: false });
    return () => {
      surface.removeEventListener("touchmove", handleMove);
      touchStart.current = null;
      element.close();
      document.body.style.overflow = previous;
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog ref={dialog} className="lightbox-backdrop" aria-label={de ? "Fotogalerie" : "Photo gallery"}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") onPrev();
        if (e.key === "ArrowRight") onNext();
      }}>
      <button type="button" className="lightbox-close" onClick={onClose} aria-label={de ? "Bild schließen" : "Close image"}>
        <X size={22} />
      </button>
      <button type="button" className="lightbox-arrow lightbox-arrow-left" onClick={onPrev} aria-label={de ? "Vorheriges Bild" : "Previous image"}>
        <ChevronLeft size={24} />
      </button>
      <button type="button" className="lightbox-arrow lightbox-arrow-right" onClick={onNext} aria-label={de ? "Nächstes Bild" : "Next image"}>
        <ChevronRightIcon size={24} />
      </button>
      <div className="lightbox-topbar">
        <div className="lightbox-counter" aria-live="polite">{index + 1} / {images.length}</div>
      </div>
      <div className="lightbox-inner"
        onTouchStart={e => { touchStart.current = e.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1 ? e.touches[0] : null; }}
        onTouchCancel={() => { touchStart.current = null; }}
        onTouchEnd={e => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || e.touches.length) return;
          const dx = e.changedTouches[0].clientX - start.clientX;
          const dy = e.changedTouches[0].clientY - start.clientY;
          if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) (dx > 0 ? onPrev : onNext)();
        }}>
        <StudioPhoto image={images[index]} mode="full" sizes="96vw" />
      </div>
    </dialog>
  );
}

function Gallery({ lang, onOpen }) {
  const groups = galleryData[lang];
  let runningIndex = 0;

  return (
    <div className="gallery-groups">
      {groups.map((group) => {
        const startIndex = runningIndex;
        runningIndex += group.images.length;

        return (
          <div className="gallery-group" key={group.title}>
            <div className="gallery-group-title">{group.title}</div>
            <div className={`gallery-grid gallery-count-${group.images.length}`}>
              {group.images.map((img, idx) => (
                <button
                  key={img.src}
                  type="button"
                  className="gallery-item gallery-button"
                  onClick={() => onOpen(startIndex + idx)}
                  title={lang === "de" ? "Bild groß öffnen" : "Open image large"}
                  aria-label={img.alt + (lang === "de" ? " – Vollbild öffnen" : " – Open full screen")}
                >
                  <StudioPhoto image={img} sizes={group.images.length === 2
                    ? "(max-width: 980px) 96vw, 560px"
                    : "(max-width: 980px) 96vw, (max-width: 1100px) 48vw, 370px"} />
                  <div className="gallery-overlay">
                    {lang === "de" ? "Vollbild öffnen" : "Open fullscreen"}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function formatMonth(date, lang) {
  return new Intl.DateTimeFormat(lang === "de" ? "de-AT" : "en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function weekdayLabels(lang) {
  return lang === "de" ? ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
}

function getMonthGrid(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const first = new Date(year, month, 1);
  const firstDay = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - firstDay);
  const days = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// The booking feeds do not specify a guaranteed end of coverage.
const previewMonths = 12;
const viennaDay = () => new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Vienna", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());

function AvailabilityCalendar({ lang }) {
  const [data, setData] = useState(null);
  const [todayKey, setTodayKey] = useState(viennaDay);
  const [monthOffset, setMonthOffset] = useState(0);
  const loading = data === null;
  const reliable = data?.available === true && !data.partial;

  useEffect(() => {
    let active = true;
    let controller;
    let lastCheck = 0;
    async function refresh() {
      if (controller || document.hidden) return;
      controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      setTodayKey(viennaDay());
      try {
        const response = await fetch("/api/availability", { signal: controller.signal });
        const json = await response.json();
        if (active) setData({
          available: response.ok && json.available === true && Array.isArray(json.unavailableDates),
          unavailableDates: Array.isArray(json.unavailableDates) ? json.unavailableDates : [],
          partial: json.partial === true,
        });
      } catch {
        if (active) setData({ available: false, unavailableDates: [] });
      } finally {
        clearTimeout(timeout);
        lastCheck = Date.now();
        controller = null;
      }
    }
    const tick = () => {
      if (!document.hidden) {
        setTodayKey(viennaDay());
        if (Date.now() - lastCheck >= 300000) refresh();
      }
    };
    const start = setTimeout(refresh, 0);
    const interval = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      active = false;
      clearTimeout(start);
      clearInterval(interval);
      controller?.abort();
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const unavailable = useMemo(() => new Set(data?.unavailableDates || []), [data]);
  const [year, month] = todayKey.split("-").map(Number);
  const months = [0, 1].map(offset => new Date(year, month - 1 + monthOffset + offset, 1));
  const lastOffset = previewMonths - months.length;
  const whatsappInquiry = lang === "de"
    ? "https://wa.me/436707019210?text=Hallo%20Paul%2C%20ich%20interessiere%20mich%20f%C3%BCr%20das%20Modern%20Studio%20Perauer.%20Ich%20w%C3%BCrde%20gern%20einen%20Zeitraum%20anfragen."
    : "https://wa.me/436707019210?text=Hi%20Paul%2C%20I%27m%20interested%20in%20Modern%20Studio%20Perauer%20and%20would%20like%20to%20ask%20about%20some%20dates.";

  return (
    <div className="availability-wrap">
      <div className="availability-head">
        <div>
          <div className="small-kicker">{lang === "de" ? "Live-Kalender" : "Live calendar"}</div>
          <h3>{lang === "de" ? "Verfügbarkeit auf einen Blick" : "Availability at a glance"}</h3>
        </div>
        {reliable ? (
          <div className="legend">
            <span><i className="legend-box available"></i>{lang === "de" ? "frei" : "available"}</span>
            <span><i className="legend-box unavailable"></i>{lang === "de" ? "belegt" : "booked"}</span>
          </div>
        ) : null}
      </div>

      {!loading && !reliable ? (
        <div role="status" className="availability-status-message availability-status-error">
          {data.partial
            ? (lang === "de"
                ? "Die Verfügbarkeit kann gerade nicht zuverlässig angezeigt werden, weil nicht alle Kalenderquellen erreichbar sind. Bitte den gewünschten Zeitraum direkt per E-Mail, Telefon oder WhatsApp anfragen."
                : "Availability cannot currently be shown reliably because not all calendar sources are reachable. Please ask about your preferred dates directly by email, phone or WhatsApp.")
            : (lang === "de"
                ? "Die Verfügbarkeit kann gerade nicht geladen werden. Bitte den gewünschten Zeitraum direkt per E-Mail, Telefon oder WhatsApp anfragen."
                : "Availability cannot be loaded right now. Please ask about your preferred dates directly by email, phone or WhatsApp.")}
        </div>
      ) : null}

      {reliable ? (
        <div className="calendar-nav">
          <button
            type="button"
            className="calendar-nav-btn"
            onClick={() => setMonthOffset((v) => Math.max(0, v - 1))}
            disabled={monthOffset === 0}
            aria-disabled={monthOffset === 0}
            title={monthOffset === 0 ? (lang === "de" ? "Frühere Monate sind nicht relevant." : "Earlier months are not relevant.") : ""}
          >
            <ChevronLeft size={16} />
            {lang === "de" ? "frühere Monate" : "earlier months"}
          </button>
          <button type="button" className="calendar-nav-btn" disabled={monthOffset >= lastOffset} onClick={() => setMonthOffset(v => Math.min(v + 1, lastOffset))}>
            {lang === "de" ? "spätere Monate" : "later months"}
            <ChevronRightIcon size={16} />
          </button>
        </div>
      ) : null}

      {loading ? (
        <div role="status" className="availability-loading">
          {lang === "de" ? "Kalender wird geladen ..." : "Loading calendar ..."}
        </div>
      ) : reliable ? (
        <div className="calendar-grid-two">
          {months.map((monthDate) => {
            const days = getMonthGrid(monthDate);
            return (
              <div className="calendar-card" key={monthDate.toISOString()}>
                <div className="calendar-title" aria-live="polite">{formatMonth(monthDate, lang)}</div>
                <div className="calendar-weekdays">
                  {weekdayLabels(lang).map((day) => <div key={day}>{day}</div>)}
                </div>
                <div className="calendar-days">
                  {days.map((day) => {
                    const inMonth = day.getMonth() === monthDate.getMonth();
                    const key = dateKey(day);
                    const isUnavailable = unavailable.has(key);
                    const isPast = inMonth && key < todayKey;
                    const isToday = key === todayKey;
                    const state = lang === "de"
                      ? (isPast ? "vergangen" : isUnavailable ? "belegt" : "frei")
                      : (isPast ? "past" : isUnavailable ? "booked" : "available");
                    return (
                      <div
                        key={key}
                        aria-hidden={!inMonth} aria-current={isToday && inMonth ? "date" : undefined}
                        className={[
                          "calendar-day",
                          inMonth ? "" : "outside",
                          isUnavailable ? "booked" : "free",
                          isPast ? "past" : "",
                          isToday ? "today" : "",
                        ].join(" ").trim()}
                      >
                        {day.getDate()}<span className="sr-only"> {state}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      <p className="calendar-note">
        {lang === "de"
          ? "Die Verfügbarkeit wird automatisch synchronisiert und dient als Orientierung. Bitte deinen Wunschzeitraum dennoch direkt per E-Mail, Telefon oder WhatsApp bestätigen lassen."
          : "Availability syncs automatically and is shown for guidance. Please still confirm your preferred dates directly by email, phone or WhatsApp."}
      </p>

      <div className="direct-inquiry-card">
        <div className="direct-inquiry-title">
          {reliable ? (lang === "de" ? "Freien Zeitraum gefunden?" : "Found dates that work for you?") : (lang === "de" ? "Wunschzeitraum anfragen" : "Ask about your dates")}
        </div>
        <p className="direct-inquiry-copy">
          {lang === "de"
            ? "Dann schreib mir einfach direkt. Persönlicher Kontakt, flexible Absprache und unkomplizierter Self Check-in – auch mit Haustier."
            : "Just message me directly. Personal contact, flexible arrangements and easy self check-in – pets are welcome too."}
        </p>
        <div className="direct-inquiry-actions">
          <a className="direct-inquiry-btn direct-inquiry-primary" href={whatsappInquiry} target="_blank" rel="noopener noreferrer">
            {lang === "de" ? "Direkt per WhatsApp anfragen" : "Ask directly on WhatsApp"}
          </a>
          <a className="direct-inquiry-btn direct-inquiry-secondary" href="tel:+436707019210">
            {lang === "de" ? "Anrufen" : "Call"}
          </a>
        </div>
      </div>
    </div>
  );
}

const languageKey = "modern-studio-language";

export default function App({ initialLang = "de" }) {
  const [lang, setLang] = useState(initialLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);
  const header = useRef(null);

  function changeLanguage(next, remember = true) {
    setLang(next);
    setMenuOpen(false);
    if (remember) {
      try { localStorage.setItem(languageKey, next); } catch { /* Optional preference */ }
    }
    const url = new URL(window.location.href);
    url.pathname = next === "en" ? "/en/" : "/";
    window.history.replaceState(null, "", url);
    updateMetadata(document, next);
  }

  useEffect(() => {
    try {
      if (initialLang === "de" && localStorage.getItem(languageKey) === "en") changeLanguage("en", false);
    } catch { /* The site also works with storage disabled. */ }
  }, [initialLang]);

  useEffect(() => {
    if (!menuOpen) return;
    function outside(e) {
      if (!header.current?.contains(e.target)) setMenuOpen(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuToggle.current?.focus();
      }
    }
    const desktop = window.matchMedia("(min-width: 1081px)");
    const close = () => setMenuOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const t = useMemo(() => ({
    de: {
      nav: { stay: "Studio", gallery: "Fotos", features: "Ausstattung", location: "Lage", pricing: "Preise", availability: "Verfügbarkeit", contact: "Kontakt", legal: "Rechtliches" },
      hero: {
        badge: "Ferienwohnung in Gmünd in Kärnten",
        title: "Modern Studio Perauer",
        subtitle: "Frisch renoviertes Studio für 2 Personen – modern, gemütlich und hochwertig ausgestattet. Ideal für Paare, Kletterer, Wanderer, Skifahrer und aktive Gäste, die eine stilvolle und unkomplizierte Unterkunft suchen.",
        primaryCta: "Jetzt anfragen",
        secondaryCta: "Fotos ansehen",
        highlights: ["ab 65 € / Nacht", "Clever geplante 22 m²", "5 Gehminuten ins Zentrum", "starke Lage für Aktivurlaub", "Gratis Parkplatz", "Self Check-in ab 15 Uhr"],
        overlayTitle: "Modern wohnen, entspannt ankommen",
        overlayCopy: "Frisch renoviertes Studio mit Einbauküche, Rain Shower und Stadtzentrum in wenigen Minuten.",
      },
      value: {
        eyebrow: "Für 2 Personen",
        title: "Warum dieses Studio?",
        intro: "Das Studio verbindet moderne Ausstattung, klare Gestaltung und eine sehr praktische Lage. Es ist frisch renoviert, hochwertig eingerichtet und so geplant, dass man sich sofort wohlfühlt – ideal für zwei Personen, die entspannt wohnen und die Region aktiv erleben möchten.",
        cards: [
          { title: "Modern und stimmig ausgestattet", text: "Frisch renoviert, stilvoll eingerichtet und mit genau den Dingen ausgestattet, die einen Aufenthalt angenehm machen – von der Einbauküche bis zur Regendusche." },
          { title: "Top-Ausgangspunkt für aktive Tage", text: "Klettern, Wandern, Winterausflüge, Kultur in Gmünd und vieles mehr sind schnell erreichbar. Das Zentrum ist nur wenige Gehminuten entfernt." },
          { title: "Flexibel und unkompliziert", text: "Auf Wunsch persönlicher Check-in oder eigenständiger Check-in per Schlüsselbox – dazu direkter Kontakt per Mail, Telefon oder WhatsApp." },
        ],
      },
      facts: {
        title: "Auf einen Blick",
        items: ["Studio für 1–2 Personen", "Schlafbereich · Doppelbett · eigenes Bad", "22 m² frisch renoviert", "Einbauküche mit Geschirrspüler", "Regendusche im modernen Bad", "WLAN & Arbeitsplatz", "Haustiere erlaubt: 30 € pro Aufenthalt", "Check-in ab 15:00 · Check-out bis 10:00"],
      },
      features: {
        title: "Alles, was man braucht",
        groups: [
          { title: "Studio & Komfort", items: ["Doppelbett", "Tisch und offener Kleiderschrank", "Ruhiger, durchdachter Grundriss", "Ideal für Paare und aktive Reisende"] },
          { title: "Küche & Alltag", items: ["Einbauküche", "Kühlschrank", "Geschirrspüler", "Waschmaschine im anderen Teil des Hauses"] },
          { title: "Gut zu wissen", items: ["Persönlicher Check-in oder Self Check-in per Schlüsselbox", "Zugang über eine Steintreppe", "Direkte Anfrage per Mail, Telefon oder WhatsApp", "Bezahlung vor Ort in bar"] },
        ],
      },
      icons: { kitchen: "Küche", wifi: "WLAN", bed: "Doppelbett", shower: "Rain Shower", work: "Arbeitsplatz", wash: "Waschmaschine" },
      audience: { title: "Ideal für", items: ["Paare", "Junge Reisende", "Kletterer", "Wanderer", "Skifahrer", "Alle, die Qualität ohne Schnickschnack wollen"] },
      reviews: {
        title: "Bewertungen & Inserate",
        text: "Die Unterkunft wird auf Airbnb und Booking.com hervorragend bewertet. Besonders häufig genannt werden Sauberkeit, Ausstattung, Lage und der unkomplizierte Check-in. Die aktuellen Bewertungen findest du direkt auf den beiden Plattformen.",
        stats: ["Hervorragend bewertet auf Airbnb", "Hervorragend bewertet auf Booking.com"],
        airbnb: "Airbnb ansehen",
        booking: "Booking.com ansehen",
      },
      location: {
        title: "Top-Lage für Sommer und Winter",
        text: "Die Unterkunft liegt in Waschanger 33 in 9853 Gmünd in Kärnten. Das Zentrum der Künstlerstadt ist in rund fünf Gehminuten erreichbar. Nicht weit entfernt liegen der Millstätter See, das Maltatal mit Hochalmstraße und Kölnbreinsperre. Im Winter ist die Lage ideal als Ausgangspunkt zum Skifahren und für Touren, im Sommer für Wandern, Radfahren und Ausflüge ans Wasser.",
        points: ["Gmünd mit Kunst, Altstadt und Kultur in kurzer Distanz", "Nicht weit zum Millstätter See und ins Maltatal", "Starker Ausgangspunkt für Skifahren, Touren und Sommeraktivitäten"],
        mapTitle: "Lage direkt ansehen",
      },
      nearby: [
        { label: "Millstätter See", icon: Waves },
        { label: "Maltatal & Hochalmstraße", icon: Mountain },
        { label: "Kölnbreinsperre", icon: MountainSnow },
        { label: "Radfahren im Sommer", icon: Bike },
      ],
      pricing: { title: "Preise & Buchung", price: "ab 65 € / Nacht", note: "Der genaue Preis richtet sich nach Personenzahl und Aufenthaltsdauer. Endreinigung: 30 € pro Aufenthalt. Zzgl. gesetzlicher Ortstaxe. Wochen- und Monatsrabatte sind möglich.", payment: "Bezahlung vor Ort in bar." },
      availability: { title: "Verfügbarkeit", text: "Hier siehst du die nächsten freien und belegten Tage. Du kannst auch zu späteren Monaten weiterblättern." },
      contact: { title: "Direkt anfragen", text: "Am besten direkt per E-Mail, Telefon oder WhatsApp anfragen. So bleibt es persönlich, einfach und ohne unnötige Plattformgebühren.", phoneLabel: "Telefon", mailLabel: "E-Mail", addressLabel: "Adresse", phone: "+43 670 7019210", mail: "perauerappartments@gmail.com", address: "Waschanger 33, 9853 Gmünd in Kärnten, Österreich", ctaMail: "E-Mail schreiben", ctaCall: "Anrufen", ctaWhatsApp: "WhatsApp" },
      legal: {
        title: "Impressum",
        intro: "Angaben gemäß § 5 ECG / Offenlegung gemäß Mediengesetz.",
        mediaOwner: "Medieninhaber und für den Inhalt verantwortlich",
        purposeTitle: "Unternehmensgegenstand / Zweck der Website",
        purposeText: "Information über die Ferienunterkunft „Modern Studio Perauer“ sowie Möglichkeit zur direkten Kontaktaufnahme und Buchungsanfrage.",
        lineTitle: "Grundlegende Richtung der Website (Blattlinie)",
        lineText: "Diese Website dient der Präsentation der Ferienunterkunft „Modern Studio Perauer“ sowie der Information von Interessenten und Gästen.",
        privacyTitle: "Datenschutz",
        privacyIntro: "Der Schutz Ihrer persönlichen Daten ist uns wichtig. Wir verarbeiten Ihre Daten ausschließlich im Rahmen der gesetzlichen Bestimmungen.",
        privacyPoints: [
          "Verantwortlicher: Paul Perauer, Waschanger 33, 9853 Gmünd in Kärnten, Österreich",
          "Beim Besuch der Website werden technische Zugriffsdaten durch den Hosting-Anbieter verarbeitet.",
          "Wenn Sie per E-Mail, Telefon oder WhatsApp Kontakt aufnehmen, werden Ihre Angaben zur Bearbeitung Ihrer Anfrage verarbeitet.",
          "Externe Dienste bzw. Links können insbesondere Google Maps, WhatsApp, Airbnb und Booking.com betreffen.",
          "Der Verfügbarkeitskalender verarbeitet technische Daten zur Anzeige und Aktualisierung freier bzw. belegter Tage.",
          "Sie haben grundsätzlich das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch.",
        ],
      },
      footer: { line1: "Modern Studio Perauer", line2: "Persönlich. Flexibel. Unkompliziert." },
    },
    en: {
      nav: { stay: "Studio", gallery: "Gallery", features: "Features", location: "Location", pricing: "Pricing", availability: "Availability", contact: "Contact", legal: "Legal" },
      hero: {
        badge: "Holiday apartment in Gmünd in Carinthia",
        title: "Modern Studio Perauer",
        subtitle: "Freshly renovated studio for 2 guests – modern, cosy and thoughtfully equipped. Perfect for couples, climbers, hikers, skiers and active travellers looking for a stylish and uncomplicated stay.",
        primaryCta: "Send inquiry",
        secondaryCta: "View gallery",
        highlights: ["from €65 / night", "Smartly designed 22 m²", "5 minutes to town centre", "great base for active stays", "free parking", "self check-in from 3 pm"],
        overlayTitle: "Stay modern, arrive with ease",
        overlayCopy: "Freshly renovated studio with built-in kitchen, rain shower and the town centre just minutes away.",
      },
      value: {
        eyebrow: "For 2 guests",
        title: "Why this studio?",
        intro: "The studio combines modern comfort, clean design and a very practical location. It has been freshly renovated, carefully furnished and planned so that two guests can settle in easily and enjoy both the apartment and the region.",
        cards: [
          { title: "Modern and well equipped", text: "Freshly renovated, tastefully furnished and equipped with the features that make a stay feel easy – from the built-in kitchen to the rain shower." },
          { title: "Excellent base for active days", text: "Climbing, hiking, winter trips, culture in Gmünd and much more are all within easy reach. The town centre is only a short walk away." },
          { title: "Flexible and uncomplicated", text: "Personal check-in or self check-in via lockbox, plus direct contact by email, phone or WhatsApp." },
        ],
      },
      facts: {
        title: "At a glance",
        items: ["Studio for 1–2 guests", "Sleeping area · double bed · private bathroom", "22 m² freshly renovated", "Built-in kitchen with dishwasher", "Rain shower in a stylish bathroom", "Wi‑Fi & workspace", "Pets welcome: €30 per stay", "Check-in from 15:00 · Check-out until 10:00"],
      },
      features: {
        title: "Everything you need",
        groups: [
          { title: "Studio & comfort", items: ["Double bed", "Table and open wardrobe", "Quiet and well-planned layout", "Ideal for couples and active travellers"] },
          { title: "Kitchen & daily stay", items: ["Built-in kitchen", "Fridge", "Dishwasher", "Washing machine in another part of the house"] },
          { title: "Good to know", items: ["Personal check-in or self check-in via lockbox", "Access via stone staircase", "Direct inquiries by email, phone or WhatsApp", "Payment on site in cash"] },
        ],
      },
      icons: { kitchen: "Kitchen", wifi: "Wi‑Fi", bed: "Double bed", shower: "Rain shower", work: "Workspace", wash: "Washing machine" },
      audience: { title: "Perfect for", items: ["Couples", "Young travellers", "Climbers", "Hikers", "Skiers", "Anyone who wants quality without fuss"] },
      reviews: {
        title: "Reviews & listings",
        text: "The property is highly rated on both Airbnb and Booking.com. Guests especially mention cleanliness, equipment, location and easy check-in. You can find the latest ratings directly on the two platforms.",
        stats: ["Highly rated on Airbnb", "Highly rated on Booking.com"],
        airbnb: "View on Airbnb",
        booking: "View on Booking.com",
      },
      location: {
        title: "Top location for summer and winter",
        text: "The studio is located at Waschanger 33, 9853 Gmünd in Carinthia, Austria. The centre of the artists' town is around five minutes away on foot. The Millstätter See, the Maltatal with the Hochalmstraße and the Kölnbrein dam are all within easy reach. In winter, the location works very well as a base for skiing and touring; in summer for hiking, cycling and trips to the water.",
        points: ["Gmünd with art, old town charm and culture nearby", "Not far from Millstätter See and Maltatal", "Excellent base for skiing, touring and summer activities"],
        mapTitle: "See the location directly",
      },
      nearby: [
        { label: "Millstätter See", icon: Waves },
        { label: "Maltatal & Hochalmstraße", icon: Mountain },
        { label: "Kölnbrein dam", icon: MountainSnow },
        { label: "Cycling in summer", icon: Bike },
      ],
      pricing: { title: "Pricing & booking", price: "from €65 / night", note: "The exact rate depends on the number of guests and length of stay. Final cleaning: €30 per stay. Plus the applicable local tourist tax. Weekly and monthly discounts are available.", payment: "Payment on site in cash." },
      availability: { title: "Availability", text: "Here you can see upcoming free and booked dates. You can also browse forward to later months." },
      contact: { title: "Send a direct inquiry", text: "The easiest way is to contact us directly by email, phone or WhatsApp. Personal, simple and without unnecessary platform fees.", phoneLabel: "Phone", mailLabel: "Email", addressLabel: "Address", phone: "+43 670 7019210", mail: "perauerappartments@gmail.com", address: "Waschanger 33, 9853 Gmünd in Carinthia, Austria", ctaMail: "Send email", ctaCall: "Call now", ctaWhatsApp: "WhatsApp" },
      legal: {
        title: "Imprint",
        intro: "Information according to Austrian e-commerce and media law.",
        mediaOwner: "Media owner and responsible for content",
        purposeTitle: "Purpose of the website",
        purposeText: "Information about the holiday apartment “Modern Studio Perauer” and the possibility of direct contact and booking inquiries.",
        lineTitle: "Editorial policy",
        lineText: "This website presents the holiday apartment “Modern Studio Perauer” and provides information for interested guests.",
        privacyTitle: "Privacy policy",
        privacyIntro: "Protecting your personal data is important. Data is processed only within the framework of applicable legal provisions.",
        privacyPoints: [
          "Controller: Paul Perauer, Waschanger 33, 9853 Gmünd in Carinthia, Austria",
          "Technical access data may be processed by the hosting provider when this website is visited.",
          "If you contact us by email, phone or WhatsApp, your details are processed to handle your inquiry.",
          "External services or links may include Google Maps, WhatsApp, Airbnb and Booking.com.",
          "The availability calendar processes technical data needed to display and refresh free and booked dates.",
          "You generally have rights of access, rectification, deletion, restriction, data portability and objection.",
        ],
      },
      footer: { line1: "Modern Studio Perauer", line2: "Personal. Flexible. Easy." },
    },
  }), []);

  const c = t[lang];
  const allImages = useMemo(() => galleryData[lang].flatMap((group) => group.images), [lang]);
  const whatsappLink = "https://wa.me/436707019210";

  return (
    <div className="site-shell">
      <header ref={header} className="topbar">
        <div className="container topbar-inner">
          <div className="brand">Modern Studio Perauer</div>
          <button ref={menuToggle} className="menu-toggle" type="button" aria-controls="site-nav"
            aria-expanded={menuOpen}
            aria-label={lang === "de" ? (menuOpen ? "Menü schließen" : "Menü öffnen") : (menuOpen ? "Close menu" : "Open menu")}
            onClick={() => setMenuOpen(value => !value)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="site-nav" className={menuOpen ? "nav is-open" : "nav"}
            aria-label={lang === "de" ? "Hauptnavigation" : "Main navigation"}
            onClick={() => setMenuOpen(false)}>
            <a href="#studio">{c.nav.stay}</a>
            <a href="#gallery">{c.nav.gallery}</a>
            <a href="#features">{c.nav.features}</a>
            <a href="#location">{c.nav.location}</a>
            <a href="#pricing">{c.nav.pricing}</a>
            <a href="#availability">{c.nav.availability}</a>
            <a href="#contact">{c.nav.contact}</a>
            <a href="#legal">{c.nav.legal}</a>
          </nav>
          <button className="lang-toggle" type="button" lang={lang === "de" ? "en" : "de"} aria-label={lang === "de" ? "Switch to English" : "Auf Deutsch wechseln"} onClick={() => changeLanguage(lang === "de" ? "en" : "de")}>
            <Globe size={16} />
            <span>{lang === "de" ? "EN" : "DE"}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-intro">
            <div className="badge"><Sparkles size={16} /> {c.hero.badge}</div>
            <h1>{c.hero.title}</h1>
            <p className="hero-copy">{c.hero.subtitle}</p>
            <div className="cta-row">
              <Button href="#contact">{c.hero.primaryCta} <ChevronRight size={16} /></Button>
              <Button href="#gallery" outline>{c.hero.secondaryCta}</Button>
            </div>
            <div className="highlight-grid">
              {c.hero.highlights.map((item) => <div className="highlight" key={item}>{item}</div>)}
            </div>
          </div>

          <div className="hero-image-wrap">
            <StudioPhoto mode="hero" image={allImages[0]} sizes="(max-width: 640px) 640px, (max-width: 1180px) 96vw, 880px" />
            <div className="hero-overlay-card">
              <div className="overlay-kicker">Modern Studio Perauer</div>
              <div className="overlay-title">{c.hero.overlayTitle}</div>
              <div className="overlay-copy">{c.hero.overlayCopy}</div>
            </div>
          </div>
        </section>

        <section id="studio" className="container section">
          <SectionTitle eyebrow={c.value.eyebrow} title={c.value.title} text={c.value.intro} />
          <div className="grid-3">
            {c.value.cards.map((card) => (
              <Card key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="container section section-tight">
          <div className="icon-grid">
            <Card className="icon-card"><UtensilsCrossed size={22} /><strong>{c.icons.kitchen}</strong></Card>
            <Card className="icon-card"><Wifi size={22} /><strong>{c.icons.wifi}</strong></Card>
            <Card className="icon-card"><BedDouble size={22} /><strong>{c.icons.bed}</strong></Card>
            <Card className="icon-card"><ShowerHead size={22} /><strong>{c.icons.shower}</strong></Card>
            <Card className="icon-card"><Monitor size={22} /><strong>{c.icons.work}</strong></Card>
            <Card className="icon-card"><WashingMachine size={22} /><strong>{c.icons.wash}</strong></Card>
          </div>
        </section>

        <section className="container section">
          <div className="grid-2-wide">
            <Card>
              <div className="inline-head"><Home size={18} /><h3>{c.facts.title}</h3></div>
              <div className="facts-grid">
                {c.facts.items.map((item) => (
                  <div className="fact-item" key={item}><Check size={16} /> <span>{item}</span></div>
                ))}
              </div>
            </Card>
            <Card className="soft-card audience-card">
              <div className="small-kicker">{c.audience.title}</div>
              <div className="chip-wrap">
                {c.audience.items.map((item) => <span className="chip" key={item}>{item}</span>)}
              </div>
            </Card>
          </div>
        </section>

        <section id="gallery" className="container section">
          <SectionTitle
            eyebrow={lang === "de" ? "Echte Fotos" : "Real photos"}
            title={lang === "de" ? "Einblicke ins Studio" : "Inside the studio"}
            text={lang === "de"
              ? "Die Bilder sind nach Bereichen gruppiert, damit man das Studio schnell erfassen kann. Ein Klick öffnet jedes Bild groß im Vollbildmodus."
              : "The photos are grouped by area so guests can understand the studio quickly. Clicking any image opens it large in fullscreen mode."}
          />
          <Gallery lang={lang} onOpen={setLightboxIndex} />
        </section>

        <section className="container section section-tight">
          <Card className="review-section-card">
            <SectionTitle eyebrow={lang === "de" ? "Vertrauen" : "Trust"} title={c.reviews.title} text={c.reviews.text} />
            <div className="review-stats-row">
              {c.reviews.stats.map((item) => <span className="chip review-chip" key={item}>{item}</span>)}
            </div>
            <div className="cta-row">
              <Button href="https://www.airbnb.at/rooms/715928217720024482" outline target="_blank" rel="noreferrer">{c.reviews.airbnb} <ExternalLink size={16} /></Button>
              <Button href="https://www.booking.com/hotel/at/modern-studio-rental-in-gmund-in-karnten.de.html" outline target="_blank" rel="noreferrer">{c.reviews.booking} <ExternalLink size={16} /></Button>
            </div>
          </Card>
        </section>

        <section id="features" className="container section">
          <SectionTitle eyebrow={lang === "de" ? "Ausstattung" : "Features"} title={c.features.title} />
          <div className="grid-3">
            {c.features.groups.map((group) => (
              <Card key={group.title}>
                <h3>{group.title}</h3>
                <div className="list">
                  {group.items.map((item) => (
                    <div className="list-item" key={item}><Check size={16} /><span>{item}</span></div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section id="location" className="container section">
          <div className="grid-2">
            <div>
              <SectionTitle eyebrow={lang === "de" ? "Umgebung" : "Around you"} title={c.location.title} text={c.location.text} />
              <div className="list">
                {c.location.points.map((point) => (
                  <div className="location-item" key={point}><MapPin size={16} /><span>{point}</span></div>
                ))}
              </div>
              <div className="nearby-grid">
                {c.nearby.map((item) => {
                  const Icon = item.icon;
                  return <div className="nearby-item" key={item.label}><Icon size={18} /><span>{item.label}</span></div>;
                })}
              </div>
              <div className="cta-row">
                <Button href="https://maps.app.goo.gl/J5fKVc2VU9DzRR4v5" outline target="_blank" rel="noreferrer">{c.location.mapTitle} <ExternalLink size={16} /></Button>
              </div>
            </div>
            <Card className="location-card map-card">
              <div className="map-frame-wrap">
                <iframe
                  title={lang === "de" ? "Lage von Modern Studio Perauer" : "Modern Studio Perauer map"}
                  src="https://www.google.com/maps?q=Waschanger%2033,%209853%20Gm%C3%BCnd%20in%20K%C3%A4rnten,%20Austria&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
              <div className="location-body">
                <div className="activity-grid">
                  <a className="activity activity-link" href="https://maps.google.com/?q=Kletterwand+Maltatal" target="_blank" rel="noreferrer">
                    <Mountain size={18} />
                    <span>{lang === "de" ? "Klettern" : "Climbing"}</span>
                  </a>
                  <a className="activity activity-link" href="https://www.nockberge.at/" target="_blank" rel="noreferrer">
                    <Trees size={18} />
                    <span>{lang === "de" ? "Wandern" : "Hiking"}</span>
                  </a>
                  <a className="activity activity-link" href="https://www.katschberg.at/" target="_blank" rel="noreferrer">
                    <Snowflake size={18} />
                    <span>{lang === "de" ? "Skifahren" : "Skiing"}</span>
                  </a>
                </div>
                <div className="address-box">
                  <strong>{lang === "de" ? "Adresse:" : "Address:"}</strong><br />
                  Waschanger 33, 9853 Gmünd in Kärnten, Österreich
                </div>
              </div>
            </Card>
          </div>
        </section>

        <section id="pricing" className="container section">
          <div className="grid-2-wide">
            <Card className="dark-card">
              <div className="inline-head"><Euro size={18} /><div className="small-kicker invert">{c.pricing.title}</div></div>
              <div className="price">{c.pricing.price}</div>
              <p className="invert-text">{c.pricing.note}</p>
            </Card>
            <div className="grid-2">
              <Card>
                <div className="inline-head"><CreditCard size={18} /><h3>{lang === "de" ? "Zahlung" : "Payment"}</h3></div>
                <p>{c.pricing.payment}</p>
              </Card>
              <Card>
                <div className="inline-head"><KeyRound size={18} /><h3>Check-in</h3></div>
                <p>{lang === "de" ? "Persönlicher Check-in oder eigenständiger Check-in per Schlüsselbox ab 15:00 Uhr." : "Personal check-in or self check-in via lockbox from 15:00."}</p>
              </Card>
              <Card className="span-2">
                <div className="inline-head"><PawPrint size={18} /><h3>{lang === "de" ? "Haustiere" : "Pets"}</h3></div>
                <p>{lang === "de" ? "Haustiere sind willkommen. Gebühr: 30 € pro Aufenthalt." : "Pets are welcome. Fee: €30 per stay."}</p>
              </Card>
            </div>
          </div>
        </section>

        <section id="availability" className="container section">
          <SectionTitle eyebrow={lang === "de" ? "Planung" : "Planning"} title={c.availability.title} text={c.availability.text} />
          <AvailabilityCalendar lang={lang} />
        </section>

        <section id="contact" className="container section">
          <div className="grid-2">
            <div>
              <SectionTitle eyebrow={lang === "de" ? "Direkt buchen" : "Direct booking"} title={c.contact.title} text={c.contact.text} />
              <div className="contact-list">
                <div className="contact-item"><Phone size={18} /><div><div className="contact-label">{c.contact.phoneLabel}</div><a href="tel:+436707019210">{c.contact.phone}</a></div></div>
                <div className="contact-item"><Mail size={18} /><div><div className="contact-label">{c.contact.mailLabel}</div><a href="mailto:perauerappartments@gmail.com">{c.contact.mail}</a></div></div>
                <div className="contact-item"><MapPin size={18} /><div><div className="contact-label">{c.contact.addressLabel}</div><div>{c.contact.address}</div></div></div>
              </div>
            </div>
            <Card className="soft-card">
              <div className="small-kicker">{lang === "de" ? "Direkte Anfrage" : "Direct inquiry"}</div>
              <h3>{lang === "de" ? "Persönlich statt Plattform" : "Personal instead of platform"}</h3>
              <p>
                {lang === "de"
                  ? "Direkte Anfragen sind unkompliziert, persönlich und ohne unnötige Gebühren. Schreib einfach eine kurze Nachricht, ruf an oder schick eine WhatsApp."
                  : "Direct inquiries are simple, personal and avoid unnecessary platform fees. Just send a short message, call or write on WhatsApp."}
              </p>
              <div className="cta-row">
                <Button href="mailto:perauerappartments@gmail.com">{c.contact.ctaMail}</Button>
                <Button href="tel:+436707019210" outline>{c.contact.ctaCall}</Button>
                <Button href={whatsappLink} outline target="_blank" rel="noreferrer"><MessageCircle size={16} /> {c.contact.ctaWhatsApp}</Button>
              </div>
            </Card>
          </div>
        </section>

        <section id="legal" className="container section">
          <SectionTitle eyebrow={lang === "de" ? "Rechtliches" : "Legal"} title={c.legal.title} text={c.legal.intro} />
          <div className="grid-2-wide">
            <Card>
              <div className="inline-head"><FileText size={18} /><h3>{c.legal.title}</h3></div>
              <div className="legal-block">
                <strong>{c.legal.mediaOwner}</strong><br />
                Paul Perauer<br />
                Waschanger 33<br />
                9853 Gmünd in Kärnten<br />
                Österreich<br /><br />
                Telefon: +43 670 7019210<br />
                E-Mail: perauerappartments@gmail.com<br /><br />
                <strong>{c.legal.purposeTitle}</strong><br />
                {c.legal.purposeText}<br /><br />
                <strong>{c.legal.lineTitle}</strong><br />
                {c.legal.lineText}
              </div>
            </Card>
            <Card>
              <div className="inline-head"><FileText size={18} /><h3>{c.legal.privacyTitle}</h3></div>
              <p>{c.legal.privacyIntro}</p>
              <div className="list legal-list">
                {c.legal.privacyPoints.map((point) => (
                  <div className="list-item" key={point}><Check size={16} /><span>{point}</span></div>
                ))}
              </div>
            </Card>
          </div>
        </section>
      </main>

      <Lightbox
        lang={lang}
        images={allImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={() => setLightboxIndex((prev) => prev === null ? 0 : (prev - 1 + allImages.length) % allImages.length)}
        onNext={() => setLightboxIndex((prev) => prev === null ? 0 : (prev + 1) % allImages.length)}
      />

      <footer className="footer">
        <div className="container">
          <div className="footer-title">{c.footer.line1}</div>
          <div className="footer-copy">{c.footer.line2}</div>
        </div>
      </footer>
    </div>
  );
}
