// Public RSS/Atom feeds for the eight selected publishers.
export const sources = [
  { id: "rte", name: "RTÉ News", feedUrl: "https://www.rte.ie/news/rss/news-headlines.xml", enabled: true },
  { id: "the-race", name: "The Race", feedUrl: "https://the-race.com/feed/", enabled: true },
  { id: "nyt", name: "The New York Times", feedUrl: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml", enabled: true },
  { id: "bbc", name: "BBC News", feedUrl: "https://feeds.bbci.co.uk/news/rss.xml", enabled: true },
  { id: "ft", name: "Financial Times", feedUrl: "https://www.ft.com/rss/home/international", enabled: true },
  { id: "sky", name: "Sky News", feedUrl: "https://feeds.skynews.com/feeds/rss/home.xml", enabled: true },
  { id: "independent", name: "The Independent", feedUrl: "https://www.independent.co.uk/rss", enabled: true },
  { id: "irish-examiner", name: "Irish Examiner", feedUrl: "https://www.irishexaminer.com/feed/35-top_news.xml", enabled: true }
];

export const desks = [
  "Ireland & Cork", "World news", "Politics, defence & geopolitics",
  "Business & markets", "Technology & AI", "Motorsport",
  "Science & health", "Football, rugby & GAA", "Housing & cost of living",
  "Cybersecurity", "Entertainment & culture", "Travel & tourism",
  "Climate & environment"
];
