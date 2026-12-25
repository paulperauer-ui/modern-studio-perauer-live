import { renderToString } from "react-dom/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import App from "./App.jsx";
import { metadata } from "./metadata.js";

// Only public page content is pre-rendered. The calendar always loads at runtime.
const template = await readFile("dist/index.html", "utf8");
for (const [lang, meta] of Object.entries(metadata)) {
  const folder = lang === "en" ? "dist/en" : "dist";
  const markup = renderToString(<App initialLang={lang} />);
  const page = template
    .replace('<html lang="de">', '<html lang="' + lang + '">')
    .replace(/<title>.*?<\/title>/, "<title>" + meta.title + "</title>")
    .replace(/<link rel="canonical" href="[^"]+"/, '<link rel="canonical" href="' + meta.url + '"')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(title|description|locale|url)" content=")[^"]+"/g,
      (_, prefix, name) => prefix + meta[name] + '"')
    .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>');
  if (!page.includes("<h1") || !page.includes(meta.url)) throw new Error("Missing rendered page: " + lang);
  await mkdir(folder, {recursive:true});
  await writeFile(folder + "/index.html", page);
}
