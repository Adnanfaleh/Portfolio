export type ItemType = 'experience' | 'project' | 'research';
export type NodeKind = 'app' | 'svc' | 'data' | 'ext';
export type FlowNode = [title: string, sub: string, kind: NodeKind];
export type Lane = { l: string; n: FlowNode[] };
export type Link = [title: string, sub: string, href: string];

export type Item = {
  id: string;
  type: ItemType;
  mark: string;
  title: string;
  role: string;
  /** Experience only */
  dates?: string;
  short?: string;
  place?: string;
  /** Projects and research only */
  cat?: string;
  /** Company website: [label, href] */
  site?: [string, string];
  skills: string[];
  summary: string;
  proof?: [string, string];
  /** May hold <b>…</b> for emphasis */
  bullets: string[];
  flow: Lane[];
  notes: string[];
  links: Link[];
  why: Partial<Record<RoleId, string>>;
};

export type RoleId = 'fullstack' | 'ai' | 'cloud' | 'mobile' | 'all';
export type Role = { id: RoleId; label: string; short: string; icon: string; skills: string[]; rank: string[] };

export const EMAIL = 'adnanfaleh1010@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/adnan-faleh/';
export const GITHUB = 'https://github.com/Adnanfaleh';
export const WHATSAPP = 'https://wa.me/qr/DFZGACKRPQGUG1';
export const CURRENT = 'kasbly';

export const ITEMS: Item[] = [
  {
    id: 'kasbly', site: ['kasbly.com', 'https://kasbly.com'], type: 'experience', mark: '01', title: 'Kasbly', role: 'Software Engineer · AI Product',
    dates: 'Nov 2026 — Present', short: 'Nov 2026 — now', place: 'Remote',
    skills: ['NestJS', 'Next.js', 'LLM', 'Prisma', 'PostgreSQL', 'Redis', 'BullMQ', 'promptfoo'],
    summary: 'A multi-tenant AI sales and marketing automation platform for Arabic-speaking merchants — car dealers, for example. I work across the product: the composer merchants use every day, the AI video pipeline behind it, and the publishing that puts the results in front of buyers.',
    proof: ['85', 'pull requests merged in my first month'],
    bullets: [
      'Built the <b>one-page post composer</b>: merchants go from an idea chat to AI-designed pictures, carousels and short videos, then edit, regenerate per aspect ratio, and schedule them.',
      'Built the <b>AI video pipeline</b>: a template library on shared colour roles, voice-overs and presenters, merchant music upload, and trending video hooks ranked by how posts performed.',
      'Connected <b>publishing to external e-commerce websites and YouTube</b>, with automatic listing updates and generated videos added to live listings.',
      'Set up <b>promptfoo evaluation loops</b> and a Prompt Lab with a publish gate.',
      'Built <b>adoption metrics</b> that track the approval funnel and edits to generated designs.',
    ],
    flow: [
      { l: 'Request path', n: [['Merchant dashboard', 'Next.js', 'app'], ['API', 'NestJS · Prisma', 'svc'], ['LLM router', 'internal', 'svc'], ['Anthropic · OpenAI', 'model providers', 'ext']] },
      { l: 'Async jobs', n: [['API', 'enqueue', 'svc'], ['Job queue', 'Redis · BullMQ', 'data'], ['Workers', 'pictures · carousels · videos', 'svc'], ['Publishers', 'E-commerce sites · YouTube', 'ext']] },
      { l: 'Persistence', n: [['API', 'NestJS', 'svc'], ['Prisma', 'ORM', 'svc'], ['PostgreSQL', 'multi-tenant data', 'data']] },
      { l: 'Prompt quality', n: [['promptfoo evals', 'eval loops', 'svc'], ['Prompt Lab', 'review', 'app'], ['Publish gate', 'ships prompts', 'svc'], ['LLM router', 'live', 'svc']] },
    ],
    notes: [
      'Video templates sit on shared colour roles, so one merchant palette restyles the whole library.',
      'Video hooks are ranked by how posts actually performed, not by guesswork.',
      'Adoption metrics follow the approval funnel and every edit a merchant makes to a generated design.',
    ],
    links: [],
    why: {
      fullstack: 'Ships across the whole stack: NestJS services, Prisma/PostgreSQL data, BullMQ job queues and the Next.js post composer UI.',
      ai: 'Production LLM work, not demos: Anthropic + OpenAI behind an internal router, promptfoo eval loops and a Prompt Lab with a publish gate.',
    },
  },
  {
    id: 'eartech', site: ['eartechit.com', 'https://www.eartechit.com/'], type: 'experience', mark: '02', title: 'EARTECH', role: 'Technical Support and Training',
    dates: 'May 2025 — Present', short: 'May 2025 — now', place: 'Remote · Frisco, TX',
    skills: ['Azure', 'Google Cloud', 'Django', 'Azure DevOps', 'Moodle', 'Python'],
    summary: 'Support, hosting and training for a distributed team: I run open-source systems on Azure, maintain a customised Moodle, plan delivery in Azure DevOps, and teach the team Google Cloud every month.',
    proof: ['~35', 'team members trained on Google Cloud every month'],
    bullets: [
      'Hosted open-source systems on the company server using <b>Azure</b>; self-hosted and maintain a <b>customised Moodle</b> instance.',
      'Created epics, features, PBIs and team tasks in <b>Azure DevOps</b> to support delivery planning.',
      'Train approximately <b>35 team members monthly</b> on Google Cloud.',
      'Contributed UI work and API integration and testing to a <b>Python Django</b> application.',
    ],
    flow: [
      { l: 'Hosting', n: [['Open-source systems', 'company server', 'app'], ['Azure', 'hosting', 'ext'], ['Moodle', 'self-hosted · customised', 'svc']] },
      { l: 'Delivery planning', n: [['Epics', 'Azure DevOps', 'svc'], ['Features', '', 'svc'], ['PBIs', '', 'svc'], ['Team tasks', '', 'svc']] },
      { l: 'Application work', n: [['UI', 'Django app', 'app'], ['API integration', 'tested', 'svc']] },
    ],
    notes: [], links: [],
    why: { cloud: 'Runs real infrastructure: Azure-hosted systems, a self-hosted Moodle, Azure DevOps planning, and monthly Google Cloud training.' },
  },
  {
    id: '98tools', site: ['98tools.com', 'https://98tools.com'], type: 'experience', mark: '03', title: '98 Tools', role: 'Posters and Interface Designer',
    dates: 'Jul — Aug 2026', short: 'Jul — Aug 2026', place: 'Remote · Istanbul',
    skills: ['UI design', 'Accessibility', 'Visual identity'],
    summary: 'A short design engagement: visual identity work plus accessible, user-centred interface standards the team could build against.',
    bullets: ['Designed <b>visual identity</b> and posters.', 'Set <b>accessible, user-centred interface standards</b>.'],
    flow: [{ l: 'Design system', n: [['Visual identity', 'posters · brand', 'app'], ['Interface standards', 'accessible', 'svc']] }],
    notes: [], links: [], why: {},
  },
  {
    id: 'blulogix', type: 'experience', mark: '04', title: 'BluLogix', role: 'Front-End Developer Intern',
    dates: 'Aug 2024 — May 2025', short: 'Aug 2024 — May 2025', place: 'Istanbul',
    skills: ['React', 'API integration'],
    summary: 'Front-end internship on the Maydan Trading project: improving the React UI and keeping web interfaces working against backend services.',
    bullets: ['Improved the <b>React UI</b> for the Maydan Trading project.', 'Maintained web interfaces <b>integrated with backend services</b>.'],
    flow: [{ l: 'Front end', n: [['React UI', 'Maydan Trading', 'app'], ['Backend services', 'integration', 'ext']] }],
    notes: [], links: [],
    why: { fullstack: 'Nine months shipping React UI against real backend services on a trading product.' },
  },
  {
    id: 'mevhibe', type: 'experience', mark: '05', title: 'Mevhibe Technology', role: 'Mobile Application Developer Intern',
    dates: 'Jul — Aug 2024', short: 'Jul — Aug 2024', place: 'Istanbul',
    skills: ['Flutter', 'Testing', 'Workflow automation'],
    summary: 'Mobile internship building internal Flutter apps and taking paper-based HR and operations workflows digital.',
    bullets: ['Designed, debugged and tested internal <b>Flutter</b> applications.', '<b>Digitised HR and operations workflows</b> and automated bill templates.'],
    flow: [{ l: 'Internal apps', n: [['Flutter apps', 'internal', 'app'], ['HR & ops workflows', 'digitised', 'svc'], ['Bill templates', 'automated', 'svc']] }],
    notes: [], links: [],
    why: { mobile: 'Built, debugged and tested internal Flutter apps used by HR and operations staff.' },
  },
  {
    id: 'metal', type: 'project', mark: 'P1', cat: 'Product', title: 'Metal Tracker', role: 'Product · Flutter iOS / Android',
    skills: ['Flutter', 'iOS', 'Android'],
    summary: 'A focused investing companion for gold and silver. It keeps buy and sell history next to live prices, and turns them into portfolio valuation, profit and loss, and savings performance.',
    bullets: ['<b>Buy and sell history</b> for gold and silver holdings.', '<b>Live prices</b> feed portfolio valuation.', '<b>Profit and loss</b> and savings performance at a glance.'],
    flow: [
      { l: 'App', n: [['Live prices', 'price feed', 'ext'], ['Flutter app', 'iOS · Android', 'app'], ['Valuation', 'portfolio', 'svc'], ['P/L · savings', 'performance', 'svc']] },
      { l: 'Your records', n: [['Buy / sell history', 'trades', 'data'], ['Flutter app', '', 'app']] },
    ],
    notes: [], links: [['GitHub repository', 'Adnanfaleh/Metals_Tracker', 'https://github.com/Adnanfaleh/Metals_Tracker']],
    why: { mobile: 'A complete Flutter product for iOS and Android with live data and portfolio maths — and the source is public.' },
  },
  {
    id: 'gcagent', type: 'project', mark: 'P2', cat: 'Cloud + AI', title: 'Google Cloud AI Technical Agent', role: 'Cloud + AI · multi-agent assistant',
    skills: ['Google ADK', 'Gemini', 'Cloud Run', 'Google Cloud', 'IAM', 'LLM'],
    summary: 'A task-delegating, multi-agent technical assistant built around scoped IAM permissions, deployed to Cloud Run, and instrumented for monitoring.',
    bullets: ['<b>Multi-agent</b> design: tasks are delegated between agents built with Google ADK and Gemini.', '<b>Scoped IAM</b> permissions limit what each part can touch.', 'Deployed to <b>Cloud Run</b> with monitoring.'],
    flow: [
      { l: 'Agents', n: [['User request', '', 'app'], ['Coordinator agent', 'Google ADK · Gemini', 'svc'], ['Task agents', 'delegated', 'svc']] },
      { l: 'Runtime', n: [['Cloud Run', 'deploy', 'ext'], ['Scoped IAM', 'least privilege', 'svc'], ['Monitoring', '', 'svc']] },
    ],
    notes: [], links: [],
    why: {
      ai: 'Multi-agent orchestration with Google ADK and Gemini: one agent delegates tasks to others.',
      cloud: 'Deployed to Cloud Run with least-privilege IAM scopes and monitoring built in from the start.',
    },
  },
  {
    id: 'recruit', type: 'project', mark: 'P3', cat: 'Applied AI', title: 'AI Recruitment Intelligence Platform', role: 'Applied AI · candidate–role matching',
    skills: ['Python', 'NLP', 'scikit-learn', 'Gradio'],
    summary: 'Parses resumes and skills, then compares candidates to roles with TF-IDF and MiniLM embeddings. Weighted fit, skill gaps, explainable recommendations and interview prompts make the result useful to a recruiter.',
    bullets: ['<b>Resume and skill parsing</b> with NLP.', 'Matching with <b>TF-IDF + MiniLM embeddings</b> and a weighted fit score.', '<b>Explainable</b> recommendations, skill gaps and interview prompts in a Gradio app.'],
    flow: [{ l: 'Pipeline', n: [['Resume + role', 'input', 'data'], ['Parse skills', 'NLP', 'svc'], ['Embed', 'TF-IDF · MiniLM', 'svc'], ['Weighted fit', 'scoring', 'svc'], ['Gradio UI', 'gaps · prompts', 'app']] }],
    notes: [], links: [],
    why: { ai: 'Classic NLP and embeddings side by side (TF-IDF + MiniLM), with explainable recommendations instead of a black-box score.' },
  },
  {
    id: 'soc', type: 'project', mark: 'P4', cat: 'Applied AI', title: 'AI Cybersecurity SOC Assistant', role: 'Applied AI · traffic classification',
    skills: ['Python', 'scikit-learn', 'MITRE ATT&CK', 'Gradio'],
    summary: 'Classifies malicious traffic with UNSW-NB15, evaluates model performance, maps detections to MITRE ATT&CK, and surfaces severity, similar incidents and an SOC dashboard.',
    bullets: ['<b>Traffic classification</b> trained on UNSW-NB15 with scikit-learn.', '<b>Model evaluation</b> before anything reaches the dashboard.', 'Detections mapped to <b>MITRE ATT&CK</b>, with severity and similar incidents.'],
    flow: [{ l: 'Pipeline', n: [['UNSW-NB15', 'traffic data', 'data'], ['Classifier', 'scikit-learn', 'svc'], ['ATT&CK mapping', 'MITRE', 'svc'], ['SOC dashboard', 'Gradio · severity', 'app']] }],
    notes: [], links: [],
    why: { ai: 'End-to-end ML: trained and evaluated a traffic classifier, then turned predictions into an analyst-facing SOC dashboard.' },
  },
  {
    id: 'eventify', type: 'project', mark: 'P5', cat: 'Contribution', title: 'Eventify', role: 'Contribution · website frontend',
    skills: ['Frontend'],
    summary: 'A frontend contribution to the Eventify website.',
    bullets: ['Contributed to the <b>Eventify website frontend</b>.'],
    flow: [{ l: 'Scope', n: [['Website frontend', 'contribution', 'app']] }],
    notes: [], links: [],
    why: { fullstack: 'Front-end work on a live event website, alongside the backend-heavy roles above.' },
  },
  {
    id: 'lora', type: 'research', mark: 'R1', cat: 'Research', title: 'Adaptive AI with LoRA and Continual Learning', role: 'Research · catastrophic forgetting',
    skills: ['PyTorch', 'DistilBERT', 'LoRA', 'NLP'],
    summary: 'A custom LoRA implementation compared with full fine-tuning, studying how models retain or lose knowledge during sequential learning on BANKING77.',
    bullets: ['<b>Custom LoRA</b> implementation in PyTorch on DistilBERT.', 'Compared against <b>full fine-tuning</b>.', 'Measured <b>forgetting during sequential learning</b> on BANKING77.'],
    flow: [
      { l: 'Setup', n: [['BANKING77', 'dataset', 'data'], ['DistilBERT', 'base model', 'svc'], ['Custom LoRA', 'vs full fine-tuning', 'svc']] },
      { l: 'Experiment', n: [['Sequential tasks', 'continual learning', 'svc'], ['Measure forgetting', 'retention', 'app']] },
    ],
    notes: [], links: [],
    why: { ai: 'Research depth: implemented LoRA from scratch and studied catastrophic forgetting during sequential learning.' },
  },
];

export const ROLES: Role[] = [
  { id: 'fullstack', label: 'Full-stack engineer', short: 'full-stack engineer', icon: 'layers',
    skills: ['React', 'NestJS', 'Next.js', 'Prisma', 'PostgreSQL', 'Redis', 'BullMQ', 'Python', 'Django', 'API integration', 'Frontend'], rank: ['kasbly', 'blulogix', 'eventify'] },
  { id: 'ai', label: 'AI / LLM engineer', short: 'AI / LLM engineer', icon: 'cpu',
    skills: ['LLM', 'promptfoo', 'Python', 'PyTorch', 'scikit-learn', 'NLP', 'Google ADK', 'Gemini', 'DistilBERT', 'LoRA', 'Gradio'], rank: ['kasbly', 'gcagent', 'recruit', 'soc', 'lora'] },
  { id: 'cloud', label: 'Cloud & DevOps', short: 'cloud & DevOps engineer', icon: 'cloud',
    skills: ['Google Cloud', 'Cloud Run', 'IAM', 'Azure', 'Azure DevOps', 'Moodle'], rank: ['eartech', 'gcagent'] },
  { id: 'mobile', label: 'Mobile (Flutter)', short: 'mobile (Flutter) engineer', icon: 'phone',
    skills: ['Flutter', 'iOS', 'Android', 'Testing'], rank: ['metal', 'mevhibe'] },
  { id: 'all', label: 'Show me everything', short: 'software engineering', icon: 'grid', skills: [], rank: [] },
];

/** Skills that orbit in the fit panel, by ring (inner to outer) */
export const ORBIT: { ring: 1 | 2 | 3; skills: string[] }[] = [
  { ring: 1, skills: ['LLM', 'NestJS', 'Next.js'] },
  { ring: 2, skills: ['React', 'PostgreSQL', 'Flutter', 'Redis'] },
  { ring: 3, skills: ['Google Cloud', 'Python', 'PyTorch', 'Azure', 'promptfoo'] },
];

export const BAR = ['React', 'NestJS', 'Next.js', 'PostgreSQL', 'Redis', 'Python', 'LLM', 'Flutter', 'Google Cloud', 'Azure', 'PyTorch'];
export const MORE = ['scikit-learn', 'NLP', 'Gradio', 'Prisma', 'Django', 'MITRE ATT&CK'];
export const ALL_SKILLS = [...new Set(ITEMS.flatMap((i) => i.skills))];
export const TYPES: [ItemType | 'all', string][] = [['all', 'All'], ['experience', 'Experience'], ['project', 'Projects'], ['research', 'Research']];
export const GROUPS: Record<ItemType, string> = { experience: 'Experience', project: 'Projects', research: 'Research' };

export const byId = (id: string | null | undefined) => ITEMS.find((i) => i.id === id);
export const roleById = (id: string | null | undefined) => ROLES.find((r) => r.id === id);
export const art = (w: string) => (/^[aeiou]/i.test(w) || /^AI/.test(w) ? 'an' : 'a');
export const usedIn = (skill: string) => ITEMS.filter((i) => i.skills.includes(skill)).length;
