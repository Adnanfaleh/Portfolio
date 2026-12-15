import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import {
  ALL_SKILLS, BAR, CURRENT, EMAIL, GITHUB, GROUPS, ITEMS, LINKEDIN, MORE, ORBIT, ROLES, TYPES, WHATSAPP,
  art, byId, roleById, usedIn, type Item, type ItemType, type Role, type RoleId,
} from './data';
import { Icon, Spark, Sprite, Star } from './icons';
import { burst, prefersReduced, useCountUp, useMotionLayer, useReveal } from './motion';

type Tab = 'overview' | 'built' | 'stack';
const TABS: [Tab, string][] = [['overview', 'Overview'], ['built', 'How it was built'], ['stack', 'Stack & links']];
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
const KBD = isMac ? '⌘K' : 'Ctrl K';
const isMobile = () => window.matchMedia('(max-width:900px)').matches;
const smooth = (): ScrollBehavior => (prefersReduced() ? 'auto' : 'smooth');
const scrollToWork = () => {
  const ws = document.querySelector('.ws');
  if (ws) window.scrollTo({ top: ws.getBoundingClientRect().top + scrollY - 84, behavior: smooth() });
};
const jumpTo = (sel: string) => {
  const el = document.querySelector(sel);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 76, behavior: smooth() });
};
const focusById = (id: string, delay = 0) => setTimeout(() => (document.getElementById(id) as HTMLElement | null)?.focus({ preventScroll: true }), delay);
const rich = (s: string): ReactNode[] => s.split(/<b>(.*?)<\/b>/).map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
const cssVars = (props: Record<string, string>) => props as CSSProperties;

async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
    ta.remove(); return ok;
  }
}

/** Temporarily swaps a button's label and icon (e.g. "Copied"). */
function useFlash() {
  const [f, setF] = useState<{ label: string; icon: string } | null>(null);
  const t = useRef<number | undefined>(undefined);
  const flash = useCallback((label: string, icon: string) => {
    setF({ label, icon }); clearTimeout(t.current); t.current = window.setTimeout(() => setF(null), 1800);
  }, []);
  return [f, flash] as const;
}

function readInitial() {
  const p = new URLSearchParams(location.search).get('role');
  const role = (roleById(p)?.id ?? null) as RoleId | null;
  const m = location.hash.match(/^#item-(.+)$/);
  const fromHash = m && byId(m[1]) ? m[1] : null;
  let sel = CURRENT;
  const r = role && role !== 'all' ? roleById(role) : null;
  if (r?.rank[0]) sel = r.rank[0];
  if (fromHash) sel = fromHash;
  return { role, sel, fromHash };
}

export default function App() {
  const init = useMemo(readInitial, []);
  const [type, setType] = useState<ItemType | 'all'>('all');
  const [skills, setSkills] = useState<string[]>([]);
  const [sel, setSel] = useState(init.sel);
  const [tab, setTab] = useState<Tab>('overview');
  const [more, setMore] = useState(false);
  const [role, setRole] = useState<RoleId | null>(init.role);
  const [lit, setLit] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [pal, setPal] = useState(false);
  const [menu, setMenu] = useState(false);
  const [said, setSaid] = useState('');
  const [dark, setDark] = useState(() => { try { return localStorage.getItem('theme') === 'dark'; } catch { return false; } });
  const [still, setStill] = useState(() => { try { return localStorage.getItem('af-still') === '1'; } catch { return false; } });
  const indexRef = useRef<HTMLDivElement>(null);
  const flipFrom = useRef<Map<string, DOMRect> | null>(null);

  useMotionLayer();

  // Theme and motion preference live on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* ignore */ }
  }, [dark]);
  useEffect(() => {
    document.documentElement.classList.toggle('still', still);
    try { localStorage.setItem('af-still', still ? '1' : '0'); } catch { /* ignore */ }
  }, [still]);
  useEffect(() => { document.body.classList.toggle('lock', sheet || pal); }, [sheet, pal]);

  // ---------- Derived state ----------
  const matches = useCallback((it: Item) => (type === 'all' || it.type === type) && skills.every((s) => it.skills.includes(s)), [type, skills]);
  const visible = useMemo(() => ITEMS.filter(matches), [matches]);
  const r: Role | null = role && role !== 'all' ? roleById(role)! : null;
  const fits = useMemo(() => (r ? r.rank.map(byId).filter((x): x is Item => !!x && matches(x)) : null), [r, matches]);
  const rest = useMemo(() => (r ? visible.filter((i) => !r.rank.includes(i.id)) : visible), [r, visible]);
  const top = fits?.[0]?.id ?? null;
  const item = byId(sel) ?? ITEMS[0];
  const starLabel = (id: string) => [id === CURRENT ? 'Current role' : '', id === top ? 'Top match' : ''].filter(Boolean).join(' · ');
  const badge = (id: string) => { const l = starLabel(id); return l ? <span className="badge-top"><Icon name="star" size={11} />{l}</span> : null; };

  // ---------- Actions ----------
  const select = useCallback((id: string, { open = false } = {}) => {
    if (!byId(id)) return;
    setSel((prev) => { if (prev !== id) setTab('overview'); return id; });
    try { history.replaceState(null, '', location.pathname + location.search + '#item-' + id); } catch { /* ignore */ }
    if (open && isMobile()) setSheet(true);
  }, []);
  const toggleSkill = (s: string) => {
    const next = skills.includes(s) ? skills.filter((x) => x !== s) : [...skills, s];
    setSkills(next);
    const n = ITEMS.filter((it) => (type === 'all' || it.type === type) && next.every((x) => it.skills.includes(x))).length;
    setSaid(`${n} ${n === 1 ? 'entry matches' : 'entries match'}`);
    return next.includes(s);
  };
  const clearFilters = () => { setType('all'); setSkills([]); setSaid('Filters cleared, showing all entries'); };
  const choose = (id: RoleId | null, from?: Element) => {
    if (indexRef.current && !prefersReduced()) {
      flipFrom.current = new Map([...indexRef.current.querySelectorAll<HTMLElement>('.row')].map((x) => [x.dataset.id!, x.getBoundingClientRect()]));
    }
    if (from && id) burst(from);
    setRole(id);
    const nr = id && id !== 'all' ? roleById(id)! : null;
    const first = (nr ? nr.rank.map(byId).find((x) => x && matches(x))?.id : null) ?? visible[0]?.id;
    if (first) select(first);
    setSaid(nr ? `Ranked for ${nr.label}: ${nr.rank.length} matching items first. ${first ? byId(first)!.title + ' is open.' : ''}` : 'Ranking cleared, showing every entry');
  };
  const closeSheet = () => { setSheet(false); focusById('opt-' + sel); };

  // FLIP: rows glide from their old slot to the new one when the ranking changes
  useLayoutEffect(() => {
    const before = flipFrom.current, ix = indexRef.current;
    flipFrom.current = null;
    if (!before || !ix) return;
    if (!isMobile()) ix.scrollTop = 0;
    ix.querySelectorAll<HTMLElement>('.row').forEach((x) => {
      const a = before.get(x.dataset.id!), b = x.getBoundingClientRect();
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.77,0,.175,1)' });
      } else x.animate([{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' });
    });
  }, [role]);

  // Keep ?role= in the address so a shortlist can be shared
  useEffect(() => {
    try {
      const u = new URL(location.href);
      if (role) u.searchParams.set('role', role); else u.searchParams.delete('role');
      history.replaceState(null, '', u);
    } catch { /* ignore */ }
  }, [role]);

  // Deep links: #item-<id> on load and on hash change
  useEffect(() => {
    if (init.fromHash) { if (isMobile()) setSheet(true); setTimeout(scrollToWork, 60); }
    const onHash = () => { const m = location.hash.match(/^#item-(.+)$/); if (m && byId(m[1])) select(m[1], { open: true }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [init.fromHash, select]);

  // Cross-highlight: hovering or focusing any skill lights every row that uses it
  useEffect(() => {
    const over = (e: Event) => { const c = (e.target as Element).closest?.<HTMLElement>('[data-skill]'); if (c) setLit(c.dataset.skill!); };
    const out = (e: Event) => {
      const c = (e.target as Element).closest?.<HTMLElement>('[data-skill]');
      const to = (e as globalThis.MouseEvent).relatedTarget as Node | null;
      if (c && !(to && c.contains(to))) setLit(null);
    };
    const evs: [string, EventListener][] = [['mouseover', over], ['focusin', over], ['mouseout', out], ['focusout', out]];
    evs.forEach(([n, f]) => document.addEventListener(n, f));
    return () => evs.forEach(([n, f]) => document.removeEventListener(n, f));
  }, []);

  // ⌘K / Ctrl+K opens quick search; Escape closes the open layer
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal((p) => !p); return; }
      if (e.key === 'Escape') { if (pal) setPal(false); else if (sheet) closeSheet(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // ---------- Index keyboard ----------
  const keepInView = (id: string) => {
    const row = document.getElementById('opt-' + id), ix = indexRef.current;
    if (!row || !ix || isMobile()) return;
    const t = row.offsetTop - ix.offsetTop;
    if (t < ix.scrollTop + 8) ix.scrollTop = t - 40;
    else if (t + row.offsetHeight > ix.scrollTop + ix.clientHeight - 8) ix.scrollTop = t + row.offsetHeight - ix.clientHeight + 12;
  };
  const onIndexKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rows = [...(indexRef.current?.querySelectorAll<HTMLElement>('.row') ?? [])];
    if (!rows.length) return;
    const i = rows.indexOf(document.activeElement as HTMLElement);
    let n = i;
    if (e.key === 'ArrowDown') n = Math.min(rows.length - 1, i + 1);
    else if (e.key === 'ArrowUp') n = Math.max(0, i - 1);
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = rows.length - 1;
    else if ((e.key === 'Enter' || e.key === ' ') && i > -1) { e.preventDefault(); select(rows[i].dataset.id!, { open: true }); return; }
    else return;
    e.preventDefault();
    const id = rows[Math.max(0, n)].dataset.id!;
    select(id);
    requestAnimationFrame(() => { document.getElementById('opt-' + id)?.focus({ preventScroll: true }); keepInView(id); });
  };

  // ---------- Fit check ----------
  const m = r ? r.rank.length : ITEMS.length;
  const projects = r ? r.rank.filter((id) => byId(id)!.type !== 'experience').length : 0;
  const onRolesKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const b = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('.role')], i = b.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const d: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let j: number | null = null;
    if (e.key in d) j = (i + d[e.key] + b.length) % b.length;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = b.length - 1;
    if (j === null) return;
    e.preventDefault(); b[j].focus();
  };
  const focusRole = (delay: number) => setTimeout(() => (document.querySelector<HTMLElement>('.role[tabindex="0"]') ?? document.querySelector<HTMLElement>('.role'))?.focus({ preventScroll: true }), delay);
  const [shareF, shareFlash] = useFlash();

  // ---------- Filters ----------
  const base = ITEMS.filter((i) => type === 'all' || i.type === type);
  const rs = r ? r.skills.filter((s) => ALL_SKILLS.includes(s)) : [];
  const extra = r ? [...BAR, ...MORE].filter((s) => !rs.includes(s)) : MORE;
  const chipList = [...new Set([...rs, ...(r ? [] : BAR), ...(more ? extra : []), ...skills])];
  const active = type !== 'all' || skills.length > 0;

  // ---------- Rows ----------
  let rowN = 0;
  const row = (it: Item) => {
    const i = rowN++;
    const marker = it.type === 'experience' ? `${it.mark} · ${it.short}` : `${it.mark} · ${it.cat}`;
    const sk = r ? [...it.skills].sort((a, b) => Number(r.skills.includes(b)) - Number(r.skills.includes(a))) : it.skills;
    const on = lit !== null && it.skills.includes(lit);
    return (
      <div key={it.id} className={'row' + (on ? ' lit' : '')} role="option" id={'opt-' + it.id} data-id={it.id} aria-selected={sel === it.id} tabIndex={sel === it.id ? 0 : -1} style={cssVars({ '--i': String(i) })}
        onClick={(e) => { select(it.id, { open: true }); e.currentTarget.focus({ preventScroll: true }); }}>
        <span className="row-m mono">{marker}</span>
        <span className="sel-ind mono" aria-hidden="true">Open <Icon name="right" size={12} /></span>
        {badge(it.id)}
        <span className="row-t">{it.title}</span>
        <span className="row-s">{it.role}</span>
        <span className="row-c">{sk.slice(0, 3).map((s) => {
          const h = !!r && r.skills.includes(s);
          return <span key={s} className={'chip' + (h ? ' rhit' : '') + (lit === s ? ' match' : '')}>{h && <Icon name="check" size={11} />}{s}{h && <span className="sr"> (matches the role)</span>}</span>;
        })}</span>
        <span className="hit">{on ? 'Uses ' + lit : ''}</span>
      </div>
    );
  };
  const visibleRows = r ? fits!.length + rest.length : visible.length;
  const litCount = lit ? visible.filter((it) => it.skills.includes(lit)).length : 0;

  const roleLabel = r ? `${r.label} role` : 'a software engineering role';
  const draft = `Hi Adnan — we're hiring ${r ? `${art(r.short)} ${r.short}` : 'a software engineer'}${r ? ` and your ${byId(r.rank[0])!.title} work stood out` : ''}. Are you open to a 20-minute call this week?`;
  const openLora = () => { clearFilters(); select('lora', { open: true }); scrollToWork(); };

  return (
    <>
      <Sprite />
      <a className="skip" href="#work">Skip to the work explorer</a>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="#top" aria-label="Adnan Faleh, back to top"><span className="mono-mark">AF</span><span>Adnan Faleh<small>| software engineer</small></span></a>
          <nav className="nav" aria-label="Main navigation">
            <a className="link" href="#fit">Fit check</a><a className="link" href="#work">Work</a><a className="link" href="#about">About</a><a className="link" href="#contact">Contact</a>
            <button type="button" className="search-btn" aria-label={`Search work (${isMac ? 'Command' : 'Control'} K)`} onClick={() => setPal(true)}><Icon name="search" /><span className="t">Search</span><kbd>{KBD}</kbd></button>
            <button type="button" className="icon-btn" aria-pressed={still} aria-label={still ? 'Play animations' : 'Pause animations'} title={still ? 'Play animations' : 'Pause animations'} onClick={() => setStill(!still)}>
              <svg className="i" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">{still ? <path d="M8 5l11 7-11 7z" /> : <path d="M9 6v12M15 6v12" />}</svg>
            </button>
            <button type="button" className="icon-btn" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDark(!dark)}><Icon name={dark ? 'sun' : 'moon'} size={17} /></button>
            <a className="pill pill-primary cv" href="#contact"><Icon name="mail" /><span className="t">Let’s talk</span></a>
            <button type="button" className="icon-btn menu-btn" aria-expanded={menu} aria-controls="mnav" aria-label={menu ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenu(!menu)}><Icon name={menu ? 'x' : 'menu'} size={18} /></button>
          </nav>
        </div>
        <nav className={'mnav' + (menu ? ' open' : '')} id="mnav" aria-label="Mobile navigation" onClick={(e) => { if ((e.target as Element).closest('a')) setMenu(false); }}>
          <a href="#fit">Fit check</a><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a>
        </nav>
        <div className="progress" aria-hidden="true"><i id="prog" /></div>
      </header>

      <main id="top">
        {/* ---------- Intro ---------- */}
        <section className="intro" aria-labelledby="name">
          <div className="wrap">
            <div className="intro-grid">
              <div className="intro-text">
                <div className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>Software engineer · Istanbul, Türkiye</div>
                <h1 id="name" className="split" style={{ marginTop: 10 }} aria-label="Adnan Faleh">
                  {[...'Adnan Faleh'].map((c, i) => <span key={i} className="ch" aria-hidden="true" style={cssVars({ '--i': String(i) })}>{c}</span>)}
                </h1>
                <p className="lede">I build <strong>AI product features end to end</strong> — Next.js interfaces, NestJS services, and the LLM and video pipelines behind them. Full stack · Cloud · Applied AI.</p>
                <span className="avail"><span className="pulse" aria-hidden="true" />Open to full-time roles · Remote or Istanbul</span>
                <div className="cta-row">
                  <a className="pill pill-ink mag" href="#contact"><Icon name="mail" />Get in touch</a>
                  <a className="pill pill-ghost mag" href="#fit">What are you hiring for?<svg className="i nudge" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7" /></svg></a>
                </div>
              </div>
              <div className="stage-wrap">
                <div className="stage hero-stage">
                  <div className="track hr" aria-hidden="true">
                    <div className="rot sh">
                      <div className="orb" style={cssVars({ '--a': '25deg' })}><i className="ball b-coral" /></div>
                      <div className="orb" style={cssVars({ '--a': '155deg' })}><i className="ball b-teal" /></div>
                      <div className="orb" style={cssVars({ '--a': '265deg' })}><i className="ball b-gold" /></div>
                    </div>
                  </div>
                  <div className="sparks" aria-hidden="true">{['sp1', 'sp2', 'sp3', 'sp4'].map((s) => <Spark key={s} className={s} />)}</div>
                  <div className="core"><span className="glow" aria-hidden="true" /><img src="/Profile.webp" width={280} height={280} alt="Portrait of Adnan Faleh" fetchPriority="high" /></div>
                </div>
                <button type="button" className="now mag" aria-label="Current role: Software Engineer, AI Product at Kasbly. Open it in the work explorer." onClick={() => { select(CURRENT); scrollToWork(); }}>
                  <span className="now-star"><Star /></span><span className="now-k">Current role</span><span className="now-v">Software Engineer · AI Product at <b>Kasbly</b></span>
                </button>
              </div>
            </div>
            <div className="stats" role="list" aria-label="Highlights">
              <Stat n="85">PRs merged in my <em>first month at Kasbly</em></Stat>
              <Stat n="~35">team members <em>trained monthly</em> on Google Cloud</Stat>
              <Stat n="5">projects across <em>mobile, cloud, AI</em> and research</Stat>
              <Stat n="3">languages · <em>Arabic, English, Turkish</em></Stat>
            </div>
          </div>
        </section>

        {/* ---------- Fit check ---------- */}
        <section className="fit" id="fit" aria-labelledby="askTitle">
          <div className="wrap">
            <div className="ask">
              <div className="ask-head">
                <div className="ask-copy">
                  <div className="eyebrow" style={{ color: 'hsl(var(--primary))', position: 'relative' }}>Fit check · one question</div>
                  <h2 id="askTitle" style={{ position: 'relative' }}>What are you hiring for?</h2>
                  <p className="prompt" id="askPrompt">Pick a role and the work explorer below re-ranks around it: matching work rises to the top with the reason it fits. Nothing is hidden — the rest waits under “Also relevant”.</p>
                </div>
                <div className="stage skills-stage" role="group" aria-label="My skills. Pick one to filter my work below.">
                  {[...ORBIT].reverse().map(({ ring, skills: list }) => {
                    const step = 360 / list.length, off = ring === 3 ? 30 : ring === 1 ? 20 : 0;
                    const balls: [number, string][] = ring === 3 ? [[66, 'b-teal'], [282, 'b-gold']] : ring === 2 ? [[45, 'b-gold'], [225, 'b-coral']] : [[80, 'b-coral'], [200, 'b-teal']];
                    return (
                      <div key={ring} className={'track t' + ring}>
                        <div className={'rot s' + ring}>
                          {list.map((s, k) => (
                            <div key={s} className="orb" style={cssVars({ '--a': `${off + k * step}deg` })}>
                              <button type="button" className={'planet' + (skills.includes(s) ? ' on' : '') + (lit === s ? ' hot' : '')} data-skill={s} aria-pressed={skills.includes(s)} aria-label={`Filter my work by ${s}`}
                                onClick={() => { if (toggleSkill(s)) scrollToWork(); }}><span>{s}</span></button>
                            </div>
                          ))}
                          {balls.map(([a, c]) => <div key={a} className="orb" style={cssVars({ '--a': `${a}deg` })} aria-hidden="true"><i className={'ball ' + c} /></div>)}
                        </div>
                      </div>
                    );
                  })}
                  <div className="hub" aria-hidden="true"><b>{ORBIT.reduce((n, o) => n + o.skills.length, 0)}</b><span>skills</span></div>
                </div>
              </div>
              <div className="roles" role="group" aria-label="Role you are hiring for" aria-describedby="askPrompt" onKeyDown={onRolesKey}>
                {ROLES.map((ro, i) => {
                  const n = ro.id === 'all' ? ITEMS.length : ro.rank.length, on = role === ro.id;
                  return (
                    <button key={ro.id} type="button" className="role" aria-pressed={on} tabIndex={(role ? on : i === 0) ? 0 : -1} onClick={(e) => choose(ro.id, e.currentTarget)}>
                      <span className="r-icon"><Icon name={ro.icon} size={20} /><span className="r-check"><Icon name="check" size={13} /></span></span>
                      <span className="r-label">{ro.label}</span>
                      <span className="r-count">{ro.id === 'all' ? `All ${n} items` : `${n} matching items`}</span>
                    </button>
                  );
                })}
              </div>
              <div className="meter-row">
                <div className="meter" aria-hidden="true">{ITEMS.map((x, i) => <span key={x.id} className={role && i < m ? 'on' : ''} style={{ transitionDelay: prefersReduced() ? '0ms' : `${i * 16}ms` }} />)}</div>
                <p className="meter-text" aria-live="polite">
                  {!role ? <>No role picked yet — showing all <b>{ITEMS.length}</b> items.</>
                    : r ? <><b>{m}</b> of {ITEMS.length} items match {art(r.short)} {r.short} · <span className="muted">{m - projects} {m - projects === 1 ? 'job' : 'jobs'}, {projects} {projects === 1 ? 'project' : 'projects'}</span></>
                      : <>Showing all <b>{ITEMS.length}</b> items, current role first.</>}
                </p>
                <div className="meter-actions">
                  {r && <button type="button" className="pill pill-text" onClick={async () => { const ok = await copyText(location.href.split('#')[0]); shareFlash(ok ? 'Link copied — opens on this shortlist' : 'Copy failed — use the address bar', ok ? 'check' : 'alert'); }}>
                    <Icon name={shareF?.icon ?? 'link'} /><span>{shareF?.label ?? 'Copy link to this shortlist'}</span></button>}
                  {role && <button type="button" className="pill pill-text" onClick={() => { choose(null); focusRole(0); }}><Icon name="reset" /><span>Clear choice</span></button>}
                  <button type="button" className={'pill ' + (role ? 'pill-primary' : 'pill-text')} onClick={() => { scrollToWork(); focusById('opt-' + sel, prefersReduced() ? 0 : 450); }}>
                    <span>{r ? `See the ${m} ${m === 1 ? 'match' : 'matches'}` : 'Explore the work'}</span><Icon name="down" /></button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Work explorer ---------- */}
        <section className="work" id="work" aria-labelledby="work-h">
          <div className="wrap">
            <div className="work-head">
              <div>
                <div className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>{r ? `Your shortlist · ${r.label}` : `Work explorer · ${ITEMS.length} entries`}</div>
                <h2 id="work-h" style={{ marginTop: 10 }}>{r ? <>Proof for {art(r.short)} <em>{r.short}</em>, ranked.</> : 'Every role and project, one click deep.'}</h2>
                <p>{r ? `${m} matching ${m === 1 ? 'entry' : 'entries'} first, each with the reason it fits; the other ${ITEMS.length - m} sit under Also relevant. Filters still apply.` : 'Pick an entry to open it on the right. Hover a skill to see everywhere it was used; click it to filter.'}</p>
              </div>
              <button type="button" className="pill pill-ghost" onClick={() => setPal(true)}><Icon name="search" />Jump to… <kbd>{KBD}</kbd></button>
            </div>

            <div className="ws">
              <div className="toolbar">
                <div className="tb-row">
                  <div className="seg" role="group" aria-label="Filter by type">
                    {TYPES.map(([k, l]) => {
                      const n = ITEMS.filter((i) => (k === 'all' || i.type === k) && skills.every((s) => i.skills.includes(s))).length;
                      return <button key={k} type="button" aria-pressed={type === k} onClick={() => setType(k)}>{l}<span className="n">{n}</span></button>;
                    })}
                  </div>
                  <div className="result" aria-live="polite"><span>Showing <b>{visible.length}</b> of {ITEMS.length}</span>{active && <button type="button" className="linkbtn" onClick={clearFilters}>Clear filters</button>}</div>
                </div>
                <div className="chips" role="group" aria-label="Filter by skill">
                  {r && <span className="lbl mono"><Icon name="check" size={12} />For {r.label}</span>}
                  {chipList.map((s) => {
                    const n = base.filter((i) => i.skills.includes(s)).length, on = skills.includes(s), hit = rs.includes(s);
                    return (
                      <button key={s} type="button" className={'fchip tap' + (n ? '' : ' zero') + (hit ? ' rs' : '') + (lit === s ? ' hot' : '')} data-skill={s} aria-pressed={on}
                        aria-label={`${s}${hit ? ', a skill for this role' : ''}, used in ${n} ${n === 1 ? 'entry' : 'entries'}`} onClick={() => toggleSkill(s)}>
                        {hit && <Icon name="check" size={12} className="i rsi" />}{s}<span className="cnt" aria-hidden="true">{n}</span>
                      </button>
                    );
                  })}
                  <button type="button" className="fchip tap more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Fewer skills' : `+${extra.filter((s) => !skills.includes(s)).length} more`}</button>
                </div>
              </div>
              <div className="body">
                <div className={'index' + (lit ? ' lighting' : '')} ref={indexRef} role="listbox" aria-label="Roles and projects" aria-describedby="kbhelp" onKeyDown={onIndexKey}>
                  {lit && visibleRows > 0 && <div className="litbar" aria-hidden="true">{litCount} of {visibleRows} shown {litCount === 1 ? 'entry uses' : 'entries use'} {lit}</div>}
                  {!visible.length ? (
                    <div className="empty" role="status">
                      <div className="ring"><Icon name="filter" size={20} /></div>
                      <h3>Nothing matches {[type !== 'all' ? TYPES.find((t) => t[0] === type)![1] : '', ...skills].filter(Boolean).join(' + ')}</h3>
                      <p>No single entry uses all of these together. Remove a filter, or start again from everything.{r ? ` Your ${r.label} ranking stays.` : ''}</p>
                      <button type="button" className="pill pill-primary" onClick={clearFilters}>Clear filters</button>
                    </div>
                  ) : r ? (
                    <>
                      <div role="group" aria-label={`Fits ${r.label}`}>
                        <div className="grp-h mono fits-h" aria-hidden="true"><span>Fits {r.label}</span><span>{fits!.length}</span></div>
                        {fits!.length ? fits!.map(row) : <p className="nomatch">None of the {r.label} matches pass these filters. The other entries are below.</p>}
                      </div>
                      {rest.length > 0 && (
                        <div role="group" aria-label="Also relevant">
                          <div className="grp-h mono also" aria-hidden="true"><span>Also relevant</span><span>{rest.length}</span></div>
                          {rest.map(row)}
                        </div>
                      )}
                    </>
                  ) : (
                    (['experience', 'project', 'research'] as ItemType[]).map((g) => {
                      const rows = visible.filter((x) => x.type === g);
                      if (!rows.length) return null;
                      return (
                        <div key={g} role="group" aria-label={GROUPS[g]}>
                          <div className="grp-h mono" aria-hidden="true"><span>{GROUPS[g]}</span><span>{rows.length}</span></div>
                          {rows.map(row)}
                        </div>
                      );
                    })
                  )}
                </div>
                <section id="detail" className={'detail' + (sheet ? ' open' : '')} aria-label="Selected entry">
                  <Detail key={`${item.id}|${role}`} it={item} r={r} tab={tab} setTab={setTab} badge={badge(item.id)}
                    onSkill={(s) => { toggleSkill(s); if (isMobile()) closeSheet(); }} onBack={closeSheet} />
                </section>
              </div>
            </div>
            <p id="kbhelp" className="muted kbhelp">Tip: use <kbd>↑</kbd> <kbd>↓</kbd> to move through the list, and <kbd>{KBD}</kbd> to jump to anything. Every entry has its own link.</p>
            <p className="sr" aria-live="polite">{said}</p>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section className="about" id="about" aria-labelledby="about-h">
          <div className="wrap">
            <div className="eyebrow" style={{ color: 'hsl(var(--primary))' }}>About</div>
            <h2 id="about-h" className="about-h">Product surface, and the systems underneath.</h2>
            <div className="about-grid">
              <RevealCard delay={0}><div className="eyebrow" style={{ color: 'hsl(var(--accent))' }}>Research interest</div><h3>Catastrophic forgetting</h3><p>How models adapt to new tasks through continual learning without losing what they already know — the question behind my LoRA study on BANKING77.</p><button type="button" className="linkbtn" style={{ paddingLeft: 0 }} onClick={openLora}>Open the LoRA study</button></RevealCard>
              <RevealCard delay={80}><div className="eyebrow muted">Education</div><h3>Software Engineering</h3><p>Istanbul Aydın University</p></RevealCard>
              <RevealCard delay={160}><div className="eyebrow muted">Languages</div><h3>Three, daily</h3><div className="langs"><span><b>Arabic</b>Native</span><span><b>English</b>Fluent</span><span><b>Turkish</b>Intermediate</span></div></RevealCard>
            </div>
          </div>
        </section>

        {/* ---------- Contact ---------- */}
        <Contact roleLabel={roleLabel} draft={draft} onChangeRole={() => { jumpTo('#fit'); focusRole(prefersReduced() ? 0 : 400); }} />
      </main>
      <footer><div className="wrap"><span>© {new Date().getFullYear()} Adnan Faleh</span><span className="eyebrow">Built with curiosity · Istanbul, Türkiye</span><a href="#top" style={{ fontWeight: 700, color: 'hsl(var(--primary))' }}>Back to top ↑</a></div></footer>

      {pal && <Palette onClose={() => setPal(false)} onPick={(k, id) => {
        setPal(false);
        if (k === 'item') { if (!matches(byId(id)!)) clearFilters(); select(id, { open: true }); scrollToWork(); setTimeout(() => { document.getElementById('opt-' + id)?.focus({ preventScroll: true }); keepInView(id); }, 80); }
        else if (k === 'role') { choose(id as RoleId); scrollToWork(); }
        else { setType('all'); setSkills([id]); scrollToWork(); setTimeout(() => { document.querySelector<HTMLElement>('#work .row')?.focus({ preventScroll: true }); }, 80); }
      }} />}
    </>
  );
}

function Stat({ n, children }: { n: string; children: ReactNode }) {
  const { ref, text } = useCountUp(n);
  return <div className="stat" role="listitem"><b ref={ref}>{text}</b><span>{children}</span></div>;
}

function RevealCard({ delay, children }: { delay: number; children: ReactNode }) {
  const rv = useReveal<HTMLDivElement>(delay);
  return <div ref={rv.ref} className={'card ' + rv.className} style={rv.style}>{children}</div>;
}

// ---------- Detail pane ----------
function Detail({ it, r, tab, setTab, badge, onSkill, onBack }: {
  it: Item; r: Role | null; tab: Tab; setTab: (t: Tab) => void; badge: ReactNode; onSkill: (s: string) => void; onBack: () => void;
}) {
  const [copyF, copyFlash] = useFlash();
  const why = r && it.why[r.id];
  const meta = it.type === 'experience' ? `Experience ${it.mark}` : `${GROUPS[it.type]} · ${it.cat}`;
  const onTabsKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const k = TABS.map((t) => t[0]), i = k.indexOf(tab), next = k[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    setTab(next); focusById('tab-' + next);
  };
  const skillChip = (s: string, count = false) => {
    const n = usedIn(s);
    return <button key={s} type="button" className="chip tap" data-skill={s} aria-label={`Filter the list by ${s}${count ? `, used in ${n} ${n === 1 ? 'entry' : 'entries'}` : ''}`} onClick={() => onSkill(s)}>{s}{count && <span className="cnt" aria-hidden="true">{n}</span>}</button>;
  };
  const links = [
    ...(it.site ? [<a key="site" className="lnk" href={it.site[1]} target="_blank" rel="noreferrer"><span><Icon name="link" size={18} /> Company website<small>{it.site[0]}</small></span><Icon name="up" size={18} /></a>] : []),
    ...it.links.map(([t, s, h]) => <a key={h} className="lnk" href={h} target="_blank" rel="noreferrer"><span><Icon name="github" size={18} /> {t}<small>{s}</small></span><Icon name="up" size={18} /></a>),
  ];
  return (
    <>
      <div className="sheet-bar"><button type="button" className="pill pill-ghost" onClick={onBack}><Icon name="left" />Back to all work</button><span className="mono muted">{it.mark}</span></div>
      <div className="d-in enter">
        <div className="d-meta mono"><span className="dot" aria-hidden="true" />{meta}{badge}</div>
        <div className="d-title">
          <h2 id="d-h" tabIndex={-1}>{it.title}</h2>
          <button type="button" className="copylink" onClick={async () => { const ok = await copyText(location.href.split('#')[0] + '#item-' + it.id); copyFlash(ok ? 'Link copied' : 'Copy failed', ok ? 'check' : 'alert'); }}>
            <Icon name={copyF?.icon ?? 'link'} size={14} /><span>{copyF?.label ?? 'Copy link'}</span></button>
        </div>
        <p className="d-role">{it.role}{it.site && <> <a className="site" href={it.site[1]} target="_blank" rel="noreferrer"><Icon name="up" size={14} /><span>{it.site[0]}</span><span className="sr"> (opens in a new tab)</span></a></>}</p>
        {it.dates && <div className="d-place"><span><Icon name="cal" size={15} />{it.dates}</span><span><Icon name="pin" size={15} />{it.place}</span></div>}
        {why && <p className="why"><Icon name="check" /><span><strong>Why this fits {art(r!.short)} {r!.short}: </strong>{why}</span></p>}
        <div className="tabs" role="tablist" aria-label={`${it.title} details`} onKeyDown={onTabsKey}>
          {TABS.map(([k, l]) => <button key={k} type="button" className="tab" role="tab" id={'tab-' + k} aria-controls="tp" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        <div className="panel" role="tabpanel" id="tp" aria-labelledby={'tab-' + tab}>
          {tab === 'overview' && <>
            <p className="summary">{it.summary}</p>
            {it.proof && <div className="proof"><b>{it.proof[0]}</b><span>{it.proof[1]}</span></div>}
            <div className="two one"><div>
              <div className="eyebrow sub-h">What I did</div>
              <ul className="bullets">{it.bullets.map((b, i) => <li key={i}><span>{rich(b)}</span></li>)}</ul>
              <div className="dchips" style={{ marginTop: 20 }}>{it.skills.slice(0, 5).map((s) => skillChip(s))}</div>
            </div></div>
          </>}
          {tab === 'built' && <>
            <div className="legend" aria-label="Legend"><span><i style={{ background: 'hsl(var(--primary)/.07)', borderColor: 'hsl(var(--primary)/.5)' }} />Service</span><span><i />Interface</span><span><i style={{ background: 'hsl(var(--secondary))' }} />Data / queue</span><span><i style={{ borderStyle: 'dashed' }} />External</span></div>
            <div role="img" aria-label={`Architecture of ${it.title}: ${it.flow.map((l) => l.l + ': ' + l.n.map((n) => n[0]).join(' to ')).join('; ')}`}>
              {it.flow.map((l) => (
                <div key={l.l} className="lane"><div className="lane-l mono">{l.l}</div>
                  <div className="flow">{l.n.map((n, k) => <span key={k} style={{ display: 'contents' }}>{k > 0 && <span className="arrow"><Icon name="right" /></span>}<div className={'node ' + n[2]}><b>{n[0]}</b>{n[1] && <small>{n[1]}</small>}</div></span>)}</div>
                </div>
              ))}
            </div>
            {it.notes.length > 0 && <div className="notes"><div className="eyebrow sub-h">Build notes</div><ul className="bullets">{it.notes.map((n) => <li key={n}>{n}</li>)}</ul></div>}
          </>}
          {tab === 'stack' && <>
            <div className="eyebrow sub-h">Stack · hover to see where else it’s used, click to filter</div>
            <div className="dchips">{it.skills.map((s) => skillChip(s, true))}</div>
            {links.length > 0 && <><div className="eyebrow sub-h" style={{ marginTop: 28 }}>Links</div><div className="links" style={{ marginTop: 0 }}>{links}</div></>}
          </>}
        </div>
      </div>
    </>
  );
}

// ---------- Contact ----------
function Contact({ roleLabel, draft, onChangeRole }: { roleLabel: string; draft: string; onChangeRole: () => void }) {
  const rv = useReveal<HTMLDivElement>();
  const [copyF, copyFlash] = useFlash();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(draft);
  const [dirty, setDirty] = useState(false);
  const [err, setErr] = useState<{ e?: string; m?: string }>({});
  const [done, setDone] = useState(false);
  useEffect(() => { if (!dirty) setMsg(draft); }, [draft, dirty]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const em = email.trim(), ms = msg.trim();
    const eBad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em), mBad = ms.length < 10;
    setErr({ e: eBad ? (em ? 'That email looks incomplete — try name@company.com' : 'Add your email so Adnan can reply') : undefined, m: mBad ? 'Add a short message (at least 10 characters)' : undefined });
    if (eBad) { focusById('fe'); return; }
    if (mBad) { focusById('fm'); return; }
    const subject = `Re: ${roleLabel}${name.trim() ? ` — ${name.trim()}` : ''}`;
    const body = `${ms}\n\n${name.trim() ? name.trim() + '\n' : ''}${em}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDone(true);
    focusById('okBox', 50);
  };

  return (
    <section className="contact-sec" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <div ref={rv.ref} className={'contact ' + rv.className}>
          <div className="rings" aria-hidden="true"><i /><i /><i /></div>
          <div>
            <div className="eyebrow">Next up</div>
            <h2 id="contact-h" style={{ marginTop: 18 }}>Let’s make<br />something matter.</h2>
            <p className="lead">For full-time engineering roles, collaborations, or a conversation about systems and applied AI — my inbox is open.</p>
            <div className="cbtns">
              <button type="button" className="pill gold" onClick={async () => { const ok = await copyText(EMAIL); copyFlash(ok ? 'Copied' : 'Copy failed — select the address below', ok ? 'check' : 'alert'); }}>
                <Icon name={copyF?.icon ?? 'copy'} /><span>{copyF?.label ?? 'Copy email'}</span></button>
              <a className="pill out" href={LINKEDIN} target="_blank" rel="noreferrer"><Icon name="linkedin" size={15} />LinkedIn</a>
              <a className="pill out" href={GITHUB} target="_blank" rel="noreferrer"><Icon name="github" size={15} />GitHub</a>
              <a className="pill out" href={WHATSAPP} target="_blank" rel="noreferrer"><Icon name="chat" size={15} />WhatsApp</a>
            </div>
            <p className="email-line"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>
          <div className="form">
            {done ? (
              <div className="ok form-done" role="status" tabIndex={-1} id="okBox">
                <div className="ring"><Icon name="check" size={26} /></div>
                <h3>Your email app is ready{name.trim() ? `, ${name.trim().split(' ')[0]}` : ''}.</h3>
                <p>The message about the <b>{roleLabel}</b> opened as a draft — press send there. If nothing opened, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
                <button type="button" className="pill out" onClick={() => { setDone(false); setDirty(false); focusById('fn', 30); }}>Write another message</button>
              </div>
            ) : (
              <form noValidate onSubmit={submit}>
                <p className="re"><span>Re:</span> <b>{roleLabel}</b><button type="button" className="linkbtn" onClick={onChangeRole}>Change</button></p>
                <div className="f"><label htmlFor="fn">Your name</label><input id="fn" name="name" autoComplete="name" placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div className="f"><label htmlFor="fe">Work email</label>
                  <input id="fe" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} placeholder="you@company.com" aria-describedby="fe-err" aria-invalid={!!err.e} value={email} onChange={(e) => { setEmail(e.target.value); if (err.e) setErr({ ...err, e: undefined }); }} />
                  <p className={'err' + (err.e ? ' on' : '')} id="fe-err"><Icon name="alert" size={14} /><span>{err.e}</span></p></div>
                <div className="f"><label htmlFor="fm">Message</label>
                  <textarea id="fm" name="message" rows={4} placeholder="The role, the team, and a good time to talk." aria-describedby="fm-err" aria-invalid={!!err.m} value={msg} onChange={(e) => { setMsg(e.target.value); setDirty(true); if (err.m) setErr({ ...err, m: undefined }); }} />
                  <p className={'err' + (err.m ? ' on' : '')} id="fm-err"><Icon name="alert" size={14} /><span>{err.m}</span></p></div>
                <button type="submit" className="pill gold send"><Icon name="send" /><span>Write the email</span></button>
                <p className="form-note">Opens your email app with this message ready to send.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------- Quick search (⌘K) ----------
type PalRes = { k: 'item' | 'role' | 'skill'; id: string; t: string; s: string; m: string };
function Palette({ onClose, onPick }: { onClose: () => void; onPick: (k: PalRes['k'], id: string) => void }) {
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const back = useRef<Element | null>(null);
  useEffect(() => {
    back.current = document.activeElement;
    document.getElementById('palQ')?.focus();
    return () => { (back.current as HTMLElement | null)?.focus?.({ preventScroll: true }); };
  }, []);
  const res = useMemo<PalRes[]>(() => {
    const t = q.trim().toLowerCase();
    const items = ITEMS.filter((x) => !t || `${x.title} ${x.role} ${x.skills.join(' ')}`.toLowerCase().includes(t)).map((x) => ({ k: 'item' as const, id: x.id, t: x.title, s: x.role, m: x.mark }));
    const roles = ROLES.filter((x) => x.id !== 'all' && (!t || ('hiring fit ' + x.label).toLowerCase().includes(t))).map((x) => ({ k: 'role' as const, id: x.id, t: `Rank for ${x.label}`, s: `${x.rank.length} matching items first, top match opens`, m: 'FIT' }));
    const sk = ALL_SKILLS.filter((s) => (t ? s.toLowerCase().includes(t) : BAR.includes(s))).map((s) => { const n = usedIn(s); return { k: 'skill' as const, id: s, t: s, s: `Filter the list · used in ${n} ${n === 1 ? 'entry' : 'entries'}`, m: 'SK' }; });
    return [...items, ...roles, ...sk];
  }, [q]);
  useEffect(() => {
    const L = listRef.current, a = document.getElementById('po-' + i);
    if (!L || !a) return;
    if (a.offsetTop < L.scrollTop) L.scrollTop = a.offsetTop - 40;
    else if (a.offsetTop + a.offsetHeight > L.scrollTop + L.clientHeight) L.scrollTop = a.offsetTop + a.offsetHeight - L.clientHeight + 8;
  }, [i]);
  const pick = (n: number) => { const x = res[n]; if (x) { back.current = null; onPick(x.k, x.id); } };
  const out: ReactNode[] = [];
  let last = '';
  res.forEach((x, n) => {
    if (x.k !== last) { last = x.k; out.push(<li key={'g' + x.k} className="pal-g mono" role="presentation">{x.k === 'item' ? 'Roles & projects' : x.k === 'role' ? 'Fit check · rank the list' : 'Skills'}</li>); }
    out.push(
      <li key={x.k + x.id} className="pal-o" role="option" id={'po-' + n} aria-selected={n === i} onMouseMove={() => n !== i && setI(n)} onClick={() => pick(n)}>
        <span className="k">{x.m}</span><span><b>{x.t}</b><small>{x.s}</small></span><span className="go"><Icon name="right" /></span>
      </li>,
    );
  });
  return (
    <div className="pal-bd" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pal" role="dialog" aria-modal="true" aria-label="Quick open">
        <div className="pal-in"><Icon name="search" size={18} />
          <input id="palQ" role="combobox" aria-expanded="true" aria-controls="palList" aria-autocomplete="list" autoComplete="off" spellCheck={false} placeholder="Jump to a role, project or skill…" aria-label="Search roles, projects and skills"
            aria-activedescendant={res.length ? 'po-' + i : undefined} value={q} onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(res.length - 1, i + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)); }
              else if (e.key === 'Enter') { e.preventDefault(); pick(i); }
              else if (e.key === 'Tab') e.preventDefault();
            }} />
          <kbd>Esc</kbd></div>
        <ul className="pal-list" id="palList" role="listbox" aria-label="Results" ref={listRef}>
          {res.length ? out : <li className="pal-none" role="presentation">No role, project or skill matches that. Try “Flutter” or “Kasbly”.</li>}
        </ul>
        <div className="pal-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>
      </div>
    </div>
  );
}
