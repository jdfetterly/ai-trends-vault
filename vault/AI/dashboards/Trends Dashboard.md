
Central hub for monitoring daily AI papers/news plus trendlines. Requires Dataview, Database Folder, Omnisearch, and Smart Connections plugins enabled.

## Topic Momentum (rolling 8 weeks)
```dataview
TABLE topic, round(average(rows.signal_score), 2) AS avg_signal, length(rows) AS items
FROM "AI"
WHERE type = "article" AND date >= date(today) - dur(56 days)
FLATTEN topics AS topic
GROUP BY topic
SORT avg_signal DESC, items DESC
```

## Weekly Trendline (topic × week)
```dataviewjs
const pages = dv.pages('"AI"')
  .where(p => p.type === "article" && p.date);

const rows = [];
for (const page of pages) {
  const baseDate = page.date instanceof Date ? page.date : new Date(page.date);
  if (Number.isNaN(baseDate)) continue;
  const week = window.moment(baseDate).format("GGGG-[w]WW");
  const topics = Array.isArray(page.topics) ? page.topics : (page.topics ? [page.topics] : []);
  for (const topic of topics) {
    rows.push({ topic, week, score: Number(page.signal_score ?? 0) });
  }
}

const grouped = new Map();
for (const { topic, week, score } of rows) {
  const key = `${topic}||${week}`;
  if (!grouped.has(key)) {
    grouped.set(key, { topic, week, total: 0, count: 0 });
  }
  const bucket = grouped.get(key);
  bucket.total += score;
  bucket.count += 1;
}

const table = Array.from(grouped.values())
  .map(({ topic, week, total, count }) => ({
    topic,
    week,
    avg: Math.round((total / count) * 100) / 100,
    items: count,
  }))
  .sort((a, b) => {
    if (a.week === b.week) return b.avg - a.avg;
    return a.week < b.week ? 1 : -1;
  })
  .slice(0, 50);

dv.table(["topic", "week", "avg_signal", "items"], table.map(({ topic, week, avg, items }) => [topic, week, avg, items]));
```

## Fresh Today
```dataview
LIST FROM "AI" WHERE date = date(today) SORT bucket ASC, file.name
```

## Database Folder Views

![[AI Papers]]

![[AI News]]




- **Papers (30d):** configure Database Folder to read `/AI/papers` with columns `date,title,topics,entities,signal_score`.
- **News (30d):** duplicate the view for `/AI/news` with the same columns.

## Related Items
Open the Smart Connections side panel (or command palette action) after each ingest run to refresh embeddings and view suggested related notes adjacent to this dashboard.
