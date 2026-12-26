import localFont from "next/font/local";

/**
 * The two fonts of the site, asked by the browser before anything else. Cairo (Arabic) stays in the layouts: it only loads
 * when a page has Arabic letters. The stand-ins shown for the first instant are in app/globals.css.
 */
const display = localFont({ src: "../node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2", variable: "--font-unbounded", weight: "200 900", display: "swap", adjustFontFallback: false });
const body = localFont({ src: "../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900", display: "swap", adjustFontFallback: false });

export const FONTS = `${display.variable} ${body.variable}`;
