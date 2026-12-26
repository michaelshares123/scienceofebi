// Published daily par yields, in percentage points. Only the fixed Treasury feed is queried.
const source = 'https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value_month=';

export function observations(xml, month) {
  const rows = new Map();
  for (const part of xml.split(/<entry\b/).slice(1)) {
    const date = part.match(/<d:NEW_DATE\b[^>]*>(\d{4}-\d{2}-\d{2})/)?.[1];
    const raw = part.match(/<d:BC_10YEAR\b[^>]*>(-?\d+(?:\.\d+)?)<\//)?.[1];
    if (date && date.replaceAll('-', '').startsWith(month) && raw &&
        Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date &&
        Date.parse(date) <= Date.now() && Math.abs(Number(raw)) < 100) {
      rows.set(date, {date, yieldPct:Number(raw)});
    }
  }
  return [...rows.values()].sort((a,b) => b.date.localeCompare(a.date));
}

export async function onRequestGet() {
  const now = new Date();
  const quotes = [];
  for (let offset = 0; offset < 2 && quotes.length < 2; offset++) {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth()-offset, 1))
      .toISOString().slice(0,7).replace('-', '');
    try {
      const response = await fetch(source + month, {signal:AbortSignal.timeout(4500)});
      if (response.ok) quotes.push(...observations(await response.text(), month));
    } catch { /* Holidays and temporary outages can leave a month empty. */ }
  }
  if (!quotes.length) return Response.json({error:'No observations'}, {status:503,headers:{'Cache-Control':'no-store'}});
  return Response.json(quotes.slice(0,2), {headers:{'Cache-Control':'public, max-age=1800, s-maxage=3600'}});
}