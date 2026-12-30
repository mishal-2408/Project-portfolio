export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "select"
  | "lines"
  | "json";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  options?: Array<{ value: string; label: string }>;
}

export interface CollectionConfig {
  id: string;
  title: string;
  description: string;
  endpoint: string;
  primaryField: string;
  secondaryField: string;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
}

const STATUS_FIELD: FieldDef = {
  key: "status",
  label: "Publication Status",
  kind: "select",
  required: true,
  options: [
    { value: "draft", label: "Draft (hidden)" },
    { value: "published", label: "Published" },
  ],
};

const ORDER_FIELD: FieldDef = {
  key: "order",
  label: "Order",
  kind: "number",
  required: true,
};

export const COLLECTION_CONFIGS: Record<string, CollectionConfig> = {
  skills: {
    id: "skills",
    title: "Skills",
    description: "Manage individual skill items grouped by category.",
    endpoint: "/api/admin/skills",
    primaryField: "name",
    secondaryField: "categoryTitle",
    defaults: {
      slug: "",
      name: "",
      categoryKey: "programming",
      categoryTitle: "Programming",
      categoryDescription: "Core languages used for application logic.",
      categoryOrder: 0,
      iconSlug: "",
      fallbackIcon: "code",
      labelNote: "",
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, placeholder: "programming-python" },
      { key: "name", label: "Skill Name", kind: "text", required: true },
      { key: "categoryKey", label: "Category Key", kind: "text", required: true },
      { key: "categoryTitle", label: "Category Title", kind: "text", required: true },
      { key: "categoryDescription", label: "Category Description", kind: "text", required: true },
      { key: "categoryOrder", label: "Category Order", kind: "number", required: true },
      { key: "iconSlug", label: "Icon SVG Slug (optional)", kind: "text", placeholder: "python" },
      {
        key: "fallbackIcon",
        label: "Fallback Icon",
        kind: "select",
        options: [
          { value: "code", label: "Code" },
          { value: "database", label: "Database" },
          { value: "sparkles", label: "Sparkles" },
          { value: "layers", label: "Layers" },
          { value: "wrench", label: "Wrench" },
          { value: "cpu", label: "CPU" },
          { value: "globe", label: "Globe" },
        ],
      },
      { key: "labelNote", label: "Label Note (optional, e.g. Basic)", kind: "text" },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  projects: {
    id: "projects",
    title: "Projects",
    description: "Manage portfolio projects, details, stack JSON, and publication toggles.",
    endpoint: "/api/admin/projects",
    primaryField: "title",
    secondaryField: "projectStatus",
    defaults: {
      slug: "",
      title: "",
      subtitle: "",
      eventContext: "",
      summary: "",
      problem: "",
      solution: "",
      features: [],
      contribution: "",
      projectStatus: "Prototype",
      statusTone: "amber",
      disclaimer: "",
      liveUrl: "",
      repoUrl: "",
      techStack: [],
      architecture: [],
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, placeholder: "my-project" },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "subtitle", label: "Subtitle", kind: "text", required: true },
      { key: "eventContext", label: "Event Context (optional)", kind: "text" },
      { key: "summary", label: "Summary", kind: "textarea", required: true },
      { key: "problem", label: "Problem", kind: "textarea", required: true },
      { key: "solution", label: "Solution", kind: "textarea", required: true },
      { key: "features", label: "Features (one per line)", kind: "lines" },
      { key: "contribution", label: "Role & Contribution", kind: "text", required: true },
      { key: "projectStatus", label: "Status Label", kind: "text", required: true },
      {
        key: "statusTone",
        label: "Status Badge Tone",
        kind: "select",
        options: [
          { value: "sky", label: "Sky (Live)" },
          { value: "amber", label: "Amber (In Progress)" },
          { value: "muted", label: "Muted" },
        ],
      },
      { key: "disclaimer", label: "Disclaimer (optional)", kind: "text" },
      { key: "liveUrl", label: "Live URL (optional https://)", kind: "text" },
      { key: "repoUrl", label: "Repository URL (optional https://)", kind: "text" },
      {
        key: "techStack",
        label: "Tech Stack (JSON array)",
        kind: "json",
        hint: 'Example: [{"name":"React.js","iconSlug":"react"}]',
      },
      {
        key: "architecture",
        label: "Architecture Nodes (JSON array)",
        kind: "json",
        hint: 'Example: [{"layer":"API","label":"Express","detail":"REST"}]',
      },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  experience: {
    id: "experience",
    title: "Experience",
    description: "Manage internship timeline entries.",
    endpoint: "/api/admin/experience",
    primaryField: "role",
    secondaryField: "company",
    defaults: {
      slug: "",
      role: "",
      company: "",
      location: "Chennai, India",
      period: "",
      duration: "",
      highlights: [],
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "role", label: "Role", kind: "text", required: true },
      { key: "company", label: "Company / Organization", kind: "text", required: true },
      { key: "location", label: "Location", kind: "text", required: true },
      { key: "period", label: "Period", kind: "text", required: true },
      { key: "duration", label: "Duration", kind: "text", required: true },
      { key: "highlights", label: "Highlights (one per line)", kind: "lines" },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  education: {
    id: "education",
    title: "Education",
    description: "Toggle 'Show score publicly' only when you explicitly approve publishing CGPA/marks.",
    endpoint: "/api/admin/education",
    primaryField: "institution",
    secondaryField: "program",
    defaults: {
      slug: "",
      institution: "",
      program: "",
      location: "",
      period: "",
      score: "",
      showScore: false,
      note: "",
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "institution", label: "Institution", kind: "text", required: true },
      { key: "program", label: "Degree / Class", kind: "text", required: true },
      { key: "location", label: "Location", kind: "text", required: true },
      { key: "period", label: "Period", kind: "text", required: true },
      { key: "score", label: "Score / CGPA (private unless toggled on)", kind: "text" },
      { key: "showScore", label: "Show academic score publicly", kind: "boolean" },
      { key: "note", label: "Public note (optional)", kind: "text" },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  hackathons: {
    id: "hackathons",
    title: "Hackathons",
    description: "Manage hackathon events. Real image galleries connect in Phase 5.",
    endpoint: "/api/admin/hackathons",
    primaryField: "event",
    secondaryField: "result",
    defaults: {
      slug: "",
      event: "",
      date: "",
      organizer: "",
      result: "",
      scaleNote: "",
      relatedProjectSlug: "",
      relatedProjectTitle: "",
      description: "",
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "event", label: "Event Name", kind: "text", required: true },
      { key: "date", label: "Date", kind: "text", required: true },
      { key: "organizer", label: "Organizer", kind: "text", required: true },
      { key: "result", label: "Result", kind: "text", required: true },
      { key: "scaleNote", label: "Scale / Participation", kind: "text", required: true },
      { key: "relatedProjectSlug", label: "Related Project Slug (optional)", kind: "text" },
      { key: "relatedProjectTitle", label: "Related Project Title (optional)", kind: "text" },
      { key: "description", label: "Description", kind: "textarea", required: true },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  achievements: {
    id: "achievements",
    title: "Achievements",
    description: "Distinguish formal awards from project event associations.",
    endpoint: "/api/admin/achievements",
    primaryField: "title",
    secondaryField: "organization",
    defaults: {
      slug: "",
      title: "",
      date: "",
      distinction: "",
      organization: "",
      context: "",
      verificationType: "award-entry",
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "date", label: "Date", kind: "text", required: true },
      { key: "distinction", label: "Badge / Distinction", kind: "text", required: true },
      { key: "organization", label: "Organization", kind: "text", required: true },
      { key: "context", label: "Context", kind: "textarea", required: true },
      {
        key: "verificationType",
        label: "Entry Type",
        kind: "select",
        options: [
          { value: "award-entry", label: "Formal Award" },
          { value: "project-association", label: "Project Event Association" },
        ],
      },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
  certifications: {
    id: "certifications",
    title: "Certifications",
    description: "Only record genuine credential IDs and URLs. Media uploads arrive in Phase 5.",
    endpoint: "/api/admin/certifications",
    primaryField: "title",
    secondaryField: "issuer",
    defaults: {
      slug: "",
      title: "",
      issuer: "",
      date: "",
      credentialId: "",
      verificationUrl: "",
      issuerLogoSlug: "",
      order: 0,
      status: "draft",
    },
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "issuer", label: "Issuer", kind: "text", required: true },
      { key: "date", label: "Date", kind: "text", required: true },
      { key: "credentialId", label: "Credential ID (optional)", kind: "text" },
      { key: "verificationUrl", label: "Verification URL (optional https://)", kind: "text" },
      { key: "issuerLogoSlug", label: "Issuer Logo Slug (optional)", kind: "text" },
      ORDER_FIELD,
      STATUS_FIELD,
    ],
  },
};
