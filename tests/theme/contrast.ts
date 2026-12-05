/**
 * WCAG contrast for the token tests. A role is a CSS value, so this resolves
 * the three spellings `styles.css` uses for an opaque colour: an `oklch()`
 * literal, `var(--color-<scale>-<step>)` (read from Tailwind's own `theme.css`,
 * which is where those values live) and a two-colour `color-mix(in oklab, …)`.
 * Greys have no chroma, so an oklab mix is a straight line in lightness.
 */

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

export type Rgb = [number, number, number];

const THEME = readFileSync(createRequire(import.meta.url).resolve("tailwindcss/theme.css"), "utf8");

/** Tailwind's palette: `--color-red-700` → its `oklch()` text. */
const PALETTE = new Map<string, string>(
  [...THEME.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
);

function oklchToRgb(l: number, c: number, hueDegrees: number): Rgb {
  const a = c * Math.cos((hueDegrees * Math.PI) / 180);
  const b = c * Math.sin((hueDegrees * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  const encode = (x: number) => {
    const v = Math.min(1, Math.max(0, x));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  };
  return linear.map(encode) as Rgb;
}

function parseOklch(text: string): Rgb {
  const match = text.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+(none|[\d.]+)\s*\)$/);
  if (!match) throw new Error(`not an opaque oklch(): ${text}`);
  const lightness = match[2] ? Number(match[1]) / 100 : Number(match[1]);
  return oklchToRgb(lightness, Number(match[3]), match[4] === "none" ? 0 : Number(match[4]));
}

/** An opaque role value as sRGB, each channel 0..1. */
export function resolve(value: string): Rgb {
  const text = value.trim();
  const variable = text.match(/^var\((--[\w-]+)\)$/);
  if (variable) {
    const named = PALETTE.get(variable[1]);
    if (!named) throw new Error(`${variable[1]} is not in Tailwind's palette`);
    return resolve(named);
  }
  const mixed = text.match(
    /^color-mix\(\s*in oklab,\s*(var\(--[\w-]+\)|oklch\([^)]*\))(?:\s+([\d.]+)%)?\s*,\s*(var\(--[\w-]+\)|oklch\([^)]*\))\s*\)$/,
  );
  if (mixed) {
    const share = mixed[2] === undefined ? 0.5 : Number(mixed[2]) / 100;
    const [from, to] = [resolve(mixed[1]), resolve(mixed[3])];
    return from.map((channel, i) => channel * share + to[i] * (1 - share)) as Rgb;
  }
  return parseOklch(text);
}

/** `ink` at `alpha` painted over `surface`: what `bg-destructive/10` looks like. */
export function over(ink: Rgb, alpha: number, surface: Rgb): Rgb {
  return ink.map((channel, i) => channel * alpha + surface[i] * (1 - alpha)) as Rgb;
}

function luminance(colour: Rgb): number {
  const [r, g, b] = colour.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The WCAG 2 contrast ratio of two opaque colours, 1..21. */
export function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
