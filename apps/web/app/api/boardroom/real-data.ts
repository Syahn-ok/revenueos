/** Every real, live, no-fabrication data source the Boardroom pulls from
 *  before asking the model to reason. Each lookup is independently
 *  best-effort — a miss (private company, name mismatch, rate limit) just
 *  means that one field is absent, never an error for the whole request. */
export type RealCompanyData = {
  extract?: string;
  thumbnail?: string;
  wikiUrl?: string;
  employees?: string;
  founded?: string;
  logoUrl?: string;
  isPublicCompany: boolean;
  ticker?: string;
  secRevenue?: string;
  secUrl?: string;
  marketCap?: string;
  sector?: string;
  news: { title: string; url: string; date: string }[];
  alphaVantage?: { requestsUsedToday: number; requestsLimit: number };
  ceo?: { name: string; title: string };
};

const UA = { "User-Agent": "RevenueOS-demo/1.0 (hackathon project; contact: research@example.com)" };

// ---------- Wikipedia ----------

async function fetchWikiPage(title: string) {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, {
      headers: UA,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.extract || data.type === "disambiguation") return null;
    return {
      extract: data.extract as string,
      thumbnail: data.thumbnail?.source as string | undefined,
      url: data.content_urls?.desktop?.page as string | undefined,
    };
  } catch {
    return null;
  }
}

async function fetchWikiSummary(company: string) {
  const title = company
    .trim()
    .replace(/\.(com|io|ai|co|net|org)$/i, "")
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  // "(company)" is Wikipedia's convention for exactly the collision that
  // hits one-word names like Stripe/Notion/Figma — it correctly redirects
  // to the real article (Stripe -> Stripe, Inc.) instead of a dictionary word.
  return (await fetchWikiPage(title)) ?? (await fetchWikiPage(`${title} (company)`));
}

// ---------- Wikidata ----------

async function fetchWikidataId(company: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(company)}&language=en&format=json&limit=1&type=item`,
      { headers: UA }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.search?.[0]?.id ?? null;
  } catch {
    return null;
  }
}

async function fetchWikidataClaim(qid: string, property: string) {
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qid}&property=${property}&format=json`,
      { headers: UA }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.claims?.[property]?.[0]?.mainsnak?.datavalue ?? null;
  } catch {
    return null;
  }
}

async function fetchWikidataLabel(qid: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=labels&languages=en&format=json`,
      { headers: UA }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.entities?.[qid]?.labels?.en?.value ?? null;
  } catch {
    return null;
  }
}

/** P169 (chief executive officer) commonly has several historical claims —
 *  Microsoft's includes Steve Ballmer and Bill Gates alongside Satya Nadella.
 *  Wikidata marks the currently-valid one with rank "preferred"; falling back
 *  to "no end-date qualifier" covers entities that haven't been curated that
 *  precisely. Getting this wrong means confidently naming the WRONG real CEO,
 *  which is worse than not showing one at all. */
async function fetchWikidataCeo(qid: string): Promise<{ name: string; title: string } | null> {
  try {
    const res = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qid}&property=P169&format=json`, {
      headers: UA,
    });
    if (!res.ok) return null;
    const data = await res.json();
    const claims = (data.claims?.P169 ?? []) as {
      rank: string;
      qualifiers?: Record<string, unknown>;
      mainsnak: { datavalue?: { value: { id: string } } };
    }[];
    if (!claims.length) return null;

    const current =
      claims.find((c) => c.rank === "preferred") ?? claims.find((c) => !c.qualifiers?.["P582"]) ?? claims[0];
    const personId = current.mainsnak.datavalue?.value.id;
    if (!personId) return null;

    const name = await fetchWikidataLabel(personId);
    return name ? { name, title: "CEO" } : null;
  } catch {
    return null;
  }
}

async function fetchWikidataFacts(company: string) {
  const qid = await fetchWikidataId(company);
  if (!qid) return null;

  const [employeesVal, foundedVal, websiteVal, ceo] = await Promise.all([
    fetchWikidataClaim(qid, "P1128"), // employees
    fetchWikidataClaim(qid, "P571"), // inception date
    fetchWikidataClaim(qid, "P856"), // official website
    fetchWikidataCeo(qid),
  ]);

  const facts: { employees?: string; founded?: string; website?: string; ceo?: { name: string; title: string } } = {};
  if (ceo) facts.ceo = ceo;
  if (employeesVal?.type === "quantity") {
    const n = Math.round(Number(employeesVal.value.amount));
    if (!Number.isNaN(n)) facts.employees = `~${n.toLocaleString()} employees`;
  }
  if (foundedVal?.type === "time") {
    const year = (foundedVal.value.time as string).match(/^\+?(-?\d+)/)?.[1];
    if (year) facts.founded = year;
  }
  if (websiteVal?.type === "string") {
    try {
      facts.website = new URL(websiteVal.value as string).hostname.replace(/^www\./, "");
    } catch {
      /* ignore malformed URL */
    }
  }
  return facts;
}

// ---------- Google News (RSS, no key) ----------

function decodeEntities(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function fetchRecentNews(company: string) {
  try {
    // A plain company name search picks up unrelated word usage for common-word
    // names (searching "Notion" alone returned articles about prisons and a
    // brewery called "Great Notion" — nothing to do with the software company).
    // An exact-phrase match plus a generic "company" qualifier disambiguates
    // reliably without narrowing results for already-unambiguous names.
    const query = `"${company}" company`;
    const res = await fetch(
      `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`,
      { headers: UA }
    );
    if (!res.ok) return [];
    const xml = await res.text();
    return xml
      .split("<item>")
      .slice(1, 6)
      .map((chunk) => {
        const title = decodeEntities(chunk.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
        const url = chunk.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "";
        const date = chunk.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "";
        return { title, url, date };
      })
      .filter((n) => n.title && n.url);
  } catch {
    return [];
  }
}

// ---------- SEC EDGAR + Alpha Vantage share one ticker lookup ----------
// Only ever resolves for US public companies — private companies (Stripe,
// Figma, Notion...) simply won't match, which is correct, not a bug.

let tickerCache: { data: Record<string, { cik_str: number; ticker: string; title: string }>; fetchedAt: number } | null =
  null;
const TICKER_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

async function getTickerMap() {
  if (tickerCache && Date.now() - tickerCache.fetchedAt < TICKER_CACHE_TTL_MS) return tickerCache.data;
  try {
    const res = await fetch("https://www.sec.gov/files/company_tickers.json", { headers: UA });
    if (!res.ok) return tickerCache?.data ?? null;
    const data = (await res.json()) as Record<string, { cik_str: number; ticker: string; title: string }>;
    tickerCache = { data, fetchedAt: Date.now() };
    return data;
  } catch {
    return tickerCache?.data ?? null;
  }
}

async function resolveTicker(company: string) {
  const tickers = await getTickerMap();
  if (!tickers) return null;
  const needle = company.trim().toUpperCase();
  const match = Object.values(tickers).find((c) => c.title.toUpperCase().includes(needle));
  if (!match) return null;
  return { cik: String(match.cik_str).padStart(10, "0"), ticker: match.ticker, title: match.title };
}

// Different companies (and different eras of the same company) report
// revenue under different XBRL tags — e.g. Microsoft's "Revenues" tag has
// exactly one stale entry from 2010; its real current figures are filed
// under "RevenueFromContractWithCustomerExcludingAssessedTax" (the ASC-606
// standard adopted industry-wide around 2018). Trying several and keeping
// whichever has the most recent period end avoids silently surfacing a
// technically-real-but-15-years-stale number.
const REVENUE_CONCEPTS = [
  "RevenueFromContractWithCustomerExcludingAssessedTax",
  "RevenueFromContractWithCustomerIncludingAssessedTax",
  "Revenues",
];

async function fetchSecRevenue(cik: string) {
  type Entry = { form: string; end: string; val: number; fy: number };
  const perConcept = await Promise.all(
    REVENUE_CONCEPTS.map(async (concept): Promise<Entry[]> => {
      try {
        const res = await fetch(`https://data.sec.gov/api/xbrl/companyconcept/CIK${cik}/us-gaap/${concept}.json`, {
          headers: UA,
        });
        if (!res.ok) return [];
        const data = await res.json();
        const usd = (data.units?.USD ?? []) as Entry[];
        return usd.filter((e) => e.form === "10-K");
      } catch {
        return [];
      }
    })
  );

  const latest = perConcept.flat().sort((a, b) => (b.end > a.end ? 1 : -1))[0];
  if (!latest) return null;
  return { secRevenue: `$${(latest.val / 1e9).toFixed(1)}B (FY${latest.fy}, SEC filing)` };
}

// ---------- Alpha Vantage ----------

const ALPHA_VANTAGE_DAILY_LIMIT = 25;
let alphaVantageCallsToday = { count: 0, date: new Date().toDateString() };

function trackAlphaVantageCall() {
  const today = new Date().toDateString();
  if (alphaVantageCallsToday.date !== today) alphaVantageCallsToday = { count: 0, date: today };
  alphaVantageCallsToday.count += 1;
  return alphaVantageCallsToday.count;
}

async function fetchAlphaVantageOverview(ticker: string) {
  const key = process.env.ALPHA_VANTAGE_API_KEY;
  if (!key) return null;
  const used = trackAlphaVantageCall();
  const base: { requestsUsedToday: number; requestsLimit: number; marketCap?: string; sector?: string } = {
    requestsUsedToday: used,
    requestsLimit: ALPHA_VANTAGE_DAILY_LIMIT,
  };
  try {
    const res = await fetch(`https://www.alphavantage.co/query?function=OVERVIEW&symbol=${ticker}&apikey=${key}`);
    if (!res.ok) return base;
    const data = await res.json();
    if (!data.Symbol || data.Note || data.Information) return base; // rate-limited or unknown symbol
    return {
      ...base,
      marketCap: data.MarketCapitalization ? `$${(Number(data.MarketCapitalization) / 1e9).toFixed(1)}B` : undefined,
      sector: data.Sector as string | undefined,
    };
  } catch {
    return base;
  }
}

// ---------- Orchestrator ----------

export async function fetchRealCompanyData(company: string): Promise<RealCompanyData> {
  const [wiki, wikidata, ticker, news] = await Promise.all([
    fetchWikiSummary(company),
    fetchWikidataFacts(company),
    resolveTicker(company),
    fetchRecentNews(company),
  ]);

  const [sec, av] = await Promise.all([
    ticker ? fetchSecRevenue(ticker.cik) : Promise.resolve(null),
    ticker ? fetchAlphaVantageOverview(ticker.ticker) : Promise.resolve(null),
  ]);

  return {
    extract: wiki?.extract,
    thumbnail: wiki?.thumbnail,
    wikiUrl: wiki?.url,
    employees: wikidata?.employees,
    founded: wikidata?.founded,
    logoUrl: wikidata?.website ? `https://www.google.com/s2/favicons?domain=${wikidata.website}&sz=128` : undefined,
    isPublicCompany: Boolean(ticker),
    ticker: ticker?.ticker,
    secRevenue: sec?.secRevenue,
    secUrl: ticker ? `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${ticker.cik}` : undefined,
    marketCap: av?.marketCap,
    sector: av?.sector,
    ceo: wikidata?.ceo,
    news,
    alphaVantage: av ? { requestsUsedToday: av.requestsUsedToday, requestsLimit: av.requestsLimit } : undefined,
  };
}
