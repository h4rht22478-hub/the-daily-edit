import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Search, Bookmark, BookmarkCheck, RefreshCw, SlidersHorizontal, ExternalLink, Menu, X, Radio, Clock3, Newspaper, ChevronDown } from "lucide-react";
import "./styles.css";

window.onerror = function (message, source, lineno, colno, error) {
  document.body.innerHTML = `
    <div style="padding:24px;font-family:Arial;color:#8b2222">
      <h2>The Daily Edit error</h2>
      <pre style="white-space:pre-wrap">${message}</pre>
      <p>Line: ${lineno}</p>
    </div>
  `;
};

const deskFallback = [
  "Ireland & Cork", "World news", "Politics, defence & geopolitics", "Business & markets",
  "Technology & AI", "Motorsport", "Science & health", "Football, rugby & GAA",
  "Housing & cost of living", "Cybersecurity", "Entertainment & culture",
  "Travel & tourism", "Climate & environment"
];
const sourceFallback = ["RTÉ News","The Race","The New York Times","BBC News","Financial Times","Sky News","The Independent","Irish Examiner"];

function timeAgo(value) {
  if (!value) return "Time unavailable";
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (!Number.isFinite(mins)) return "Time unavailable";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins/60)}h ago`;
  return `${Math.floor(mins/1440)}d ago`;
}
function App() {
  const [stories, setStories] = useState([]);
  const [sources, setSources] = useState(sourceFallback.map(name => ({name, connected:false, enabled:true})));
  const [desks, setDesks] = useState(deskFallback);
  const [selectedDesk, setSelectedDesk] = useState("For you");
  const [selectedSource, setSelectedSource] = useState("All sources");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem("daily-edit-saved") || "[]"));
  const [showSaved, setShowSaved] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState(null);
  const [errors, setErrors] = useState([]);
  const [configured, setConfigured] = useState(0);
  const [mobileNav, setMobileNav] = useState(false);

  async function load(refresh=false) {
    setLoading(true);
    try {
      const res = await fetch(`/api/stories${refresh ? "?refresh=1" : ""}`);
const data = await res.json();
const safeStories = (data.stories || []).map(story => ({
  ...story,
  title: String(story.title || ""),
  excerpt: String(story.excerpt || ""),
  source: String(story.source || ""),
  category: String(story.category || "Latest"),
  publishedAt: String(story.publishedAt || ""),
  url: String(story.url || "")
}));
setStories(safeStories);
setFetchedAt(data.fetchedAt);
      setErrors(data.errors || []); setConfigured(data.configuredSources || 0);
    } catch { setErrors([{source:"Feed service",message:"Could not reach the local feed server. Start the app with npm run dev."}]); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    fetch("/api/config").then(r=>r.json()).then(d=>{setSources(d.sources || sources);setDesks(d.desks || desks);}).catch(()=>{});
    load();
    const timer = setInterval(() => load(), 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => localStorage.setItem("daily-edit-saved", JSON.stringify(saved)), [saved]);

const visible = useMemo(() => {
    let list = showSaved ? stories.filter(s => saved.includes(s.id)) : stories;
    if (selectedSource !== "All sources") list = list.filter(s => s.source === selectedSource);
    if (query.trim()) list = list.filter(s => `${s.title} ${s.excerpt} ${s.source}`.toLowerCase().includes(query.toLowerCase()));
    return list;
  }, [stories, saved, showSaved, selectedSource, query]);

  
  const toggleSave = id => setSaved(old => old.includes(id) ? old.filter(x=>x!==id) : [...old,id]);
  return <div className="app-shell">
    <header className="topbar">
      <button className="icon-btn mobile-menu" onClick={()=>setMobileNav(!mobileNav)} aria-label="Toggle menu">{mobileNav?<X/>:<Menu/>}</button>
      <a className="wordmark" href="#"><span className="wordmark-small">YOUR PERSONAL NEWSROOM</span><span>THE DAILY EDIT</span></a>
      <div className="top-actions">
        <span className="live-indicator"><i/> LIVE EDITION</span>
        <button className="icon-btn" onClick={()=>load(true)} title="Refresh feed"><RefreshCw size={17}/></button>
        <button className="icon-btn" onClick={()=>setShowSettings(!showSettings)} title="Settings"><SlidersHorizontal size={17}/></button>
      </div>
    </header>
    <div className="edition-line"><span>IRELAND EDITION</span><span>{new Intl.DateTimeFormat("en-IE",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date())}</span><span>INDEPENDENTLY CURATED</span></div>
    <div className="layout">
      <aside className={`sidebar ${mobileNav?"open":""}`}>
        <div className="side-label">YOUR NEWSROOM</div>
        <button className={`nav-item ${selectedDesk==="For you"&&!showSaved?"active":""}`} onClick={()=>{setSelectedDesk("For you");setShowSaved(false);setMobileNav(false)}}><Newspaper size={16}/> For you</button>
        <button className={`nav-item ${showSaved?"active":""}`} onClick={()=>{setShowSaved(true);setMobileNav(false)}}><Bookmark size={16}/> Saved stories <span className="count">{saved.length}</span></button>
        <div className="side-label desk-heading">EDITORIAL DESKS</div>
        {desks.map(d=><button key={d} className={`desk-item ${selectedDesk===d?"selected":""}`} onClick={()=>{setSelectedDesk(d);setShowSaved(false);setMobileNav(false)}}>{d}</button>)}
        <div className="sidebar-bottom"><span className="tiny-dot"/> Your sources, one intelligent feed.</div>
      </aside>
      <main className="main-content">
        <section className="welcome-row">
          <div><div className="eyebrow">{showSaved?"YOUR READING LIST":selectedDesk.toUpperCase()}</div><h1>{showSaved?"Saved stories":selectedDesk==="For you"?"The world, thoughtfully edited.":selectedDesk}</h1><p className="intro">{showSaved?"Stories you have bookmarked for later.": "A clearer view of what matters, from the sources you trust."}</p></div>
          <div className="edition-stamp"><span>THE DAILY</span><strong>EDIT</strong><small>NO. 001 · DUBLIN</small></div>
        </section>
        <section className="toolbar">
          <div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search headlines, topics and sources…" /></div>
          <div className="filter-wrap"><select value={selectedSource} onChange={e=>setSelectedSource(e.target.value)}><option>All sources</option>{sources.map(s=><option key={s.id||s.name}>{s.name}</option>)}</select><ChevronDown size={14}/></div>
        </section>
        {showSettings && <section className="settings-panel"><div className="settings-head"><div><div className="eyebrow">PUBLISHER CONNECTIONS</div><h3>Your sources</h3></div><button className="text-button" onClick={()=>setShowSettings(false)}>Close</button></div><p>Sources stay in your chosen order. Add public RSS/Atom feed URLs in <code>server/sources.js</code> to connect them.</p><div className="source-grid">{sources.map((s,i)=><div className="source-row" key={s.id||s.name}><span className="source-number">{String(i+1).padStart(2,"0")}</span><span>{s.name}</span><span className={s.connected?"status connected":"status"}>{s.connected?"CONNECTED":"NEEDS FEED URL"}</span></div>)}</div></section>}
        <div className="feed-meta"><div><span className="feed-label">{showSaved?"BOOKMARKS":"LATEST REPORTING"}</span><span className="story-count">{visible.length} {visible.length===1?"story":"stories"}</span></div><div className="updated">{loading?<><RefreshCw size={12} className="spin"/> Updating</>:fetchedAt?`Updated ${timeAgo(fetchedAt)}`:"Waiting for feed setup"}</div></div>
        {errors.length>0 && <div className="notice"><strong>Feed setup needed</strong><span>{configured===0?"Your newsroom is ready, but no RSS feeds are connected yet. Add feed URLs in server/sources.js, then refresh.":`${errors.length} source feed(s) could not be reached. Check the URLs in server/sources.js.`}</span></div>}
        {!loading && visible.length===0 ? <div className="empty-state"><div className="empty-icon"><Radio size={24}/></div><h2>{showSaved?"Nothing saved yet":"Your feed is ready for its first stories."}</h2><p>{showSaved?"Bookmark a story and it will appear here.":"Connect your publisher RSS feeds to bring live reporting into The Daily Edit."}</p>{showSettings?null:<button className="primary-button" onClick={()=>setShowSettings(true)}>Configure sources</button>}</div> :
          <div className="story-list">{visible.map((s,i)=><article className={`story ${i===0?"lead-story":""}`} key={s.id}>
            <div className="story-topline"><span className="story-source">{s.source}</span><span className="story-separator">/</span><span>{s.category || "Latest"}</span><span className="story-time"><Clock3 size={12}/>{timeAgo(s.publishedAt)}</span></div>
            <div className="story-body"><div className="story-copy"><h2>{s.title}</h2>{s.excerpt&&<p>{s.excerpt}</p>}<a className="read-link" href={s.url} target="_blank" rel="noreferrer">Read original reporting <ExternalLink size={13}/></a></div><button className="save-btn" onClick={()=>toggleSave(s.id)} aria-label="Save story">{saved.includes(s.id)?<BookmarkCheck size={19}/>:<Bookmark size={19}/>}</button></div>
          </article>)}</div>}
        <footer className="footer-note"><span>THE DAILY EDIT</span><span>Read widely. Think clearly.</span></footer>
      </main>
      <aside className="right-rail"><div className="rail-card"><div className="eyebrow">THE EDITOR'S NOTE</div><h3>More signal.<br/>Less noise.</h3><p>Your sources, brought together in one calm place. Follow a story across publishers and return to the original reporting.</p><div className="rail-rule"/><div className="rail-stat"><strong>{sources.length}</strong><span>SELECTED SOURCES</span></div><div className="rail-stat"><strong>{desks.length}</strong><span>EDITORIAL DESKS</span></div><div className="rail-stat"><strong>{saved.length}</strong><span>STORIES SAVED</span></div></div><div className="rail-bottom"><span className="tiny-dot"/> Built for curious minds in Ireland.</div></aside>
    </div>
  </div>;
}
try {
  createRoot(document.getElementById("root")).render(<App />);
} catch (error) {
  document.body.innerHTML = `
    <div style="padding:24px;font-family:Arial;color:#8b2222">
      <h2>The Daily Edit error</h2>
      <pre style="white-space:pre-wrap">${error.stack || error.message}</pre>
    </div>
  `;
}
