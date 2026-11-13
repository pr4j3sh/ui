import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { items } from "../src/components/data.js";
import { SITE } from "../src/lib/consts.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const write = (file, content) =>
  writeFileSync(join(root, "public", file), content);

// components.json — the component catalog, derived from the same data the docs page renders.
const components = {
  name: "frames-ui",
  version: pkg.version,
  description: SITE.DESCRIPTION,
  stylesheet: `${SITE.URL}style.css`,
  tokens: `${SITE.URL}tokens.json`,
  llms: `${SITE.URL}llms.txt`,
  sections: items.map(({ section, articles }) => ({
    section,
    components: articles.map(({ title, description, usage }) => ({
      name: title,
      description,
      usage: usage.trim(),
    })),
  })),
};

write("components.json", JSON.stringify(components, null, 2) + "\n");

// tokens.json — parsed from src/styles/tokens.css (:root and .dark blocks).
const css = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
const block = (selector) => {
  const match = css.match(new RegExp(`${selector}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : "";
};
const declarations = (selector) => {
  const body = block(selector);
  const props = {};
  for (const [, name, raw] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    const value = raw.trim();
    // bare "r g b" triplets become rgb() strings
    props[name] = /^\d+(\s+\d+){2}$/.test(value) ? `rgb(${value.replace(/\s+/g, " ")})` : value;
  }
  const scheme = body.match(/color-scheme:\s*(\w+);/)?.[1];
  return { props, colorScheme: scheme };
};
const group = (props, prefix) =>
  Object.fromEntries(
    Object.entries(props)
      .filter(([name]) => name.startsWith(prefix))
      .map(([name, value]) => [name.slice(prefix.length), value]),
  );
const light = declarations(":root");
const dark = declarations(".dark");
const tokens = {
  stylesheet: `${SITE.URL}style.css`,
  radii: group(light.props, "radius-"),
  fonts: group(light.props, "font-"),
  themes: {
    light: { colorScheme: light.colorScheme ?? "light", colors: group(light.props, "c-") },
    dark: { colorScheme: dark.colorScheme ?? "dark", colors: group(dark.props, "c-") },
  },
};

write("tokens.json", JSON.stringify(tokens, null, 2) + "\n");

// llms.txt — short agent-oriented index of the library.
const llms = `# ${SITE.TITLE} — Frames UI

${SITE.DESCRIPTION} Usable by linking the stylesheet in any HTML page.

## Usage

\`\`\`html
<link rel="stylesheet" type="text/css" href="${SITE.URL}style.css" />
\`\`\`

Or import it in a CSS file:

\`\`\`css
@import url("${SITE.URL}style.css");
\`\`\`

## Machine-readable endpoints

- ${SITE.URL}style.css — the full stylesheet (light + dark themes via the \`.dark\` class on \`<html>\`)
- ${SITE.URL}components.json — every documented component: section, name, description, raw HTML usage example
- ${SITE.URL}tokens.json — design tokens (colors for light and dark themes, radii, fonts)
- ${SITE.URL}components/ — human-readable component docs

## Notes

- Dark mode is class-based: add \`.dark\` to the \`<html>\` element.
- Components are plain HTML + CSS classes (e.g. \`.card\`, \`.tag\`, \`.alert\`, \`.btns\`); no JavaScript required.
`;

write("llms.txt", llms);

console.log("wrote public/components.json, public/tokens.json, public/llms.txt");
