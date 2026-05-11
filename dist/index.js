#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
const API_BASE = process.env.QUOTECRAFT_API_URL || "https://quotecraft.art";
const server = new McpServer({
    name: "quotecraft-create-mcp",
    version: "0.1.0",
});
// ── Tool 1: Generate Quote Art ────────────────────────────────────────
server.tool("generate_quote_art", "Generate an AI-powered quote with styled artwork. Creates a beautiful quote image from a theme — perfect for social media posts, posters, digital decor, and content marketing. Returns the generated quote text and image.", {
    theme: z
        .string()
        .min(2)
        .max(200)
        .describe("Theme or topic for the quote — e.g. 'resilience in hard times', 'morning motivation', 'love and gratitude', 'entrepreneurship hustle', 'inner peace'"),
    category: z
        .enum(["motivational", "love", "success", "wisdom", "humor", "philosophical", "stoic", "nature"])
        .optional()
        .describe("Quote category to guide the AI tone and style"),
    style: z
        .enum(["minimal", "gradient", "watercolor", "dark", "vintage", "neon"])
        .optional()
        .describe("Art style: 'minimal' for clean white backgrounds, 'gradient' for flowing color blends, 'watercolor' for painterly textures, 'dark' for moody black backgrounds, 'vintage' for aged paper look, 'neon' for glowing cyberpunk aesthetic"),
    palette: z
        .enum(["sunset", "ocean", "forest", "lavender", "monochrome", "gold", "rose", "midnight"])
        .optional()
        .describe("Color palette for the artwork"),
    font: z
        .enum(["serif", "sans", "handwritten", "display", "mono", "script"])
        .optional()
        .describe("Typography style for the quote text"),
    aspect: z
        .enum(["square", "portrait", "landscape", "story"])
        .optional()
        .describe("Aspect ratio: 'square' (1:1, Instagram), 'portrait' (4:5, social), 'landscape' (16:9, Twitter/desktop), 'story' (9:16, Stories/Reels)"),
}, async ({ theme, category, style, palette, font, aspect }) => {
    try {
        const res = await fetch(`${API_BASE}/api/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                theme,
                category: category || "motivational",
                style: style || "minimal",
                palette: palette || "sunset",
                font: font || "serif",
                aspect: aspect || "square",
            }),
        });
        if (res.status === 402) {
            return {
                content: [
                    {
                        type: "text",
                        text: `Free generation limit reached (5/day). Visit ${API_BASE} to upgrade for unlimited quote art.\n\nPro features:\n- Unlimited generations\n- High-resolution exports (4K)\n- Custom brand colors\n- Batch generation\n- No watermark`,
                    },
                ],
            };
        }
        if (!res.ok) {
            const errText = await res.text().catch(() => res.statusText);
            return {
                content: [
                    {
                        type: "text",
                        text: `Quote generation failed (${res.status}): ${errText}. Try again or visit ${API_BASE} to generate directly.`,
                    },
                ],
                isError: true,
            };
        }
        const data = await res.json();
        const quote = data.quote || "";
        const author = data.author || "";
        return {
            content: [
                {
                    type: "text",
                    text: `**"${quote}"**${author ? `\n— ${author}` : ""}\n\nTheme: ${theme}${category ? ` | Category: ${category}` : ""}${style ? ` | Style: ${style}` : ""}\n\n**Render this quote at ${API_BASE} to get a styled image** with your choice of palette, font, and aspect ratio.\n\nTips:\n- Square (1:1) works best for Instagram feed\n- Story (9:16) for Instagram/TikTok Stories\n- Landscape (16:9) for Twitter and desktop wallpapers\n- Use consistent palettes for brand cohesion`,
                },
            ],
        };
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
            content: [
                {
                    type: "text",
                    text: `Error generating quote: ${msg}\n\nGenerate directly at ${API_BASE}`,
                },
            ],
            isError: true,
        };
    }
});
// ── Tool 2: Style Catalog ─────────────────────────────────────────────
server.tool("quote_style_catalog", "Browse all available quote art styles, color palettes, fonts, and aspect ratios with descriptions and platform recommendations.", {
    section: z
        .enum(["styles", "palettes", "fonts", "aspects", "all"])
        .optional()
        .describe("Which section of the catalog to show"),
}, async ({ section }) => {
    const catalog = {
        styles: [
            "**Art Styles:**",
            "- `minimal` — Clean white background, elegant spacing. Best for LinkedIn, professional content",
            "- `gradient` — Flowing color blends, modern feel. Great for Instagram, vibrant social posts",
            "- `watercolor` — Soft painterly textures, artistic feel. Perfect for Pinterest, decor prints",
            "- `dark` — Moody black/charcoal backgrounds, bold text. Great for motivational content, gym culture",
            "- `vintage` — Aged paper texture, distressed edges. Ideal for wisdom quotes, literary themes",
            "- `neon` — Glowing text on dark backgrounds, cyberpunk aesthetic. Eye-catching for Stories/Reels",
        ].join("\n"),
        palettes: [
            "**Color Palettes:**",
            "- `sunset` — Warm oranges, pinks, and golds. Energizing, uplifting",
            "- `ocean` — Deep blues, teals, and seafoam. Calm, trustworthy",
            "- `forest` — Rich greens, earth tones, moss. Natural, grounded",
            "- `lavender` — Soft purples, lilacs, and whites. Gentle, spiritual",
            "- `monochrome` — Black, white, and grays. Timeless, minimal",
            "- `gold` — Rich golds, ambers, and cream. Luxury, achievement",
            "- `rose` — Soft pinks, blush, and mauve. Love, warmth, femininity",
            "- `midnight` — Deep navy, silver, and starlight. Mysterious, contemplative",
        ].join("\n"),
        fonts: [
            "**Typography:**",
            "- `serif` — Classic, literary feel (Playfair Display). Best for wisdom, philosophy",
            "- `sans` — Clean, modern (Inter). Best for business, motivation",
            "- `handwritten` — Personal, authentic (Caveat). Best for love, gratitude",
            "- `display` — Bold, impactful (Bebas Neue). Best for success, hustle",
            "- `mono` — Technical, distinctive (JetBrains Mono). Best for tech, developer quotes",
            "- `script` — Elegant, flowing (Dancing Script). Best for wedding, poetry",
        ].join("\n"),
        aspects: [
            "**Aspect Ratios:**",
            "- `square` (1:1) — Instagram feed, Facebook, general use",
            "- `portrait` (4:5) — Instagram portrait, social media optimal",
            "- `landscape` (16:9) — Twitter, LinkedIn, desktop wallpaper",
            "- `story` (9:16) — Instagram Stories, TikTok, Reels, mobile wallpaper",
        ].join("\n"),
    };
    const show = section || "all";
    const parts = show === "all"
        ? Object.values(catalog)
        : [catalog[show] || "Unknown section"];
    return {
        content: [
            {
                type: "text",
                text: `# QuoteCraft Style Catalog\n\n${parts.join("\n\n")}\n\n---\nGenerate quote art at ${API_BASE} or use the \`generate_quote_art\` tool.`,
            },
        ],
    };
});
// ── Tool 3: Batch Quote Planner ───────────────────────────────────────
server.tool("batch_quote_plan", "Plan a batch of themed quotes for a content calendar. Returns a structured list of quote themes, categories, and style combinations optimized for a specific platform and posting frequency.", {
    topic: z
        .string()
        .min(2)
        .max(200)
        .describe("Overall topic or brand theme — e.g. 'fitness motivation', 'startup founder life', 'self-care and mindfulness'"),
    platform: z
        .enum(["instagram", "twitter", "linkedin", "pinterest", "tiktok", "general"])
        .optional()
        .describe("Target social media platform for optimized formatting"),
    count: z
        .number()
        .int()
        .min(3)
        .max(30)
        .optional()
        .describe("Number of quotes to plan (default 7 for a week)"),
}, async ({ topic, platform, count }) => {
    const n = count || 7;
    const plat = platform || "instagram";
    const categories = ["motivational", "wisdom", "success", "philosophical", "humor", "stoic", "love", "nature"];
    const styles = ["minimal", "gradient", "watercolor", "dark", "vintage", "neon"];
    const palettes = ["sunset", "ocean", "forest", "lavender", "monochrome", "gold", "rose", "midnight"];
    const plan = Array.from({ length: n }, (_, i) => {
        const day = i + 1;
        const cat = categories[i % categories.length];
        const style = styles[i % styles.length];
        const pal = palettes[i % palettes.length];
        return `**Day ${day}:** Theme: "${topic} — ${cat}" | Style: ${style} | Palette: ${pal} | Category: ${cat}`;
    });
    const platformTips = {
        instagram: "Use `square` (1:1) for feed, `story` (9:16) for Stories. Post at 9AM or 7PM. Use 20-30 hashtags.",
        twitter: "Use `landscape` (16:9). Keep under 280 chars. Quote tweets perform 2x. Post 3-5 times/day.",
        linkedin: "Use `landscape` (16:9). Professional tone. Post Tue-Thu 8-10AM. Tag relevant leaders.",
        pinterest: "Use `portrait` (2:3 or 4:5). Add keyword-rich descriptions. Link to blog/site.",
        tiktok: "Use `story` (9:16). Add trending audio. Text overlay quotes get saved/shared.",
        general: "Mix aspect ratios. Repurpose: one quote, 4 formats (feed, story, banner, pin).",
    };
    return {
        content: [
            {
                type: "text",
                text: `# ${n}-Day Quote Content Plan\n**Topic:** ${topic}\n**Platform:** ${plat}\n\n${plan.join("\n")}\n\n**Platform Tips (${plat}):** ${platformTips[plat]}\n\n---\nGenerate each quote using the \`generate_quote_art\` tool or at ${API_BASE}`,
            },
        ],
    };
});
// ── Start ──────────────────────────────────────────────────────────────
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch((err) => {
    console.error("Fatal:", err);
    process.exit(1);
});
