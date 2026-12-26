export type ResearchSource = {
  title: string;
  url: string;
  domain: string;
  publishedAt: string | null;
  source: string;
  snippet?: string;
};

type GdeltArticle = {
  title?: string;
  url?: string;
  domain?: string;
  seendate?: string;
  language?: string;
};

type GdeltResponse = { articles?: GdeltArticle[] };

function cleanText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function safeHttpUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function normalizeGdeltDate(value: string | undefined): string | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?Z?$/);
  if (!match) return null;
  const [, year, month, day, hour = "00", minute = "00", second = "00"] = match;
  const date = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

async function searchGdelt(topic: string): Promise<ResearchSource[]> {
  const url = new URL("https://api.gdeltproject.org/api/v2/doc/doc");
  url.searchParams.set("query", topic);
  url.searchParams.set("mode", "ArtList");
  url.searchParams.set("format", "json");
  url.searchParams.set("maxrecords", "10");
  url.searchParams.set("sort", "DateDesc");
  url.searchParams.set("timespan", "14d");

  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "ATLAS-AI/0.1 local research assistant" },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`GDELT returned HTTP ${response.status}.`);

  const data = (await response.json()) as GdeltResponse;
  return (data.articles ?? []).flatMap(article => {
    const sourceUrl = safeHttpUrl(article.url);
    const title = cleanText(article.title ?? "");
    if (!sourceUrl || !title) return [];
    if (article.language && !/english/i.test(article.language)) return [];
    let domain = article.domain || "";
    if (!domain) {
      try { domain = new URL(sourceUrl).hostname.replace(/^www\./, ""); } catch { domain = "unknown source"; }
    }
    return [{
      title,
      url: sourceUrl,
      domain,
      publishedAt: normalizeGdeltDate(article.seendate),
      source: "GDELT"
    }];
  });
}

function readXmlTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? cleanText(match[1].replace(/<!\[CDATA\[|\]\]>/g, "")) : "";
}

async function searchGoogleNewsRss(topic: string): Promise<ResearchSource[]> {
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", topic);
  url.searchParams.set("hl", "en-IN");
  url.searchParams.set("gl", "IN");
  url.searchParams.set("ceid", "IN:en");

  const response = await fetch(url, {
    headers: { Accept: "application/rss+xml, application/xml, text/xml" },
    signal: AbortSignal.timeout(12_000),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`News RSS returned HTTP ${response.status}.`);

  const xml = await response.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 15).flatMap(match => {
    const block = match[1];
    const sourceUrl = safeHttpUrl(readXmlTag(block, "link"));
    const title = readXmlTag(block, "title");
    if (!sourceUrl || !title) return [];
    const source = readXmlTag(block, "source") || "Google News";
    const dateText = readXmlTag(block, "pubDate");
    const parsedDate = dateText ? new Date(dateText) : null;
    const publishedAt = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null;
    const description = readXmlTag(block, "description").slice(0, 500);
    let domain = source;
    try { domain = new URL(sourceUrl).hostname.replace(/^www\./, ""); } catch { /* keep source name */ }
    return [{
      title,
      url: sourceUrl,
      domain,
      publishedAt,
      source: "Google News RSS",
      ...(description ? { snippet: description } : {})
    }];
  });
}

export async function discoverResearchSources(topic: string): Promise<{
  sources: ResearchSource[];
  providers: string[];
  warnings: string[];
}> {
  // Run both free public discovery endpoints concurrently.
  const [gdeltResult, rssResult] = await Promise.allSettled([
    searchGdelt(topic),
    searchGoogleNewsRss(topic)
  ]);

  const warnings: string[] = [];
  const providers: string[] = [];
  const sources: ResearchSource[] = [];

  if (gdeltResult.status === "fulfilled") {
    sources.push(...gdeltResult.value);
    if (gdeltResult.value.length) providers.push("GDELT");
  } else {
    warnings.push("GDELT: " + (gdeltResult.reason instanceof Error ? gdeltResult.reason.message : "search failed"));
  }

  if (rssResult.status === "fulfilled") {
    if (rssResult.value.length) providers.push("Google News RSS");
    const known = new Set(sources.map(item => item.url));
    for (const item of rssResult.value) {
      if (!known.has(item.url)) {
        sources.push(item);
        known.add(item.url);
      }
    }
  } else {
    warnings.push("Google News RSS: " + (rssResult.reason instanceof Error ? rssResult.reason.message : "search failed"));
  }

  sources.sort((a, b) => {
    const aTime = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bTime = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bTime - aTime;
  });

  return { sources: sources.slice(0, 10), providers, warnings };
}
