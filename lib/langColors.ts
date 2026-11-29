/**
 * Fallback language colors, keyed by GitHub linguist name.
 *
 * The GraphQL query already returns the official `color` for every Language
 * node — this map only covers the rare nulls (and any language that somehow
 * reports no color). Values are taken from GitHub's linguist colors, so hex
 * codes are official, never invented.
 */
const LINGUIST_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Less: "#1d365d",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Astro: "#ff5a03",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Scala: "#c22d40",
  Clojure: "#db5855",
  Lua: "#000080",
  Perl: "#0298c3",
  R: "#198CE7",
  MATLAB: "#e16737",
  "Objective-C": "#438eff",
  "Jupyter Notebook": "#DA5B0B",
  Dockerfile: "#384d54",
  Makefile: "#427819",
  PowerShell: "#012456",
  Zig: "#ec915c",
  Nim: "#ffc200",
  Julia: "#a270ba",
  Nix: "#7e7eff",
  Assembly: "#6E4C13",
  Batchfile: "#C1F12E",
  CoffeeScript: "#244776",
  "Emacs Lisp": "#c065db",
  "Vim Script": "#199f4b",
  TeX: "#3D6117",
  Solidity: "#AA6746",
  Roff: "#ecdebe",
  SQL: "#e38c00",
  Protocol: "#fd5c5c",
  Handlebars: "#f7931e",
  Pug: "#a86454",
  HCL: "#844FBA",
  Groovy: "#4298b8",
  OCaml: "#ef7a08",
  Erlang: "#B83998",
  "F#": "#b845fc",
  Forth: "#341671",
};

const FALLBACK = "#8b949e"; // GitHub muted gray

export function langColor(name: string | null | undefined): string {
  if (!name) return FALLBACK;
  return LINGUIST_COLORS[name] ?? FALLBACK;
}
