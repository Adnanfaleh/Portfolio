import { type ReactNode, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { ArrowDown, ArrowRight, ArrowUpRight, BrainCircuit, BriefcaseBusiness, Cloud, Github, Globe2, Layers3, Mail, MapPin, Menu, MessageCircle, Moon, Smartphone, Sun, X } from 'lucide-react';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All work');
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark';
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);
  useEffect(() => {
    document.documentElement.classList.add('scroll-reveal-ready');
    const revealItems = document.querySelectorAll<HTMLElement>('.scroll-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('scroll-reveal-ready');
    };
  }, [activeFilter]);
  const projects = [
    { title: 'Metal Tracker', category: 'Product', icon: Smartphone, stack: 'Flutter · iOS · Android', color: 'mint', copy: 'A focused investing companion for tracking gold and silver. Keeps buy and sell history alongside live prices, portfolio valuation, profit and loss, and savings performance.', href: 'https://github.com/Adnanfaleh/Metals_Tracker' },
    { title: 'Google Cloud AI Technical Agent', category: 'Cloud + AI', icon: Cloud, stack: 'Google ADK · Gemini · Cloud Run · IAM', color: 'blue', copy: 'A task-delegating, multi-agent technical assistant. Built around scoped IAM permissions, deployed to Cloud Run, and instrumented for monitoring.' },
    { title: 'AI Recruitment Intelligence Platform', category: 'Applied AI', icon: Layers3, stack: 'Python · NLP · scikit-learn · Gradio', color: 'sand', copy: 'Parses resumes and skills, then compares candidates to roles with TF-IDF and MiniLM embeddings. Weighted fit, skill gaps, explainable recommendations, and interview prompts make the result useful to a recruiter.' },
    { title: 'AI Cybersecurity SOC Assistant', category: 'Applied AI', icon: Globe2, stack: 'Python · scikit-learn · MITRE ATT&CK · Gradio', color: 'coral', copy: 'Classifies malicious traffic with UNSW-NB15, evaluates model performance, maps detections to ATT&CK, and surfaces severity, similar incidents, and an SOC dashboard.' },
    { title: 'Adaptive AI with LoRA and Continual Learning', category: 'Research', icon: BrainCircuit, stack: 'PyTorch · DistilBERT · BANKING77', color: 'violet', copy: 'A custom LoRA implementation compared with full fine-tuning, studying how models retain or lose knowledge during sequential learning on BANKING77.' },
  ];
  const filters = ['All work', 'Product', 'Cloud + AI', 'Applied AI', 'Research'];
  const visibleProjects = activeFilter === 'All work' ? projects : projects.filter((project) => project.category === activeFilter);
  const experience = [
    { company: 'Kasbly', role: 'Software Engineer · AI Product', date: 'Nov 2026 — Present', place: 'Remote', mark: '01', points: ['Build features for a multi-tenant AI sales and marketing automation platform (NestJS, Next.js, Prisma, PostgreSQL, Redis/BullMQ), with 85 pull requests merged in the first month.', 'Built the one-page post composer: merchants go from an idea chat to AI-designed pictures, carousels, and short videos, then edit, regenerate per aspect ratio, and schedule them.', 'Built the AI video pipeline: a template library on shared colour roles, voice-overs and presenters, merchant music, and trending video hooks ranked by how their posts performed.', 'Connected publishing to external e-commerce websites and YouTube, with automatic listing updates and generated videos added to live listings.', 'Set up promptfoo evaluation loops and a Prompt Lab with a publish gate, and built adoption metrics that track the approval funnel and edits to generated designs.'] },
    { company: 'EARTECH', role: 'Technical Support and Training', date: 'May 2025 — Present', place: 'Remote · Frisco, TX', mark: '02', points: ['Hosted open-source systems on the company server using Azure; self-hosted and maintain a customized Moodle instance.', 'Created Epics, Features, PBIs, and team tasks in Azure DevOps to support delivery planning.', 'Train approximately 35 team members monthly on Google Cloud.', 'Contributed UI work and API integration/testing to a Python Django application.'] },
    { company: '98 Tools', role: 'Posters and Interface Designer', date: 'Jul — Aug 2026', place: 'Remote · Istanbul', mark: '03', points: ['Designed visual identity and accessible, user-centered interface standards.'] },
    { company: 'BluLogix', role: 'Front-End Developer Intern', date: 'Aug 2024 — May 2025', place: 'Istanbul', mark: '04', points: ['Improved React UI for the Maydan Trading project.', 'Maintained web interfaces integrated with backend services.'] },
    { company: 'Mevhibe Technology Software Industry and Trade Ltd. Co.', role: 'Mobile Application Developer Intern', date: 'Jul — Aug 2024', place: 'Istanbul', mark: '05', points: ['Designed, debugged, and tested internal Flutter applications.', 'Digitized HR and operations workflows and automated bill templates.'] },
  ];
  const skillGroups = [
    { name: 'Interface & product', items: 'React · TypeScript · JavaScript · HTML/CSS · UI implementation · Interface optimization' },
    { name: 'Full-stack & mobile', items: 'Python · Django · NestJS · Next.js · Prisma · PostgreSQL · Redis/BullMQ · Flutter · Riverpod' },
    { name: 'Cloud & operations', items: 'Google Cloud · Cloud Run · IAM · Azure · Azure DevOps · Linux · SSH' },
    { name: 'AI & data', items: 'LLM orchestration · Prompt evaluation (promptfoo) · TensorFlow · PyTorch · scikit-learn · NumPy · Matplotlib · NLP' },
    { name: 'Security', items: 'Security fundamentals · MITRE ATT&CK' },
  ];
  const navItems = [['Experience', '#experience'], ['Projects', '#projects'],  ['About', '#about']];
  return (
    <div className="portfolio-shell text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md" data-testid="site-header">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
          <a href="#top" aria-label="Adnan Faleh, back to top" className="focus-ring flex items-center gap-3 rounded-sm">
            <span className="display-font grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">AF</span>
            <span className="text-sm font-extrabold tracking-tight">Adnan Faleh<span className="ml-2 font-normal text-muted-foreground">|  software engineer</span></span>
          </a>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {navItems.map(([label, href]) => <a key={label} className="nav-link focus-ring rounded-sm text-sm font-semibold text-muted-foreground" href={href}>{label}</a>)}
            <button type="button" className="focus-ring grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:text-primary" aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => setDarkMode(!darkMode)} data-testid="theme-toggle">{darkMode ? <Sun size={16} /> : <Moon size={16} />}</button>
            <a className="interactive-button focus-ring rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground" href="#contact" data-testid="nav-contact">Let’s talk <ArrowUpRight className="ml-1 inline h-4 w-4" /></a>
          </nav>
          <button type="button" className="focus-ring grid h-10 w-10 place-items-center rounded-full border border-border md:hidden" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} data-testid="mobile-menu-toggle">{menuOpen ? <X size={19} /> : <Menu size={19} />}</button>
        </div>
        {menuOpen && <nav className="grid gap-1 border-t border-border px-5 py-3 md:hidden" aria-label="Mobile navigation" data-testid="mobile-navigation">{navItems.map(([label, href]) => <a key={label} href={href} onClick={() => setMenuOpen(false)} className="focus-ring rounded-lg px-3 py-3 text-sm font-semibold">{label}</a>)}<button type="button" onClick={() => setDarkMode(!darkMode)} className="focus-ring flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm font-semibold text-muted-foreground">{darkMode ? <Sun size={16} /> : <Moon size={16} />}{darkMode ? 'Light mode' : 'Dark mode'}</button><a href="#contact" onClick={() => setMenuOpen(false)} className="px-3 py-3 text-sm font-bold text-primary">Let’s talk</a></nav>}
      </header>

      <main id="top">
        <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.2fr_.8fr] md:items-center md:px-10 md:pb-28 md:pt-24" data-testid="hero">
          <div className="hero-orbit pointer-events-none absolute -right-24 top-16 hidden h-72 w-72 rounded-full border border-primary/15 md:right-[8%] md:top-24 md:block md:h-[27rem] md:w-[27rem]"><div className="absolute inset-8 rounded-full border border-primary/15" /><div className="absolute inset-16 rounded-full border border-primary/15" /><span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 rounded-full bg-accent" /><span className="absolute bottom-[21%] left-[12%] h-2 w-2 rounded-full bg-primary" /></div>
          <div className="relative z-10">
            <div className="eyebrow reveal mb-7 flex items-center gap-3 text-primary"><span className="h-px w-8 bg-primary" />Software engineer · Istanbul, Türkiye</div>
            <h1 className="display-font reveal-delay-1 reveal max-w-3xl text-[clamp(3rem,6vw,5rem)] font-semibold leading-[.91] tracking-[-.075em]">Strong Software starts with<br /><span className="text-primary">Clean Architecture.</span></h1>
            <p className="reveal reveal-delay-2 mt-8 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl">In the AI era, strong architecture, thoughtful design, and long-term scalability matter more than simply making code work.</p>
            <div className="reveal reveal-delay-2 mt-9 flex flex-wrap items-center gap-4">
              <a href="#projects" className="interactive-button focus-ring inline-flex items-center gap-3 rounded-full bg-foreground px-6 py-3.5 text-sm font-bold text-background" data-testid="hero-work-link">Explore selected work <ArrowDown size={16} /></a>
              <a href="#contact" aria-label="Go to the contact section" className="interactive-link focus-ring inline-flex items-center gap-2 px-4 py-3 text-sm font-bold text-primary"><Mail size={16} /> Get in touch</a>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-5 text-m font-semibold text-muted-foreground"><span className="inline-flex items-center gap-2"><MapPin size={18} className="text-accent" /> Istanbul, Türkiye</span><span>Full Stack · Cloud · Applied AI</span></div>
          </div>
          <div className="relative z-10 ml-auto flex w-full max-w-md -translate-y-5 justify-center md:-translate-y-35">
            <div className="relative">
              <div className="hero-photo-frame grid aspect-square w-[min(78vw,24rem)] place-items-center overflow-hidden rounded-full border-[10px] border-card bg-secondary shadow-[0_28px_80px_-48px_rgba(30,55,54,.55)] ring-1 ring-border md:border-[14px]">
                <div className="absolute inset-0 grid place-items-center rounded-full border-2 border-dashed border-primary/35 p-10 text-center">
                </div>
                <img
                  src="/Profile.png"
                  className="relative h-full w-full rounded-full object-cover object-[center_65%]"
                  onError={(event) => {
                    event.currentTarget.hidden = true;
                  }}
                />
              </div>
              <span className="absolute -right-3 top-8 h-4 w-4 rounded-full bg-accent shadow-sm" />
            </div>
          </div>
        </section>


        <section id="experience" className="scroll-mt-24 bg-secondary py-20 md:py-28" data-testid="experience-section">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[.72fr_1.28fr] md:gap-20 md:px-10">
            <div className="md:sticky md:top-32 md:h-fit"><div className="eyebrow mb-4 text-primary">Experience · 2024 — now</div><h2 className="display-font text-4xl font-semibold tracking-[-.055em] md:text-6xl">Career journey<br />Started and <br /><span className="text-primary">Never Stopped</span></h2><p className="mt-6 max-w-sm leading-7 text-muted-foreground">From Product deliver to engineering support, and team working that keeps building softwares a daily life style.</p><a href="mailto:adnanfaleh1010@gmail.com" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-primary"> </a></div>
            <div className="relative space-y-0 before:absolute before:bottom-6 before:left-[1.15rem] before:top-5 before:w-px before:bg-border">
              {experience.map((job, index) => <article key={job.company} className={`scroll-reveal experience-item relative grid grid-cols-[2.5rem_1fr] gap-4 pb-10 last:pb-0 reveal-delay-${Math.min(index + 1, 2)}`} data-testid={`experience-${job.mark}`}>
                <span className="eyebrow z-10 mt-1 grid h-9 w-9 place-items-center rounded-full border border-border bg-background text-primary">{job.mark}</span>
                <div className="rounded-2xl border border-border bg-card p-5 md:p-7">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start"><div><h3 className="display-font text-xl font-semibold tracking-tight">{job.company}</h3><p className="mt-1 text-sm font-semibold text-primary">{job.role}</p></div><span className="eyebrow whitespace-nowrap text-muted-foreground">{job.date}</span></div>
                  <p className="eyebrow mt-3 flex items-center gap-2 text-muted-foreground"><MapPin size={12} />{job.place}</p>
                  <ul className="mt-5 space-y-2.5">{job.points.map((point) => <li key={point} className="flex gap-3 text-sm leading-6 text-muted-foreground"><span className="mt-[.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{point}</li>)}</ul>
                </div>
              </article>)}
            </div>
          </div>
        </section>

                <section id="projects" className="scroll-mt-24 px-5 py-20 md:px-10 md:py-28" data-testid="work-section">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="scroll-reveal"><div className="eyebrow mb-4 text-primary">Selected work · 01—05</div><h2 className="display-font text-4xl font-semibold tracking-[-.055em] md:text-6xl">Built to be useful.</h2><p className="mt-4 max-w-lg text-muted-foreground">Five projects across mobile product, cloud agents, applied machine learning, and research.</p></div>
              <div className="scroll-reveal flex flex-wrap gap-2" role="group" aria-label="Filter projects" data-testid="project-filters">{filters.map((filter) => <button key={filter} type="button" onClick={() => setActiveFilter(filter)} aria-pressed={activeFilter === filter} className={`focus-ring rounded-full border px-4 py-2 text-xs font-bold transition-colors ${activeFilter === filter ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background/70 text-muted-foreground hover:border-primary/60 hover:text-foreground'}`} data-testid={`filter-${filter.toLowerCase().replaceAll(' ', '-')}`}>{filter}</button>)}</div>
            </div>
            <div className="grid gap-4 md:grid-cols-2" data-testid="project-grid">
              {visibleProjects.map((project, index) => {
                const Icon = project.icon;
                return <article key={project.title} className={`scroll-reveal project-card relative overflow-hidden rounded-[1.5rem] border border-border bg-background p-6 md:p-8 ${visibleProjects.length === 1 ? 'md:col-span-2' : ''}`} data-testid={`project-${index + 1}`}>
                  <div className="flex items-start justify-between"><span className={`grid h-12 w-12 place-items-center rounded-2xl ${project.color === 'coral' ? 'bg-accent/15 text-accent' : 'bg-primary/10 text-primary'}`}><Icon size={22} /></span><span className="eyebrow rounded-full bg-secondary px-3 py-1.5 text-foreground">{project.category}</span></div>
                  <div className="mt-8 flex items-start justify-between gap-4"><h3 className="display-font max-w-lg text-2xl font-semibold leading-tight tracking-[-.04em] md:text-[1.8rem]">{project.title}</h3>{'href' in project && project.href && <a href={project.href} target="_blank" rel="noreferrer" aria-label="View the Metal Tracker source code on GitHub, opens in a new tab" className="focus-ring mt-1 rounded-sm text-muted-foreground transition-transform hover:-translate-y-1 hover:translate-x-1" data-testid="project-repository-metal-tracker"><ArrowUpRight size={19} /></a>}</div>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{project.copy}</p>
                  <div className="mt-7 border-t border-border pt-4"><span className="eyebrow text-muted-foreground">Toolkit</span><p className="mt-2 text-xs font-bold leading-5 text-foreground">{project.stack}</p></div>
                </article>;
              })}
            </div>
            <div className="scroll-reveal mt-6 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-6 py-5 md:flex-row md:items-center md:justify-between" data-testid="eventify-note"><span className="eyebrow text-primary">Also contributed</span><p className="text-sm text-muted-foreground"><strong className="text-foreground">Eventify</strong> — frontend contribution to the Eventify website.</p></div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 bg-secondary py-20 md:py-28" data-testid="about-section">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div className="grid gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
              <div className="scroll-reveal"><div className="eyebrow mb-4 text-primary">The through-line</div><h2 className="display-font text-4xl font-semibold leading-[1.05] tracking-[-.055em] md:text-6xl">Engineering is a <span className="text-primary">team sport.</span></h2><p className="mt-6 leading-7 text-muted-foreground">Istanbul-based software engineer working across the product surface and the systems underneath. I enjoy translating a real need into a well-built interface, service, or model—and helping the people around it move with confidence.</p>
                <div className="support-card scroll-reveal mt-9 rounded-2xl border border-border bg-background p-6"><div className="eyebrow text-accent">Research interest</div><p className="mt-3 text-sm leading-6 text-muted-foreground">Catastrophic forgetting in AI models through continual learning: how models adapt to new tasks without losing what they already know.</p></div>
              </div>
              <div className="scroll-reveal">
                <div className="mb-6 flex items-center gap-3"><BriefcaseBusiness size={17} className="text-primary" /><h3 className="display-font text-xl font-semibold">Tools I work with</h3></div>
                <div className="grid gap-3 sm:grid-cols-2">{skillGroups.map((group, index) => <div key={group.name} className={`support-card scroll-reveal rounded-2xl border border-border bg-background p-5 ${index === 4 ? 'sm:col-span-2' : ''}`} data-testid={`skill-group-${index + 1}`}><div className="eyebrow text-primary">{group.name}</div><p className="mt-3 text-sm leading-6 text-foreground">{group.items}</p></div>)}</div>
                <div className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
                  <div><div className="eyebrow text-muted-foreground">Education</div><p className="mt-2 font-bold">Software Engineering</p><p className="mt-1 text-sm text-muted-foreground">Istanbul Aydın University</p></div>
                  <div><div className="eyebrow text-muted-foreground">Languages</div><div className="mt-2 flex flex-wrap gap-2">{[['Arabic', 'Native'], ['English', 'Fluent'], ['Turkish', 'Intermediate']].map(([language, level]) => <span key={language} className="rounded-full border border-border bg-background px-3 py-1.5 text-xs"><strong>{language}</strong><span className="ml-1.5 text-muted-foreground">{level}</span></span>)}</div></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 px-5 py-20 md:px-10 md:py-28" data-testid="contact-section">
          <div className="scroll-reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-foreground px-7 py-12 text-background dark:bg-card dark:text-foreground md:px-14 md:py-16">
            <div className="pointer-events-none absolute -right-16 -top-28 h-80 w-80 rounded-full border border-background/15 dark:border-foreground/15 md:right-24 md:h-[28rem] md:w-[28rem]"><div className="absolute inset-10 rounded-full border border-background/10 dark:border-foreground/10" /><div className="absolute inset-20 rounded-full border border-background/10 dark:border-foreground/10" /></div>
            <div className="relative z-10 max-w-3xl"><div className="eyebrow mb-5 text-[#95c4b4]">Next up</div><h2 className="display-font text-5xl font-semibold leading-[.98] tracking-[-.06em] md:text-7xl">Let’s make<br />something matter.</h2><p className="mt-6 max-w-xl leading-7 text-background/70 dark:text-foreground/70">For engineering roles, thoughtful collaborations, or a conversation about systems and applied AI—my inbox is open.</p>
              <div className="mt-9 flex flex-wrap gap-3"><a href="https://mail.google.com/mail/?view=cm&fs=1&to=adnanfaleh1010@gmail.com" target="_blank" rel="noreferrer" aria-label="Email Adnan Faleh using Gmail, opens in a new tab" className="interactive-button focus-ring inline-flex items-center gap-2 rounded-full bg-[#e4c283] px-5 py-3 text-sm font-extrabold text-foreground dark:bg-primary dark:text-primary-foreground" data-testid="contact-email"><Mail size={16} /> adnanfaleh1010@gmail.com <ArrowUpRight size={15} /></a><a href="https://www.linkedin.com/in/adnan-faleh/" target="_blank" rel="noreferrer" aria-label="Visit Adnan Faleh on LinkedIn, opens in a new tab" className="interactive-button focus-ring inline-flex items-center gap-2 rounded-full border border-background/25 px-5 py-3 text-sm font-bold text-background dark:border-foreground/25 dark:text-foreground" data-testid="contact-linkedin">LinkedIn <ArrowUpRight size={15} /></a><a href="https://github.com/Adnanfaleh" target="_blank" rel="noreferrer" aria-label="Visit Adnan Faleh on GitHub, opens in a new tab" className="interactive-button focus-ring inline-flex items-center gap-2 rounded-full border border-background/25 px-5 py-3 text-sm font-bold text-background dark:border-foreground/25 dark:text-foreground" data-testid="contact-github"><Github size={15} /> GitHub <ArrowUpRight size={15} /></a><a href="https://wa.me/qr/DFZGACKRPQGUG1" target="_blank" rel="noreferrer" aria-label="Contact Adnan Faleh on WhatsApp, opens in a new tab" className="interactive-button focus-ring inline-flex items-center gap-2 rounded-full border border-background/25 px-5 py-3 text-sm font-bold text-background dark:border-foreground/25 dark:text-foreground" data-testid="contact-whatsapp"><MessageCircle size={15} /> WhatsApp <ArrowUpRight size={15} /></a></div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-5 py-6 md:px-10" data-testid="site-footer"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-muted-foreground sm:flex-row"><span>© {new Date().getFullYear()} Adnan Faleh</span><span className="eyebrow">Built with curiosity · Istanbul, Türkiye</span><a href="#top" className="focus-ring w-fit font-bold text-primary">Back to top ↑</a></div></footer>
    </div>
  );
}

function Router() {
  return (
    // Keep a shared shell (sidebar, navbar) outside the boundary so it
    // survives a page crash.
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
