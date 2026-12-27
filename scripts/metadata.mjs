import {pages, pageTitle, siteURL, siteTitle} from "../src/pages.js";

const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function metadata(id) {
  const title = escape(pageTitle(id));
  const description = escape(pages[id].description);
  const url = new URL(pages[id].path, siteURL).href;
  const image = new URL("media/wheat-lab-share.jpg", siteURL).href;
  return `<title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escape(siteTitle)}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="The name Well-being, Health, Early Adaptation and Thriving Lab over a photo of children in a wheat field.">
  <meta name="twitter:card" content="summary_large_image">`;
}
