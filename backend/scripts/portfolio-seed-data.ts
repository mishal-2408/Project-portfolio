/**
 * Strictly factual initial seed content derived from Mishal S's resume brief.
 *
 * Safeguards:
 * - No personal phone number anywhere.
 * - College CGPA is stored with `showScore: false` so it is NEVER exposed publicly
 *   unless explicitly toggled on by the owner in Admin.
 * - School scores are omitted.
 * - No invented credential IDs, verification URLs, repository links, photos, or scores.
 * - Zero admin/OTP/session/message documents are seeded here.
 */

export const SEED_PROFILE = {
  key: "primary",
  name: "Mishal S",
  headline: "Full-Stack Developer & AI/ML Enthusiast",
  tagline: "Turning ideas into intelligent digital solutions.",
  location: "Chennai, India",
  email: "mishalair2408@gmail.com",
  bio: "I'm Mishal S, a B.Tech Artificial Intelligence and Machine Learning student passionate about full-stack development and AI-driven solutions. I enjoy building practical applications, exploring emerging technologies and solving real-world problems. Through projects, internships and hackathons, I'm continuously developing my technical expertise.",
  photoMediaId: null,
  status: "published" as const,
};

export const SEED_SETTINGS = {
  key: "primary",
  siteTitle: "Mishal S — Full-Stack Developer & AI/ML Enthusiast",
  siteDescription:
    "Personal portfolio of Mishal S, B.Tech Artificial Intelligence and Machine Learning student focused on full-stack development and AI/ML solutions.",
  socialLinks: [
    {
      id: "github",
      label: "GitHub",
      href: "https://github.com/mishal-2408",
      icon: "github" as const,
      handle: "mishal-2408",
      order: 0,
      status: "published" as const,
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mishal-s-355a6a317/",
      icon: "linkedin" as const,
      handle: "mishal-s-355a6a317",
      order: 1,
      status: "published" as const,
    },
  ],
  status: "published" as const,
};

const SKILL_GROUPS = [
  {
    categoryKey: "programming",
    categoryTitle: "Programming",
    categoryDescription:
      "Core languages used for application logic, scripting, and data querying.",
    items: [
      { slug: "programming-python", name: "Python", iconSlug: "python" },
      { slug: "programming-sql", name: "SQL", fallbackIcon: "database" as const },
      {
        slug: "programming-java",
        name: "Java",
        iconSlug: "openjdk",
        labelNote: "Basic",
      },
    ],
  },
  {
    categoryKey: "web",
    categoryTitle: "Web Development",
    categoryDescription:
      "Frontend interfaces, backend services, and structured REST APIs.",
    items: [
      { slug: "web-html5", name: "HTML5", iconSlug: "html5" },
      { slug: "web-css3", name: "CSS3", iconSlug: "css" },
      { slug: "web-reactjs", name: "React.js", iconSlug: "react" },
      { slug: "web-nodejs", name: "Node.js", iconSlug: "nodedotjs" },
      { slug: "web-expressjs", name: "Express.js", iconSlug: "express" },
      { slug: "web-rest-apis", name: "REST APIs", fallbackIcon: "globe" as const },
    ],
  },
  {
    categoryKey: "databases",
    categoryTitle: "Databases",
    categoryDescription:
      "Relational and document stores for structured and flexible data.",
    items: [
      { slug: "databases-mysql", name: "MySQL", iconSlug: "mysql" },
      { slug: "databases-mongodb", name: "MongoDB", iconSlug: "mongodb" },
      { slug: "databases-postgresql", name: "PostgreSQL", iconSlug: "postgresql" },
    ],
  },
  {
    categoryKey: "aiml",
    categoryTitle: "AI / ML",
    categoryDescription:
      "Applied machine learning, language models, retrieval, and integration.",
    items: [
      { slug: "aiml-machine-learning", name: "Machine Learning", fallbackIcon: "cpu" as const },
      { slug: "aiml-llms", name: "LLMs", fallbackIcon: "sparkles" as const },
      { slug: "aiml-rag", name: "RAG", fallbackIcon: "layers" as const },
      { slug: "aiml-generative-ai", name: "Generative AI", fallbackIcon: "sparkles" as const },
      {
        slug: "aiml-model-integration",
        name: "AI/ML Model Integration",
        fallbackIcon: "cpu" as const,
      },
    ],
  },
  {
    categoryKey: "libraries",
    categoryTitle: "Libraries & Frameworks",
    categoryDescription:
      "Backend APIs and scientific Python tooling for modeling and analysis.",
    items: [
      { slug: "libraries-fastapi", name: "FastAPI", iconSlug: "fastapi" },
      { slug: "libraries-numpy", name: "NumPy", iconSlug: "numpy" },
      { slug: "libraries-pandas", name: "Pandas", iconSlug: "pandas" },
      { slug: "libraries-scikit-learn", name: "Scikit-learn", iconSlug: "scikitlearn" },
    ],
  },
  {
    categoryKey: "devops",
    categoryTitle: "DevOps & Version Control",
    categoryDescription:
      "Collaborative source control and engineering workflow platforms.",
    items: [
      { slug: "devops-azure-devops", name: "Azure DevOps", iconSlug: "azuredevops" },
      { slug: "devops-gitlab", name: "GitLab", iconSlug: "gitlab" },
      { slug: "devops-git", name: "Git", iconSlug: "git" },
      { slug: "devops-github", name: "GitHub", iconSlug: "github" },
    ],
  },
  {
    categoryKey: "tools",
    categoryTitle: "Tools",
    categoryDescription:
      "Daily editors, database inspection, and API testing utilities.",
    items: [
      { slug: "tools-vs-code", name: "VS Code", iconSlug: "visualstudiocode" },
      { slug: "tools-eclipse", name: "Eclipse", iconSlug: "eclipseide" },
      { slug: "tools-mongodb-compass", name: "MongoDB Compass", iconSlug: "mongodb" },
      { slug: "tools-postman", name: "Postman", iconSlug: "postman" },
    ],
  },
  {
    categoryKey: "foundations",
    categoryTitle: "Foundations",
    categoryDescription:
      "Core computer science concepts and emerging interactive tech exposure.",
    items: [
      { slug: "foundations-dsa", name: "DSA", fallbackIcon: "code" as const },
      { slug: "foundations-oop", name: "OOP", fallbackIcon: "layers" as const },
      { slug: "foundations-dbms", name: "DBMS", fallbackIcon: "database" as const },
      { slug: "foundations-ar-vr", name: "AR/VR", fallbackIcon: "layers" as const },
      { slug: "foundations-problem-solving", name: "Problem Solving", fallbackIcon: "wrench" as const },
    ],
  },
];

export const SEED_SKILLS = SKILL_GROUPS.flatMap((group, categoryOrder) =>
  group.items.map((item, order) => ({
    ...item,
    categoryKey: group.categoryKey,
    categoryTitle: group.categoryTitle,
    categoryDescription: group.categoryDescription,
    categoryOrder,
    order,
    status: "published" as const,
  })),
);

export const SEED_PROJECTS = [
  {
    slug: "lumapath",
    title: "LumaPath",
    subtitle: "AI-Assisted Parent-Mediated Communication Assessment",
    eventContext: "Associated with SmartAbility Hackathon (NIPMED)",
    summary:
      "AI-assisted platform for guided parent-led assessments, audio/video analysis, response evaluation, developmental comparison, and clinician-ready reports.",
    problem:
      "Families and clinicians need structured, accessible ways to capture parent-mediated communication observations before formal clinical review.",
    solution:
      "A guided full-stack web prototype combining structured parent workflows with audio/video analysis pipelines and report generation to assist clinicians reviewing observations.",
    features: [
      "Guided parent-led assessment flow with structured prompts",
      "Audio and video analysis pipeline using MediaPipe, Whisper, and Wav2Vec2",
      "Response evaluation and developmental comparison support",
      "Clinician-ready structured report generation assisted by Claude API",
    ],
    contribution: "AI/ML and full-stack prototype development.",
    projectStatus: "Live Prototype",
    statusTone: "sky" as const,
    disclaimer:
      "Prototype and assessment-support tool only — not a validated medical diagnosis.",
    liveUrl: "https://luma-path-child.vercel.app",
    techStack: [
      { name: "React.js", iconSlug: "react" },
      { name: "FastAPI", iconSlug: "fastapi" },
      { name: "Python", iconSlug: "python" },
      { name: "PostgreSQL", iconSlug: "postgresql" },
      { name: "Redis", iconSlug: "redis" },
      { name: "MediaPipe", iconSlug: "mediapipe" },
      { name: "Whisper", fallbackIcon: "cpu" as const },
      { name: "Wav2Vec2", fallbackIcon: "cpu" as const },
      { name: "Claude API", iconSlug: "anthropic" },
    ],
    architecture: [
      {
        layer: "Client",
        label: "React.js Web Interface",
        detail: "Guided parent-led session steps and clinician report views",
      },
      {
        layer: "API",
        label: "FastAPI (Python)",
        detail: "Assessment orchestration, task handling, and report endpoints",
      },
      {
        layer: "AI Pipeline",
        label: "MediaPipe · Whisper · Wav2Vec2 · Claude API",
        detail: "Video/audio feature extraction, transcription, and structured report drafting",
      },
      {
        layer: "Data",
        label: "PostgreSQL & Redis",
        detail: "Structured assessment persistence and fast state/caching layer",
      },
    ],
    thumbnailMediaId: null,
    screenshotMediaIds: [],
    order: 0,
    status: "published" as const,
  },
  {
    slug: "raksha-ai",
    title: "RAKSHA AI",
    subtitle: "Criminal Network Intelligence Platform",
    eventContext: "Built for SIH26",
    summary:
      "Prototype that connects investigation records and surfaces relationships through network insights and AI-based data analysis.",
    problem:
      "Dispersed investigation records make it difficult to spot hidden entities, links, and relationship patterns quickly during exploratory review.",
    solution:
      "A full-stack intelligence prototype that structures records in MongoDB, exposes REST APIs, and visualizes entity relationships using AI-assisted analysis.",
    features: [
      "Unified ingestion and organization of investigation records",
      "Relationship mapping and interactive network visualization",
      "AI-based data analysis to highlight notable patterns and links",
      "REST API backend designed around Node.js, Express.js, and MongoDB",
    ],
    contribution: "AI/ML and full-stack prototype development.",
    projectStatus: "Cloud deployment in progress",
    statusTone: "amber" as const,
    techStack: [
      { name: "React.js", iconSlug: "react" },
      { name: "Node.js", iconSlug: "nodedotjs" },
      { name: "Express.js", iconSlug: "express" },
      { name: "MongoDB", iconSlug: "mongodb" },
      { name: "REST APIs", fallbackIcon: "globe" as const },
      { name: "AI Data Analysis", fallbackIcon: "cpu" as const },
    ],
    architecture: [
      {
        layer: "Client",
        label: "React.js Dashboard",
        detail: "Record exploration and network relationship visualization",
      },
      {
        layer: "API",
        label: "Node.js & Express.js",
        detail: "REST endpoints for record querying and analysis workflows",
      },
      {
        layer: "Analysis",
        label: "AI-Based Data Analysis",
        detail: "Entity relationship surfacing and structured network insights",
      },
      {
        layer: "Data",
        label: "MongoDB",
        detail: "Document storage for interconnected investigation records",
      },
    ],
    thumbnailMediaId: null,
    screenshotMediaIds: [],
    order: 1,
    status: "published" as const,
  },
  {
    slug: "elev-care",
    title: "Elev Care",
    subtitle: "AI-Assisted Elevator Reliability & Predictive Maintenance",
    eventContext: "Associated with KONE Elevate Challenge",
    summary:
      "Predictive maintenance prototype featuring health scoring, failure-risk estimation, remaining useful life (RUL) prediction, anomaly detection, and maintenance recommendations.",
    problem:
      "Reactive elevator servicing can lead to unexpected downtime when subtle degradation patterns are overlooked.",
    solution:
      "An analytics and ML prototype combining Python/Scikit-learn reliability models with a full-stack dashboard to surface risk scores, RUL estimates, and actionable maintenance cues.",
    features: [
      "Equipment health scoring and failure-risk estimation",
      "Remaining Useful Life (RUL) prediction workflow",
      "Anomaly detection across operational telemetry inputs",
      "Chart.js visual analytics with maintenance recommendations",
    ],
    contribution: "AI/ML and full-stack prototype development.",
    projectStatus: "Local prototype · Cloud deployment in progress",
    statusTone: "amber" as const,
    techStack: [
      { name: "React.js", iconSlug: "react" },
      { name: "Node.js", iconSlug: "nodedotjs" },
      { name: "Express.js", iconSlug: "express" },
      { name: "MongoDB", iconSlug: "mongodb" },
      { name: "Python", iconSlug: "python" },
      { name: "Scikit-learn", iconSlug: "scikitlearn" },
      { name: "Pandas", iconSlug: "pandas" },
      { name: "NumPy", iconSlug: "numpy" },
      { name: "Chart.js", iconSlug: "chartdotjs" },
    ],
    architecture: [
      {
        layer: "Client",
        label: "React.js & Chart.js",
        detail: "Reliability scorecards, trend charts, and maintenance recommendations",
      },
      {
        layer: "API",
        label: "Node.js & Express.js",
        detail: "Application API connecting UI dashboards, records, and ML outputs",
      },
      {
        layer: "ML Layer",
        label: "Python · Scikit-learn · Pandas · NumPy",
        detail: "Health scoring, failure-risk estimation, RUL prediction, and anomaly detection",
      },
      {
        layer: "Data",
        label: "MongoDB",
        detail: "Stores equipment profiles, readings, and assessment logs",
      },
    ],
    thumbnailMediaId: null,
    screenshotMediaIds: [],
    order: 2,
    status: "published" as const,
  },
];

export const SEED_EXPERIENCES = [
  {
    slug: "tansam-ar-vr-intern-2026",
    role: "AR/VR Content Creation and Application Development Intern",
    company: "TANSAM",
    location: "Chennai, India",
    period: "August 2026",
    duration: "7 days",
    highlights: [
      "Practical exposure to extended reality (XR) workflows and immersive content creation.",
      "Explored AR/VR application development concepts and interactive spatial experiences.",
    ],
    order: 0,
    status: "published" as const,
  },
  {
    slug: "altruisty-web-intern-2025",
    role: "Web Developer Intern",
    company: "Altruisty Innovation Pvt. Ltd.",
    location: "Chennai, India",
    period: "December 2025",
    duration: "15 days",
    highlights: [
      "Contributed to responsive website building and frontend UI implementation.",
      "Collaborated on iterative feedback cycles to refine layout quality and usability.",
    ],
    order: 1,
    status: "published" as const,
  },
];

export const SEED_EDUCATION = [
  {
    slug: "rajalakshmi-engineering-college-btech",
    institution: "Rajalakshmi Engineering College",
    program: "B.Tech in Artificial Intelligence and Machine Learning",
    location: "Chennai, India",
    period: "Sep 2024 – May 2028 (Expected)",
    score: "7.8/10 (through fourth semester)",
    showScore: false,
    note: "Academic score (CGPA) is omitted publicly until explicitly approved by the owner.",
    order: 0,
    status: "published" as const,
  },
  {
    slug: "ongc-public-school-class-xii",
    institution: "ONGC Public School (CBSE)",
    program: "Class XII",
    location: "Karaikal, India",
    period: "Apr 2023 – May 2024",
    showScore: false,
    order: 1,
    status: "published" as const,
  },
  {
    slug: "ongc-public-school-class-x",
    institution: "ONGC Public School (CBSE)",
    program: "Class X",
    location: "Karaikal, India",
    period: "Apr 2021 – May 2022",
    showScore: false,
    order: 2,
    status: "published" as const,
  },
];

export const SEED_HACKATHONS = [
  {
    slug: "smartability-hackathon-2026",
    event: "SmartAbility Hackathon",
    date: "August 2026",
    organizer: "Organized with NIPMED",
    result: "1st Place",
    scaleNote: "200+ participating teams",
    relatedProjectSlug: "lumapath",
    relatedProjectTitle: "LumaPath",
    description:
      "Participated with LumaPath, an AI-assisted parent-mediated communication assessment prototype built to support guided observations and clinician review.",
    galleryMediaIds: [],
    order: 0,
    status: "published" as const,
  },
  {
    slug: "kone-elevate-challenge-2026",
    event: "KONE Elevate Challenge",
    date: "September 2026",
    organizer: "KONE Elevate",
    result: "Grand Finalist",
    scaleNote: "Top 30 teams out of 1,000+ participants",
    relatedProjectSlug: "elev-care",
    relatedProjectTitle: "Elev Care",
    description:
      "Developed Elev Care, a predictive maintenance and elevator reliability prototype featuring health scoring, failure-risk estimation, RUL prediction, and anomaly detection.",
    galleryMediaIds: [],
    order: 1,
    status: "published" as const,
  },
];

export const SEED_ACHIEVEMENTS = [
  {
    slug: "smartability-first-place-2026",
    title: "1st Place — SmartAbility Hackathon",
    date: "August 2026",
    distinction: "Winner",
    organization: "Organized with NIPMED",
    context: "Selected 1st among 200+ participating teams. Associated project: LumaPath.",
    verificationType: "award-entry" as const,
    mediaIds: [],
    order: 0,
    status: "published" as const,
  },
  {
    slug: "kone-elevate-finalist-2026",
    title: "Grand Finalist — KONE Elevate Challenge",
    date: "September 2026",
    distinction: "Top 30",
    organization: "KONE Elevate",
    context: "Ranked in the top 30 teams out of 1,000+ participants. Associated project: Elev Care.",
    verificationType: "award-entry" as const,
    mediaIds: [],
    order: 1,
    status: "published" as const,
  },
];

export const SEED_CERTIFICATIONS = [
  {
    slug: "deloitte-cyber-job-simulation-2026",
    title: "Cyber Job Simulation",
    issuer: "Deloitte",
    date: "July 2026",
    mediaId: null,
    order: 0,
    status: "published" as const,
  },
  {
    slug: "linkedin-react-essential-training-2026",
    title: "React Essential Training",
    issuer: "LinkedIn Learning",
    date: "May 2026",
    mediaId: null,
    order: 1,
    status: "published" as const,
  },
  {
    slug: "linkedin-http-essential-training-2026",
    title: "HTTP Essential Training",
    issuer: "LinkedIn Learning",
    date: "May 2026",
    mediaId: null,
    order: 2,
    status: "published" as const,
  },
  {
    slug: "nptel-understanding-incubation-2026",
    title: "Understanding Incubation",
    issuer: "NPTEL",
    date: "April 2026",
    mediaId: null,
    order: 3,
    status: "published" as const,
  },
  {
    slug: "wadhwani-problem-solving-innovation-2025",
    title: "Problem Solving & Innovation",
    issuer: "Wadhwani Foundation",
    date: "October 2025",
    mediaId: null,
    order: 4,
    status: "published" as const,
  },
];

export const SEED_RESUME = {
  key: "primary",
  label: "Public Resume PDF (Pending Owner Approval)",
  mediaId: null,
  isApprovedPublic: false,
  updatedNote:
    "Private source resume contains a personal phone number; withhold until a redacted PDF is uploaded and approved.",
  status: "draft" as const,
};
