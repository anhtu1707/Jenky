import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Vercel Base (Monochrome)
        "vercel-black": "#171717",
        "vercel-white": "#ffffff",
        "gray-900": "#171717",
        "gray-600": "#4d4d4d",
        "gray-500": "#666666",
        "gray-400": "#808080",
        "gray-100": "#ebebeb",
        "gray-50": "#fafafa",

        // Figma Pastel Blocks (Generation States)
        "block-lime": "#dceeb1",      // Queue/Waiting
        "block-lilac": "#c5b0f4",     // Processing
        "block-mint": "#c8e6cd",      // Success/Complete
        "block-pink": "#efd4d4",      // Error/Failed
        "block-cream": "#f4ecd6",     // Info/Help
        "block-coral": "#f3c9b6",     // Warning

        // Interactive
        "link-blue": "#0072f5",
        "focus-blue": "hsl(212, 100%, 48%)",
        "accent-magenta": "#ff3d8b",

        // Semantic
        "success-green": "#1ea64a",
        "error-red": "#ff5b4f",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Arial", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        "display-hero": ["48px", { lineHeight: "1.00", letterSpacing: "-2.4px", fontWeight: "600" }],
        "display-large": ["40px", { lineHeight: "1.20", letterSpacing: "-2.0px", fontWeight: "600" }],
        "heading-xl": ["32px", { lineHeight: "1.25", letterSpacing: "-1.28px", fontWeight: "600" }],
        "heading-lg": ["24px", { lineHeight: "1.33", letterSpacing: "-0.96px", fontWeight: "600" }],
        "body-large": ["20px", { lineHeight: "1.80", letterSpacing: "normal", fontWeight: "400" }],
        "body": ["16px", { lineHeight: "1.50", letterSpacing: "normal", fontWeight: "400" }],
        "body-medium": ["16px", { lineHeight: "1.50", letterSpacing: "normal", fontWeight: "500" }],
        "body-semibold": ["16px", { lineHeight: "1.50", letterSpacing: "-0.32px", fontWeight: "600" }],
        "button": ["14px", { lineHeight: "1.43", letterSpacing: "normal", fontWeight: "500" }],
        "caption": ["12px", { lineHeight: "1.33", letterSpacing: "normal", fontWeight: "400" }],
        "mono-body": ["14px", { lineHeight: "1.50", letterSpacing: "normal", fontWeight: "400" }],
        "mono-caption": ["12px", { lineHeight: "1.33", letterSpacing: "normal", fontWeight: "500" }],
      },
      spacing: {
        "xs": "4px",
        "sm": "8px",
        "md": "12px",
        "lg": "16px",
        "xl": "24px",
        "xxl": "32px",
        "section": "48px",
        "hero": "80px",
      },
      borderRadius: {
        "subtle": "4px",
        "standard": "6px",
        "comfortable": "8px",
        "large": "12px",
        "pill": "9999px",
        "circle": "50%",
      },
      boxShadow: {
        // Shadow-as-border technique (Vercel)
        "border": "0px 0px 0px 1px rgba(0, 0, 0, 0.08)",
        "elevation": "0px 2px 2px rgba(0, 0, 0, 0.04)",
        "card": "0px 0px 0px 1px rgba(0, 0, 0, 0.08), 0px 2px 2px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px #fafafa",
        "focus": "0 0 0 2px hsl(212, 100%, 48%)",
      },
    },
  },
  plugins: [],
};

export default config;
