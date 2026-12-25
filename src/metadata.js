export const metadata = {
  de: {
    title: "Ferienwohnung Gmünd Kärnten | Modern Studio Perauer",
    description: "Modern Studio Perauer – moderne Ferienwohnung in Gmünd in Kärnten für 1–2 Personen. Zentral, haustierfreundlich, Self Check-in und Gratis-Parkplatz.",
    url: "https://www.modernstudioperauer.at/",
    locale: "de_AT",
  },
  en: {
    title: "Holiday apartment in Gmünd, Carinthia | Modern Studio Perauer",
    description: "Modern Studio Perauer in Gmünd, Austria. A holiday apartment for one or two guests near the Malta Valley and Lake Millstatt, with free parking and self check-in. Pets welcome.",
    url: "https://www.modernstudioperauer.at/en/",
    locale: "en_GB",
  },
};

export function updateMetadata(doc, lang) {
  const meta = metadata[lang];
  doc.documentElement.lang = lang;
  doc.title = meta.title;
  doc.querySelector('link[rel="canonical"]').href = meta.url;
  doc.querySelector('meta[name="description"]').content = meta.description;
  for (const prop of ["title", "description", "locale", "url"]) {
    doc.querySelector('meta[property="og:' + prop + '"]').content = meta[prop];
  }
  for (const prop of ["title", "description"]) {
    doc.querySelector('meta[name="twitter:' + prop + '"]').content = meta[prop];
  }
}
