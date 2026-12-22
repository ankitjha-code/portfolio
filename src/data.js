// All site content lives here. Employer work is described at a high level only:
// no code, customer data, internal names, security details or business figures.

const base = import.meta.env?.BASE_URL ?? '/' // '/' locally, '/portfolio/' on GitHub Pages (tests import this file in plain Node)

export const profile = {
  name: 'Ankit Kumar Jha',
  first: 'Ankit',
  last: 'Kumar Jha',
  role: 'Software Engineer',
  location: 'New Delhi, India',
  statement:
    'I build backend-heavy production software for e-commerce and fintech: NestJS, Django and FastAPI services, React and Next.js frontends, data privacy and access control, shipped with tests and a rollback plan.',
  availability: 'Open to software engineering roles',
  email: 'ankitjha12589@gmail.com',
  phone: '+91 99715 59828',
  github: 'https://github.com/ankitjha-code',
  linkedin: 'https://www.linkedin.com/in/ankit-kumar-jha-1601b4255/',
  resume: `${base}Ankit_Kumar_Jha_Resume.pdf`,
}

export const heroStack = ['TypeScript', 'NestJS', 'Django', 'FastAPI', 'React', 'Next.js', 'PostgreSQL', 'MySQL', 'AWS']

// value is animated from 0; display adds the suffix and thousands separator.
export const ledger = [
  { value: 157, suffix: '', label: 'pull requests merged', note: 'Dentalkart · Jul–Dec 2026' },
  { value: 64, suffix: '', label: 'features and fixes shipped to production', note: '13 of them checkout and address bugs' },
  { value: 1600, suffix: '+', label: 'automated tests written', note: 'Jest · pytest · Django tests' },
  { value: 12, suffix: '', label: 'months of industry experience', note: 'MobiKwik internship + Dentalkart' },
]

export const about = {
  lead: [
    'I’m a software engineer who likes the unglamorous part of software: ',
    { em: 'the part that has to keep working' },
    ' after it ships. Across two companies I’ve built dashboards from scratch, fixed how a rewards ledger settles coins, made slow admin pages fast, secured admin APIs and hidden customer data from people who don’t need it.',
  ],
  body: 'I graduated in Information Technology from NSUT in 2026. Today I work across 15 backend services, an admin panel and a customer website. I use AI tools like Claude Code, Cursor and MCP-based agents every day, and I review and own every line they help me write.',
  principles: [
    { title: 'Root cause, not symptoms', text: 'I trace a bug through every service it touches before I change code. The “pending coins” bug lived two services away from where customers saw it.' },
    { title: 'Evidence in every change', text: 'Every pull request lists its tests, what could break and how to roll it back. I check that tests catch real bugs by breaking the code on purpose.' },
    { title: 'Safe by default', text: 'New behaviour ships behind switches that start off. Access checks fail closed. Personal data is masked, tokenised or left out, and never logged.' },
  ],
}

export const experience = [
  {
    id: 'job-dentalkart',
    company: 'Dentalkart',
    legal: 'Vasa Denticity Ltd.',
    role: 'Software Engineer',
    period: 'Jul 2026 – Present',
    location: 'New Delhi',
    blurb:
      'A leading Indian e-commerce marketplace for dental supplies. I take work end to end, from investigation to production rollout, across the customer website, the admin panel and the backend services behind them.',
    facts: ['157 merged pull requests', '64 changes shipped', '15 backend services'],
    chapters: [
      {
        id: 'dk-rewards',
        title: 'Rewards ledger, performance & order events',
        inShort: 'Customers’ reward coins now settle on their own and come back correctly on returns, admin pages that took seconds now load in milliseconds, and order updates reach other systems even when one of them is down.',
        stack: ['Django', 'DRF', 'MySQL', 'NestJS', 'AWS', 'Outbox pattern'],
        problem:
          'Reward coins weren’t settling reliably after delivery, returns and cancellations, and admin lists slowed down the deeper you paged.',
        built: [
          'Traced the root cause to delivery and return events lost between services, and moved them to a transactional outbox with backoff retry and a dead-letter queue. Coins now settle on their own after delivery, return or cancellation, and double refunds are blocked.',
          'Refactored the coins ledger in 13 small phases behind golden-master tests: row-level locks and idempotent spend/earn close lost-update races and double credits. Added 250+ tests.',
          'Replaced OFFSET pagination with keyset (cursor) pagination and no COUNT(*) query, and removed N+1 queries from the admin APIs.',
          'An order-events pipeline for personalisation: ship, deliver and cancel events flow through AWS EventBridge into an SQS queue and a Lambda, with about 12 hours of retries and a dead-letter queue, so no event is silently lost.',
          'Referral actions, a configurable profile-completion reward, membership revocation on cancellation, and admin views for transactions and memberships.',
        ],
        result:
          'Keyset pagination served page 50,000 of a 10M-row benchmark in about 20 ms instead of 2 s. The returns fix passed 557 tests, caught 20 of 20 deliberate code breaks, ran 3,000 job calls with 0 errors, and made its query 42% faster (1.4 s instead of 2.4 s).',
      },
      {
        id: 'dk-privacy',
        title: 'Customer-data privacy (DPDP Act)',
        inShort: 'Built masking that hides customers’ names, phone numbers and emails by default in internal tools, for India’s data-protection law. Staff see personal data only when they need it, and every reveal is logged.',
        stack: ['Python', 'TypeScript', 'Django', 'NestJS', 'React', 'KrakenD'],
        problem:
          'India’s Digital Personal Data Protection (DPDP) Act expects companies to show personal data only to the people, and at the moments, that need it. That meant changing how internal screens and services across the company handle customers’ names, phone numbers and emails.',
        built: [
          'Masked-by-default admin APIs in 11 services. A “Show” action reveals one customer’s details only with the right permission, and every reveal is logged.',
          'Fixed an edge case in the shared masking library, so an object that appears twice in one response is masked both times.',
          'Kept customer contact details out of URLs, logs and session recordings, and built one shared Show/Masked React component for every screen that reveals personal data.',
          'Hardened customer signup and login checks.',
        ],
        result:
          'Every change ships service by service behind a switch that starts off, so privacy protection can be turned on, checked and rolled back independently, without breaking a single customer flow.',
      },
      {
        id: 'dk-support-ai',
        title: 'AI customer-support assistant',
        inShort: 'Made the website’s AI chatbot remember customers across devices, hand them to human agents with full context, handle cash-on-delivery refunds safely, and close delivery complaints by itself.',
        stack: ['NestJS', 'TypeScript', 'LLM APIs', 'PostgreSQL', 'Redshift', 'Jest'],
        problem:
          'The website chatbot answers order, delivery and return questions and hands off to live agents. Chats were lost between devices, agents started every handoff blind, and logistics escalations piled up by hand.',
        built: [
          'Cross-device sessions: chat state and history moved to the server, so a conversation follows the customer from phone to laptop.',
          'Returning-customer threading for live-agent handoff, so agents see the full history instead of a blank chat.',
          'In-chat COD refunds that ask for a verified bank account or UPI ID. Only masked details are shown.',
          'A background worker re-reads courier scans in batches of 50 (5 in parallel) and auto-closes resolved logistics cases; new cases are emailed to the courier desk.',
          'A ticket-to-order dashboard that reads order counts live from the Amazon Redshift warehouse, and a chat export that no longer stops silently at 5,000 rows.',
        ],
        result:
          'Found that the hidden chat widget polled every 10 s on every page. It now makes 0 requests until a chat exists (it was 3 every 35 s).',
      },
      {
        id: 'dk-access',
        title: 'Access control & API-gateway security',
        inShort: 'Internal tools now show each employee only the parts they are allowed to use, and admin APIs moved behind gateway authentication and permission checks.',
        stack: ['FastAPI', 'pytest', 'KrakenD', 'React', 'RBAC', 'Audit log'],
        problem: 'Internal admin tools needed per-module permissions and consistent authentication at the API gateway.',
        built: [
          'A user-access module for an internal FastAPI pricing tool: 13 modules × None/View/Edit/Deny, 72 API permission codes, per-user overrides and an audit log, guarding 158 endpoints and checked by a role-by-endpoint test matrix.',
          'Module-level View/Edit grants for the support-assistant admin, checked live against the central admin panel (30 s cache). Access is denied whenever the check can’t be made.',
          'Scoped permissions on the KrakenD API gateway, rolled out across development, staging and production.',
        ],
        result: 'Least-privilege access to internal tools: every module needs an explicit grant, and access changes are audited.',
      },
      {
        id: 'dk-checkout',
        title: 'E-commerce website & checkout',
        inShort: 'Made checkout smoother on every device, and gave the business one reliable answer to “can we deliver to this pincode?”',
        stack: ['Next.js', 'React', 'React Query', 'Tailwind', 'Django'],
        problem: 'Checkout had address and billing bugs across devices, and pincode serviceability data lived in several places and disagreed.',
        built: [
          'Rebuilt the address and checkout flow: billing per address, a GST tax breakup, clear unserviceable states, and iOS Safari fixes.',
          'Built the switch that moves a cart to InstaDent (faster local delivery), and the Refer & Earn page with its leaderboard.',
          'Made one service the single source of truth for pincodes and serviceability, routed through the API gateway.',
        ],
        result: 'Resolved 13 cart, checkout and address bugs, and gave the business one consistent answer to “can we deliver here?”',
      },
    ],
  },
  {
    id: 'job-mobikwik',
    company: 'MobiKwik',
    legal: 'One MobiKwik Systems Ltd.',
    role: 'Software Developer Intern',
    period: 'Dec 2025 – Jun 2026',
    location: 'Gurugram',
    blurb: 'Fintech platform for payments, lending and merchant services. I built internal and customer-facing web products.',
    facts: ['2 dashboards from scratch', 'Lending web journey'],
    points: [
      'Built the ZaakPay Partner Dashboard from scratch for bulk partner onboarding, management and monitoring.',
      'Built the Cashback Dashboard from scratch to manage offers, campaigns, rewards and cashback programs.',
      'Migrated the Investor Relations website from static pages to JSON-driven dynamic content.',
      'Developed the Lending web journey, including the frontend, API integrations and UX improvements.',
      'Added live location tracking and attendance management to the Merchant Panel.',
    ],
  },
]

export const projects = [
  {
    id: 'cloud-ide',
    name: 'Cloud IDE',
    kicker: 'A browser-based development platform, in the spirit of Replit',
    problem: 'Write, run, share and deploy code from a browser tab, with each user’s code kept safely isolated from everyone else’s.',
    contribution: 'Solo build: product, frontend, API, container orchestration, infrastructure and tests.',
    features: [
      'Monaco editor with real-time collaborative editing (Yjs over WebSockets) and an xterm.js terminal',
      'One Docker container per project: CPU, memory and process limits, its own network, optional gVisor',
      'Live previews on per-project subdomains, one-click deploys, custom domains, automatic HTTPS with Caddy',
      'Encrypted secrets, a PostgreSQL database per project, snapshots with restore, owner/editor/viewer roles',
      'Runs on an Azure VM with Docker Compose, Prometheus/Grafana alerts and GitHub Actions CI',
    ],
    stack: ['React 19', 'Node.js', 'Express 5', 'Prisma', 'PostgreSQL', 'Redis', 'MinIO', 'Docker', 'Yjs', 'Caddy', 'Azure', 'Vitest', 'Playwright'],
    metric: '2,500+ automated tests',
    // shortcut: no screenshot until there is a real editor capture (the public landing page is mostly empty)
    diagram: 'cloud-ide',
    github: 'https://github.com/ankitjha-code/replit',
    live: 'https://ankitcloud.me',
  },
  {
    id: 'streamjam',
    name: 'StreamJam',
    kicker: 'Music streaming with real-time chat and live listening activity',
    problem: 'Listening is more fun together: see what friends are playing right now and chat without leaving the player.',
    contribution: 'MERN build with a Socket.io layer for presence, activity and messaging, plus an admin console.',
    features: [
      'Live “now listening” activity and online presence over Socket.io',
      'Real-time direct messages, persisted in MongoDB',
      'Role-based admin console for songs and albums, with Cloudinary uploads',
      'Responsive UI with Tailwind and shadcn/ui',
    ],
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'TypeScript', 'Socket.io', 'Clerk', 'Cloudinary'],
    metric: 'Real-time with Socket.io',
    diagram: 'streamjam',
    github: 'https://github.com/ankitjha-code/StreamJam',
    live: null, // shortcut: the host returned 502/503 on 4 and 22 Dec 2026; add the URL back once it is redeployed
  },
  {
    id: 'career-coach',
    name: 'AI Career Coach',
    kicker: 'AI platform for resumes, cover letters and interview prep',
    problem: 'Job seekers need tailored resumes, cover letters and interview practice for their own industry, not generic templates.',
    contribution: 'Full-stack build on Next.js Server Actions with Gemini, Clerk, Prisma and Inngest.',
    features: [
      'Gemini-generated resumes, cover letters and industry-specific skill insights',
      'AI-graded technical and behavioural assessments with improvement plans',
      'Inngest cron job refreshes industry insights every Sunday',
      'Clerk authentication and onboarding with industry selection',
    ],
    stack: ['Next.js', 'Gemini API', 'Prisma', 'Neon PostgreSQL', 'Inngest', 'Clerk', 'Tailwind'],
    metric: 'Live on Vercel',
    shot: { src: `${base}shots/career-coach.jpg`, alt: 'AI Career Coach landing page with the headline “Your AI Career Coach for Professional Success”.', w: 1280, h: 800 },
    github: 'https://github.com/ankitjha-code/ai-career-coach-master',
    live: 'https://ai-career-coach-master-tau.vercel.app',
  },
  {
    id: 'fotovista',
    name: 'FotoVista',
    kicker: 'A photo browser built on the Unsplash API',
    problem: 'Browse and search high-quality free photos, keep the ones you like, and download or share them in one click.',
    contribution: 'Solo React build: API integration, infinite scroll, favourites, lightbox and sharing.',
    features: [
      'Browses and searches Unsplash photos through its REST API',
      'Infinite scroll loads the next page as you reach the bottom',
      'Favourites page, full-screen lightbox view and one-click download',
      'Share any photo to WhatsApp',
    ],
    stack: ['React', 'React Router', 'Unsplash API', 'CSS'],
    metric: 'One of my first React apps',
    shot: { src: `${base}shots/fotovista.jpg`, alt: 'FotoVista home page: a search bar and a grid of Unsplash photos.', w: 1280, h: 800, label: 'FotoVista · local build' },
    github: 'https://github.com/ankitjha-code/FotoVista-Frontend-Project',
    live: null,
  },
]

// Shown under the projects: the many small builds are summarised, not listed one by one.
export const moreWork = {
  text: 'I’ve also built many smaller apps, take-home assignments and learning projects along the way: React and Angular frontends, Node.js APIs, real-time chat, and RAG and sentiment-analysis experiments in Python.',
  link: 'https://github.com/ankitjha-code?tab=repositories',
}

// A skill is clickable when it has evidence: a stack tag in a case study or project (matched automatically),
// or explicit `where` ids. Skills with no evidence stay plain text rather than pointing nowhere.
export const skills = [
  { group: 'Languages', items: ['TypeScript', { name: 'JavaScript', where: ['career-coach', 'fotovista'] }, 'Python', { name: 'SQL', where: ['dk-rewards', 'dk-support-ai'] }, { name: 'HTML & CSS', where: ['fotovista'] }] },
  { group: 'Backend', items: ['Node.js', 'NestJS', 'Express', 'Django', 'Django REST Framework', 'FastAPI', { name: 'REST APIs', where: ['job-dentalkart', 'cloud-ide', 'fotovista'] }, { name: 'WebSockets', where: ['cloud-ide', 'streamjam'] }, { name: 'Microservices', where: ['job-dentalkart'] }] },
  { group: 'Frontend', items: ['React', 'Next.js', 'React Query', 'Tailwind CSS', { name: 'shadcn/ui', where: ['streamjam'] }] },
  { group: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Redshift', 'Prisma'] },
  { group: 'Cloud & DevOps', items: [{ name: 'AWS (EventBridge, SQS, Lambda)', where: ['dk-rewards'] }, 'Docker', 'Azure', 'KrakenD', { name: 'GitHub Actions & GitLab CI', where: ['cloud-ide', 'job-dentalkart'] }, { name: 'Feature flags', where: ['dk-support-ai', 'dk-privacy'] }] },
  { group: 'AI & Testing', items: [{ name: 'LLM APIs (Claude, Gemini)', where: ['dk-support-ai', 'career-coach'] }, { name: 'Claude Code, Cursor & MCP', where: ['job-dentalkart', 'job-mobikwik'] }, 'Jest', 'pytest', 'Vitest', 'Playwright'] },
]

export const education = {
  school: 'Netaji Subhas University of Technology',
  short: 'NSUT',
  degree: 'B.Tech, Information Technology',
  score: '8.28',
  period: 'Nov 2022 – Jul 2026',
  location: 'Dwarka, New Delhi',
  extra: 'Data structures and algorithms practice on LeetCode and GeeksforGeeks',
}

export const sections = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['contact', 'Contact'],
]
