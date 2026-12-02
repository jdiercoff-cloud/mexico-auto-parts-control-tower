/**
 * Static news data pipeline for Mexico auto parts & tariffs.
 *
 * Reads/writes public/data/news.json. Used by build-time/static import on the frontend.
 * Impact/category fields are heuristic AI-style assessments and must be labeled as such.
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
  title: string;
  link: string;
  pubDate: string; // ISO-8601
  source: string;
  // Derived fields for existing dashboard UI
  category: Exclude<NewsCategory, "All">;
  impact: ImpactLevel;
  impactExplanation: string;
  relevance: string[];
}

export interface NewsFeedFile {
  lastUpdated: string; // ISO-8601
  articles: Array<{
    title: string;
    link: string;
    pubDate: string;
    source: string;
  }>;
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

const CATEGORY_KEYWORDS: Array<{ category: Exclude<NewsCategory, "All">; keywords: RegExp }> = [
  { category: "Severe Weather & Natural Disasters", keywords: /hurricane|flood|earthquake|storm|wildfire|disaster|drought/i },
  { category: "Labor & Political Developments", keywords: /strike|labor|labour|union|protest|election|politic|policy|government/i },
  { category: "USMCA, Tariffs & Customs", keywords: /usmca|tariff|customs|duty|trade agreement|import|export rule|section 301/i },
  { category: "Border Crossing", keywords: /nuevo laredo|laredo|border crossing|port of entry|bridge|customs wait|cbp/i },
  { category: "Transportation & Highway Security", keywords: /highway 57|carretera 57|cargo theft|hijack|robbery|security|truck|freight corridor/i },
  { category: "Supplier & Factory Disruptions", keywords: /shutdown|disruption|halt|closure|recall|shortage|factory fire|plant down/i },
  { category: "Automotive Manufacturing", keywords: /automotive|auto parts|manufacturing|plant|factory|assembly|supplier|production/i },
];

export function classifyCategory(title: string): Exclude<NewsCategory, "All"> {
  for (const { category, keywords } of CATEGORY_KEYWORDS) {
    if (keywords.test(title)) return category;
  }
  return "Automotive Manufacturing";
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export function assessImpact(title: string): { impact: ImpactLevel; explanation: string; relevance: string[] } {
  const text = title.toLowerCase();
  const relevance: string[] = [];
  const reasons: string[] = [];

  const highway57 = includesAny(text, ["highway 57", "carretera 57", "san luis potos", "matehuala"]);
  const nuevoLaredo = includesAny(text, ["nuevo laredo", "laredo", "port of entry", "border crossing"]);
  const flexitech = includesAny(text, ["flexitech", "san luis potos"]);
  const okawa = includesAny(text, ["okawa", "irapuato", "guanajuato"]);
  const disruption = includesAny(text, ["shutdown", "closure", "halt", "strike", "theft", "hijack", "disaster", "flood", "earthquake", "tariff increase", "blockade", "delay"]);
  const sector = includesAny(text, ["automotive", "auto parts", "manufacturing", "supply chain", "usmca", "customs", "tariff"]);

  if (highway57) { relevance.push("Highway 57 transportation route"); reasons.push("Mentions Highway 57 / SLP corridor used by the primary route."); }
  if (nuevoLaredo) { relevance.push("Nuevo Laredo / Laredo border operations"); reasons.push("Mentions the Nuevo Laredo–Laredo border crossing used for planned delivery."); }
  if (flexitech) { relevance.push("Flexitech Automotive Mexico (San Luis Potosí)"); reasons.push("Directly references Flexitech or San Luis Potosí, the primary supplier location."); }
  if (okawa) { relevance.push("Okawa Mexicana (Irapuato)"); reasons.push("Directly references Okawa or Irapuato, the backup supplier location."); }
  if (relevance.length === 0 && sector) { relevance.push("General Mexico–US automotive supply chain"); reasons.push("Relevant to the broader Mexico–US automotive parts supply chain context."); }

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

  return { impact, explanation: reasons.join(" "), relevance: relevance.length ? relevance : ["General monitoring"] };
}

export function enrichArticles(feed: NewsFeedFile): NewsArticle[] {
  return (feed.articles ?? []).map((a) => {
    const { impact, explanation, relevance } = assessImpact(a.title || "");
    return {
      title: a.title || "Untitled article",
      link: a.link || "#",
      pubDate: a.pubDate || feed.lastUpdated,
      source: a.source || "Unknown source",
      category: classifyCategory(a.title || ""),
      impact,
      impactExplanation: explanation,
      relevance,
    };
  });
}
