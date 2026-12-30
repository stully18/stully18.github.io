// All resume content lives here. Keep it in step with public/Shane_Tully_Resume.pdf.

export const site = {
  name: "Shane Tully",
  role: "Software Engineer",
  pitch:
    "I build production software, real-time data systems and full-stack apps. Computer Science student at Rider University, graduating May 2027.",
  description:
    "Shane Tully is a software engineer and Rider University Computer Science student who builds production software, real-time data systems and full-stack apps.",
  resume: "/Shane_Tully_Resume.pdf",
  email: "tullys@rider.edu",
  github: "https://github.com/stully18",
  linkedin: "https://www.linkedin.com/in/shane-tully-swe/",
} as const;

export const navItems = [
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "GitHub", href: "#github" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;

export const internship = {
  title: "Software Engineering Intern",
  company: "Steel Dynamics",
  location: "Sinton, TX",
  dates: "June 2026 – August 2026",
};

export type InternshipCardId =
  | "migration"
  | "sync"
  | "caching"
  | "dashboards"
  | "pipeline"
  | "model"
  | "schemas";

export interface InternshipCard {
  id: InternshipCardId;
  title: string;
  stat: string;
  statLabel: string;
  detail: string;
  tech: string[];
}

export const internshipCards: InternshipCard[] = [
  {
    id: "migration",
    title: "Legacy system migration",
    stat: "50%+",
    statLabel: "less development time",
    detail:
      "Led migration of a legacy C# and Oracle system to a Python service with REST APIs and Microsoft SQL Server, using orchestrated AI agents for unit testing and cutting development time by over 50%.",
    tech: ["Python", "C#", "Oracle", "SQL Server", "REST APIs", "AI agents"],
  },
  {
    id: "sync",
    title: "Real-time system sync",
    stat: "Live",
    statLabel: "legacy and new, in sync",
    detail:
      "Kept the legacy and new systems in sync in real time by writing computed values to shared memory.",
    tech: ["Python", "Shared memory"],
  },
  {
    id: "caching",
    title: "Cached SQL and polling",
    stat: "Cached",
    statLabel: "less repeated database load",
    detail:
      "Reduced repeated database load by choosing cached SQL queries over event-driven ones, and added a polling system so users never relied on stale data.",
    tech: ["SQL", "Caching", "Polling"],
  },
  {
    id: "dashboards",
    title: "Live data dashboards",
    stat: "6+",
    statLabel: "production applications",
    detail:
      "Built 6+ production applications with live data dashboards in Python and SQL, used by 20+ operations and technical staff to track 150+ production batches per week.",
    tech: ["Python", "SQL"],
  },
  {
    id: "pipeline",
    title: "Real-time data pipeline",
    stat: "4",
    statLabel: "stations served",
    detail: "Engineered a real-time data pipeline (FastAPI) sending recommendations to 4 stations.",
    tech: ["FastAPI", "Python"],
  },
  {
    id: "model",
    title: "Random Forest model",
    stat: "88%",
    statLabel: "validation accuracy",
    detail:
      "Trained and deployed a Random Forest machine learning model for 30+ product types with 88% validation accuracy.",
    tech: ["Python", "Machine learning"],
  },
  {
    id: "schemas",
    title: "SQL Server schemas",
    stat: "15+",
    statLabel: "stored procedures",
    detail:
      "Designed SQL Server schemas across 3 production databases and wrote 15+ stored procedures and parameterized queries over 10,000+ records to power live dashboards and historical reporting.",
    tech: ["SQL Server", "Stored procedures"],
  },
];

export interface Project {
  name: string;
  dates: string;
  summary: string;
  bullets: string[];
  tech: string[];
  links: { label: string; href: string; kind: "live" | "code" | "demo" | "paper" }[];
  featured?: boolean;
}

export const projects: Project[] = [
  {
    name: "StackSmart",
    dates: "Dec. 2025 – Present",
    featured: true,
    summary:
      "A full-stack fintech platform that helps college students decide between paying down debt and investing, with 4 planning tools, live S&P 500 and ETF data, and 30-year wealth projections.",
    bullets: [
      "Direct AI coding agents using written specs and task plans, while personally owning architecture, database design, security decisions, and production release approval.",
      "Connected agents to MCP servers for front-end mockups (Google Stitch), deployment (Vercel), and database work (Neon), with schema migrations and production releases held for manual approval.",
      "Overrode the AI-proposed backend design, reworking user primary keys and table relationships into a third normal form (3NF) PostgreSQL schema.",
      "Protected user financial records with role-based access control (RBAC) and row-level security (RLS), and designed an OpenRouter AI integration with rate limits per user account.",
    ],
    tech: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Neon", "Vercel"],
    links: [
      { label: "Live site", href: "https://stacksmart.dev", kind: "live" },
      { label: "Code", href: "https://github.com/stully18/StackSmart", kind: "code" },
      {
        label: "Demo",
        href: "https://www.linkedin.com/posts/shane-tully-swe_fintech-buildinginpublic-softwaredevelopment-activity-7449516369320062977-JVLv",
        kind: "demo",
      },
    ],
  },
  {
    name: "Multithreading Performance Engine",
    dates: "Sep. 2024 – Dec. 2024",
    summary:
      "Timed threaded workloads with Python’s timeit across 500+ test runs, cutting runtime by 73.5%.",
    bullets: [
      "Found that on small workloads, thread-creation overhead outweighed the gains, making a single thread or fewer threads faster; documented the results in a research paper.",
    ],
    tech: ["Python", "Threading", "timeit", "Matplotlib", "psutil"],
    links: [
      {
        label: "Research paper",
        href: "https://drive.google.com/file/d/1bPvGhaxRi8FbII-n7tJDwLJNCXQoK9uJ/view",
        kind: "paper",
      },
    ],
  },
];

export const skillGroups = [
  {
    name: "AI Development",
    items: ["Claude Code", "Codex", "MCP Servers (Google Stitch, Vercel, Neon)", "AI Agents", "OpenRouter"],
  },
  {
    name: "Languages",
    items: ["Python", "Java", "C#", "JavaScript", "TypeScript", "SQL (MSSQL/PostgreSQL)", "HTML/CSS", "Bash"],
  },
  {
    name: "Frameworks/Libraries",
    items: ["React", "Next.js", "FastAPI", "Flask", "PyTorch", "Pandas", "NumPy", "Scikit-Learn", "Tailwind CSS"],
  },
  {
    name: "Developer Tools",
    items: ["Git", "Docker", "AWS", "Linux", "Vercel", "Neon", "VS Code", "PyCharm", "SSMS"],
  },
  {
    name: "Concepts",
    items: ["REST APIs", "RBAC", "Row-Level Security", "JWT", "Normalization", "AI/ML Pipelines", "Agile/Scrum"],
  },
];

export const leadership = [
  {
    title: "Vice President",
    org: "Association for Computing Machinery, Rider University",
    dates: "Sep. 2025 – Present",
    detail:
      "Spearheading university’s first student-run hackathon (25+ participants), owning end-to-end logistics including sponsor acquisition, workshop curriculum, and judging criteria.",
  },
  {
    title: "Vice President of Academics",
    org: "Sigma Phi Epsilon, Rider University",
    dates: "Jul. 2024 – Present",
    detail:
      "Designed and launched a mentor-matching program pairing 35 students with alumni by career field and skills.",
  },
];

export const education = {
  school: "Rider University",
  location: "Lawrenceville, NJ",
  degree: "Bachelor of Science in Computer Science, Minor in Cybersecurity",
  concentration: "Concentration in Software Engineering",
  dates: "Sep. 2023 – May 2027",
};
