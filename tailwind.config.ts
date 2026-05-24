import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // ── Seven Oceans Group brand palette ──────────────────────
        // Primary: Ocean Blue (matches 7og.co)
        brand: {
          50:  "#EEF5FF",
          100: "#D5E7FF",
          200: "#A8CEFF",
          300: "#6FABF7",
          400: "#3A84EC",
          500: "#1B60D8",   // bright ocean blue
          600: "#1248B0",
          700: "#0C3888",
          800: "#0A2B6B",
          900: "#071D4A",   // deep ocean navy
          950: "#040E28",
        },
        // Accent: Antique Gold
        gold: {
          50:  "#FBF5E6",
          100: "#F5E6C0",
          200: "#EBD08B",
          300: "#E1BA56",
          400: "#D4A42F",
          500: "#C9A84C",   // brand gold
          600: "#A8882A",
          700: "#876808",
          800: "#664900",
          900: "#3D2C00",
        },
        // Ocean green — success states
        ocean: {
          50:  "#ECFDF5",
          100: "#D1FAE5",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
      },
      boxShadow: {
        "brand-sm": "0 1px 3px 0 rgba(10,22,40,0.12), 0 1px 2px -1px rgba(10,22,40,0.08)",
        "brand-md": "0 4px 12px 0 rgba(10,22,40,0.15), 0 2px 4px -2px rgba(10,22,40,0.10)",
        "gold-glow": "0 0 0 3px rgba(201,168,76,0.25)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
