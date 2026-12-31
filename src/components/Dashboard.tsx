import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, BookOpen, Clock3, Grid2X2, LogOut, Plus, Search, Orbit, PenTool, Sun, X, ArrowDownAZ, ArrowUpAZ } from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import { pinsRequest, type Portal } from '../lib/portal';
import { BrandMark } from './Marks';
import './dashboard.css';

function Flame() {
  return <svg viewBox="0 0 170 205" className="flame" aria-hidden="true">
    <defs>
      <linearGradient id="fire" x1=".3" x2=".47" y1="1" y2="0"><stop stopColor="#ff6f25" /><stop offset=".51" stopColor="#ff9442" /><stop offset="1" stopColor="#ffda31" /></linearGradient>
    </defs>
    <path d="M92 194C38 201 4 166 13 126c8-35 54-54 45-86 18 9 23 23 24 32 25-28 39-47 29-68 32 32 50 84 31 119 9-2 13-6 23-19 5 46-18 87-73 90Z" fill="url(#fire)" />
    <path d="M45 161c23-3 68-25 66-65 15 15 30 39 12 63 11-1 19-5 28-12-18 32-63 58-93 37Z" fill="#ff822a" />
    <path d="M84 85c21-16 34-41 34-61 14 32 11 43 8 51Z" fill="#fff09b" />
    <path d="M29 104c13-11 21-22 21-35M143 36l5-12M154 47l10-5" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="4" />
  </svg>;
}

export default function Dashboard({ content }: { content: Portal }) {
  const { session, signOut, demo } = useAuth();
  const token = session?.access_token;
  const { overview, courses } = content;
  const [query, setQuery] = useState('');
  const [pins, setPins] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [onlyPins, setOnlyPins] = useState(false);
  const [order, setOrder] = useState<'hours' | 'asc' | 'desc' | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [list, setList] = useState(false);
  const [error, setError] = useState('');
  const table = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!token) return;
    let active = true;
    pinsRequest(token).then(items => { if (active) setPins(items); }).catch(() => { if (active) setError('Could not load bookmarks.'); });
    return () => { active = false; };
  }, [token]);
  async function pin(id: string) {
    if (!token || saving) return;
    setError('');
    setSaving(true);
    try { setPins(await pinsRequest(token, pins.includes(id) ? 'DELETE' : 'POST', id)); }
    catch { setError('Could not update bookmarks. Please try again.'); }
    finally { setSaving(false); }
  }
  function showList() { setList(true); setOnlyPins(false); table.current?.scrollIntoView({ block: 'nearest' }); }
  function home() { setOnlyPins(false); setList(false); setExpanded(null); setQuery(''); setOrder(null); }
  const results = courses.filter(c => (!onlyPins || pins.includes(c.id)) && `${c.title} ${c.level}`.toLowerCase().includes(query.toLowerCase().trim()));
  if (order) results.sort((a, b) => order === 'hours' ? a.hours - b.hours : (order === 'asc' ? 1 : -1) * a.title.localeCompare(b.title));
  const featurePinned = pins.includes('feature');
  return <section className="campus" aria-label="Course dashboard">
    <nav className="rail flex" aria-label="Courses">
      <button aria-label="Home" onClick={home}><BrandMark /></button>
      <div className="rail-tools flex">
        <button aria-label="Dashboard" aria-pressed={!list} onClick={home}><Grid2X2 /></button>
        <button aria-label="Upcoming courses" aria-pressed={list && !onlyPins} onClick={showList}><BookOpen /></button>
        <button aria-label="Saved courses" aria-pressed={onlyPins} disabled={demo} onClick={() => { setList(true); setOnlyPins(!onlyPins); }}><Bookmark /></button>
        <button aria-label="Sort by duration" aria-pressed={order === 'hours'} onClick={() => setOrder(order === 'hours' ? null : 'hours')}><Clock3 /></button>
      </div>
      <button aria-label="Log out" onClick={() => { void signOut().catch(() => setError('Could not log out. Please try again.')); }}><LogOut /></button>
    </nav>
    <div className="campus-content">
      <header className="course-tools flex items-center">
        <label className="course-search flex items-center"><Search /><input type="search" placeholder="Search..." value={query} aria-label="Search for a course" onChange={e => setQuery(e.target.value)} /></label>
        {error && <p className="bookmark-error" role="alert">{error}<button aria-label="Dismiss error" onClick={() => setError('')}><X /></button></p>}
        {demo && <span>Demo</span>}
        <button aria-label="Order courses by name" onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}>{order === 'asc' ? <ArrowUpAZ /> : <ArrowDownAZ />}</button>
        <button aria-label="Show bookmarks" disabled={demo} aria-pressed={onlyPins} onClick={() => setOnlyPins(!onlyPins)}><Bookmark fill={onlyPins ? 'currentColor' : 'none'} /></button>
        <button aria-label={list ? 'Show dashboard' : 'Browse courses'} onClick={list ? home : showList}>{list ? <Grid2X2 /> : <ArrowUpRight />}</button>
      </header>
      {!list && <div className="highlights">
        <article className="news tile">
          <div className="flex justify-between items-start"><span>News</span><button aria-label="Save announcement" aria-pressed={featurePinned} disabled={saving || demo} onClick={() => pin('feature')}><Bookmark fill={featurePinned ? 'currentColor' : 'none'} /></button></div>
          <h1>{overview.headline}</h1><Flame />
        </article>
        <article className="time tile"><span>Time</span><strong>{overview.hours}h</strong>
          <div className="chart flex items-end" aria-hidden="true">{overview.bars.map((h,i) => <i key={i} style={{ height: `${h / Math.max(...overview.bars) * 100}%` }} />)}</div>
        </article>
        <div className="progress-block flex">
          <article className="growth tile"><span>Progress</span><strong>+{overview.growth}%</strong></article>
          <button className="tile more-courses flex items-center justify-center" onClick={showList} aria-label="Browse upcoming courses"><Plus /></button>
        </div>
        <article className="deal tile">
          <p>Until {overview.offer_month} <b>{overview.offer_day}</b><br />choose a discount curriculum. The best <b>{overview.tutors}</b> tutors will always help you.</p>
          <div className="tutors flex" aria-hidden="true"><span /><span /><span /></div>
          <div className="deal-date flex items-center justify-between"><span>Course start</span><span>{overview.offer_start}</span></div>
        </article>
      </div>}
      <section ref={table} className="courses" aria-label="Upcoming courses">
        <div className="course-head course-grid"><h2>{onlyPins ? 'Saved courses' : overview.list_heading}</h2><span>Start</span><span>Time</span></div>
        {!results.length && <p className="no-results" role="status">{onlyPins ? 'No saved courses.' : 'No courses found.'}</p>}
        {results.map(c => <article key={c.id} className="course">
          <div className="course-grid">
            <div className="course-name flex items-center">
              <button aria-label={`Bookmark ${c.title}`} aria-pressed={pins.includes(c.id)} disabled={saving || demo} onClick={() => pin(c.id)}>{pins.includes(c.id) ? <Bookmark fill="currentColor" /> : c.id === 'graphic' ? <Sun /> : c.id === 'product' ? <Orbit /> : <PenTool />}</button>
              <strong>{c.title}</strong><span className={`level ${c.id}`}>{c.level}</span>
            </div>
            <span>{c.start_date}</span><span>{c.hours}h</span>
            <button className="details" aria-expanded={expanded === c.id} onClick={() => { setExpanded(expanded === c.id ? null : c.id); setList(true); }}>{expanded === c.id ? 'Hide details' : 'View details'}</button>
          </div>
          {expanded === c.id && <p className="course-description">{c.description}</p>}
        </article>)}
      </section>
    </div>
  </section>;
}
