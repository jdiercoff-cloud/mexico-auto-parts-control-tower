/**
 * News & Intelligence types and classification logic.
 *
 * Articles come from the GDELT 2.0 DOC API (external, real-time source).
 * Impact assessments are AI-generated heuristics and must be labeled as such.
 * Never invent headlines, dates, or claim disruptions without article evidence.
 */

export type NewsCategory =
  | "All"
  | "Transportation & Highway Security"
  | "Border Crossing"
  | "USMCA, Tariffs & Customs"
  | "Automotive Manufacturing"
  | "Supplier & Factory Disruptions"
  | "Labor & Political Developments"
  | "Severe Weather & Natural Disasters";

export type ImpactLevel = "High" | "Medium" | "Low";

export interface NewsArticle {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string; // ISO string from GDELT
  summary: string;
  category: Exclude<NewsCategory, "All">;
  impact: ImpactLevel;
  impactExplanation: string;
  relevance: string[];
}

export interface NewsFeedResult {
  articles: NewsArticle[];
  retrievedAt: string; // ISO
  error?: string;
  stale?: boolean;
}

export const NEWS_CATEGORIES: Exclude<NewsCategory, "All">[] = [
  "Transportation & Highway Security",
  "Border Crossing",
  "USMCA, Tariffs & Customs",
  "Automotive Manufacturing",
  "Supplier & Factory Disruptions",
  "Labor & Political Developments",
  "Severe Weather & Natural Disasters",
];

// Legacy per-category queries kept for reference/UI taxonomy; live retrieval uses
// fewer combined queries in lib/news-feed.ts to respect GDELT rate limits.
export const GDELT_QUERIES: Record<Exclude<NewsCategory, "All">, string> = {
  "Transportation & Highway Security":
    '(Mexico "Highway 57" OR "cargo theft" OR "truck hijacking" OR "freight security" automotive)',
  "Border Crossing":
    '("Nuevo Laredo" OR "Laredo Texas" border crossing trade trucks automotive)',
  "USMCA, Tariffs & Customs":
    '(USMCA OR tariff OR customs automotive Mexico United States parts)',
  "Automotive Manufacturing":
    '("Mexican automotive manufacturing" OR "auto parts factory Mexico" OR "automotive plant Mexico")',
  "Supplier & Factory Disruptions":
    '(Mexico automotive supplier factory shutdown disruption production halt)',
  "Labor & Political Developments":
    '(Mexico automotive labor strike union political policy manufacturing)',
  "Severe Weather & Natural Disasters":
    '(Mexico severe weather hurricane flood earthquake supply chain logistics disruption)',
};

const CATEGORY_KEYWORDS: Array<{ category: Exclude<NewsCategory, "All">; keywords: RegExp }> = [
  { category: "Severe Weather & Natural Disasters", keywords: /hurricane|flood|earthquake|storm|wildfire|disaster|drought/i },
  { category: "Labor & Political Developments", keywords: /strike|labor|labour|union|protest|election|politic|policy|government/i },
  { category: "USMCA, Tariffs & Customs", keywords: /usmca|tariff|customs|duty|trade agreement|import|export rule|section 301/i },
  { category: "Border Crossing", keywords: /nuevo laredo|laredo|border crossing|port of entry|bridge|customs wait|cbp/i },
  { category: "Transportation & Highway Security", keywords: /highway 57|carretera 57|cargo theft|hijack|robbery|security|truck|freight corridor/i },
  { category: "Supplier & Factory Disruptions", keywords: /shutdown|disruption|halt|closure|recall|shortage|factory fire|plant down/i },
  { category: "Automotive Manufacturing", keywords: /automotive|auto parts|manufacturing|plant|factory|assembly|supplier|production/i },
];

export function classifyCategory(title: string, snippet: string): Exclude<NewsCategory, "All"> {
  const text = `${title} ${snippet}`;
  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.test(text)) return category;
  }
  return "Automotive Manufacturing";
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export function assessImpact(title: string, snippet: string): { impact: ImpactLevel; explanation: string; relevance: string[] } {
  const text = `${title} ${snippet}`.toLowerCase();
  const relevance: string[] = [];
  const reasons: string[] = [];

  const highway57 = includesAny(text, ["highway 57", "carretera 57", "san luis potos", "matehuala"]);
  const nuevoLaredo = includesAny(text, ["nuevo laredo", "laredo", "port of entry", "border crossing"]);
  const flexitech = includesAny(text, ["flexitech", "san luis potos"]);
  const okawa = includesAny(text, ["okawa", "irapuato", "guanajuato"]);
  const disruption = includesAny(text, ["shutdown", "closure", "halt", "strike", "theft", "hijack", "disaster", "flood", "earthquake", "tariff increase", "blockade", "delay"]);
  const sector = includesAny(text, ["automotive", "auto parts", "manufacturing", "supply chain", "usmca", "customs"]);

  if (highway57) {
    relevance.push("Highway 57 transportation route");
    reasons.push("Mentions Highway 57 / SLP corridor used by the primary route.");
  }
  if (nuevoLaredo) {
    relevance.push("Nuevo Laredo / Laredo border operations");
    reasons.push("Mentions the Nuevo Laredo–Laredo border crossing used for planned delivery.");
  }
  if (flexitech) {
    relevance.push("Flexitech Automotive Mexico (San Luis Potosí)");
    reasons.push("Directly references Flexitech or San Luis Potosí, the primary supplier location.");
  }
  if (okawa) {
    relevance.push("Okawa Mexicana (Irapuato)");
    reasons.push("Directly references Okawa or Irapuato, the backup supplier location.");
  }
  if (relevance.length === 0 && sector) {
    relevance.push("General Mexico–US automotive supply chain");
    reasons.push("Relevant to the broader Mexico–US automotive parts supply chain context.");
  }

  let impact: ImpactLevel = "Low";
  if ((highway57 || nuevoLaredo || flexitech || okawa) && disruption) {
    impact = "High";
    reasons.push("Combines a directly relevant location/entity with disruption language; could affect planned operations if confirmed.");
  } else if (highway57 || nuevoLaredo || flexitech || okawa || (sector && disruption)) {
    impact = "Medium";
    reasons.push("Touches a relevant route/entity or sector disruption; monitor for confirmation and operational effect.");
  } else {
    reasons.push("General sector news with no direct evidence of impact to the named suppliers, Highway 57, or Laredo crossing.");
  }

  return {
    impact,
    explanation: reasons.join(" "),
    relevance: relevance.length ? relevance : ["General monitoring"],
  };
}

export function buildArticleId(url: string, title: string): string {
  let hash = 0;
  const input = `${url}|${title}`;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `news-${Math.abs(hash)}`;
}
