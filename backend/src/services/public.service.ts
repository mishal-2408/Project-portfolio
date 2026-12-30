import { Types } from "mongoose";
import {
  AchievementModel,
  CertificationModel,
  EducationModel,
  ExperienceModel,
  HackathonModel,
  MediaModel,
  ProfileModel,
  ProjectModel,
  ResumeModel,
  SettingModel,
  SkillModel,
} from "../models/index.js";

export interface PublicMediaView {
  id: string;
  url: string;
  mimeType: string;
  alt: string;
  caption: string;
}

async function getPublicMediaMap(
  ids: Array<Types.ObjectId | null | undefined>,
): Promise<Map<string, PublicMediaView>> {
  const validIds = ids.filter((id): id is Types.ObjectId => id instanceof Types.ObjectId);
  if (validIds.length === 0) return new Map();

  const docs = await MediaModel.find({
    _id: { $in: validIds },
    visibility: "public",
  })
    .select({ _id: 1, mimeType: 1, altText: 1, caption: 1 })
    .lean();

  const map = new Map<string, PublicMediaView>();
  for (const doc of docs) {
    const id = doc._id.toString();
    map.set(id, {
      id,
      url: `/media/${id}`,
      mimeType: doc.mimeType,
      alt: doc.altText ?? "",
      caption: doc.caption ?? "",
    });
  }
  return map;
}

export async function getPublicSettings() {
  const settings = await SettingModel.findOne({
    key: "primary",
    status: "published",
  }).lean();

  if (!settings) return null;

  const socialLinks = (settings.socialLinks ?? [])
    .filter((link) => link.status === "published")
    .sort((a, b) => a.order - b.order)
    .map((link) => ({
      id: link.id,
      label: link.label,
      href: link.href,
      icon: link.icon,
      handle: link.handle,
    }));

  return {
    siteTitle: settings.siteTitle,
    siteDescription: settings.siteDescription,
    theme: settings.theme ?? "midnight",
    socialLinks,
  };
}

export async function getPublicProfile() {
  const [profile, settings] = await Promise.all([
    ProfileModel.findOne({ key: "primary", status: "published" }).lean(),
    getPublicSettings(),
  ]);

  if (!profile) return null;

  const mediaMap = await getPublicMediaMap([profile.photoMediaId]);
  const photo = profile.photoMediaId
    ? (mediaMap.get(profile.photoMediaId.toString()) ?? null)
    : null;

  return {
    name: profile.name,
    headline: profile.headline,
    tagline: profile.tagline,
    location: profile.location,
    email: profile.email,
    bio: profile.bio,
    socials: settings?.socialLinks ?? [],
    hasUploadedPhoto: photo !== null,
    photo,
  };
}

export async function getPublicSkills() {
  const skills = await SkillModel.find({ status: "published" })
    .sort({ categoryOrder: 1, order: 1, name: 1 })
    .lean();

  const grouped = new Map<
    string,
    {
      id: string;
      title: string;
      description: string;
      order: number;
      items: Array<{
        id: string;
        name: string;
        iconSlug?: string;
        fallbackIcon?: string;
        labelNote?: string;
      }>;
    }
  >();

  for (const skill of skills) {
    let category = grouped.get(skill.categoryKey);
    if (!category) {
      category = {
        id: skill.categoryKey,
        title: skill.categoryTitle,
        description: skill.categoryDescription,
        order: skill.categoryOrder,
        items: [],
      };
      grouped.set(skill.categoryKey, category);
    }

    category.items.push({
      id: skill._id.toString(),
      name: skill.name,
      ...(skill.iconSlug ? { iconSlug: skill.iconSlug } : {}),
      ...(skill.fallbackIcon ? { fallbackIcon: skill.fallbackIcon } : {}),
      ...(skill.labelNote ? { labelNote: skill.labelNote } : {}),
    });
  }

  return Array.from(grouped.values())
    .sort((a, b) => a.order - b.order)
    .map(({ order: _order, ...rest }) => rest);
}

function mapProjectDoc(
  doc: Awaited<ReturnType<typeof ProjectModel.findOne>> & {
    _id: Types.ObjectId;
    slug: string;
    title: string;
    subtitle: string;
    eventContext?: string | null;
    summary: string;
    problem: string;
    solution: string;
    features: string[];
    contribution: string;
    projectStatus: string;
    statusTone: "sky" | "amber" | "muted";
    disclaimer?: string | null;
    liveUrl?: string | null;
    repoUrl?: string | null;
    techStack: Array<{
      name: string;
      iconSlug?: string | null;
      fallbackIcon?: string | null;
      labelNote?: string | null;
    }>;
    architecture: Array<{ layer: string; label: string; detail: string }>;
    thumbnailMediaId?: Types.ObjectId | null;
    screenshotMediaIds?: Types.ObjectId[];
  },
  mediaMap: Map<string, PublicMediaView>,
) {
  const thumbnail = doc.thumbnailMediaId
    ? (mediaMap.get(doc.thumbnailMediaId.toString()) ?? null)
    : null;
  const screenshots = (doc.screenshotMediaIds ?? [])
    .map((id) => mediaMap.get(id.toString()))
    .filter((item): item is PublicMediaView => Boolean(item));

  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle,
    ...(doc.eventContext ? { eventContext: doc.eventContext } : {}),
    summary: doc.summary,
    problem: doc.problem,
    solution: doc.solution,
    features: doc.features ?? [],
    contribution: doc.contribution,
    status: doc.projectStatus,
    statusTone: doc.statusTone,
    ...(doc.disclaimer ? { disclaimer: doc.disclaimer } : {}),
    ...(doc.liveUrl ? { liveUrl: doc.liveUrl } : {}),
    ...(doc.repoUrl ? { repoUrl: doc.repoUrl } : {}),
    techStack: (doc.techStack ?? []).map((tech) => ({
      name: tech.name,
      ...(tech.iconSlug ? { iconSlug: tech.iconSlug } : {}),
      ...(tech.fallbackIcon ? { fallbackIcon: tech.fallbackIcon } : {}),
      ...(tech.labelNote ? { labelNote: tech.labelNote } : {}),
    })),
    architecture: (doc.architecture ?? []).map((node) => ({
      layer: node.layer,
      label: node.label,
      detail: node.detail,
    })),
    thumbnail,
    screenshots,
    hasUploadedMedia: thumbnail !== null || screenshots.length > 0,
  };
}

export async function getPublicProjects() {
  const projects = await ProjectModel.find({ status: "published" })
    .sort({ order: 1, title: 1 })
    .lean();

  const mediaIds = projects.flatMap((p) => [
    p.thumbnailMediaId,
    ...(p.screenshotMediaIds ?? []),
  ]);
  const mediaMap = await getPublicMediaMap(mediaIds);

  return projects.map((project) =>
    mapProjectDoc(project as Parameters<typeof mapProjectDoc>[0], mediaMap),
  );
}

export async function getPublicProjectBySlug(slug: string) {
  const project = await ProjectModel.findOne({
    slug,
    status: "published",
  }).lean();

  if (!project) return null;

  const mediaIds = [
    project.thumbnailMediaId,
    ...(project.screenshotMediaIds ?? []),
  ];
  const mediaMap = await getPublicMediaMap(mediaIds);

  return mapProjectDoc(project as Parameters<typeof mapProjectDoc>[0], mediaMap);
}

export async function getPublicExperience() {
  const items = await ExperienceModel.find({ status: "published" })
    .sort({ order: 1 })
    .lean();

  return items.map((item) => ({
    id: item.slug,
    role: item.role,
    company: item.company,
    location: item.location,
    period: item.period,
    duration: item.duration,
    highlights: item.highlights ?? [],
  }));
}

export async function getPublicEducation() {
  const items = await EducationModel.find({ status: "published" })
    .sort({ order: 1 })
    .lean();

  return items.map((item) => ({
    id: item.slug,
    institution: item.institution,
    program: item.program,
    location: item.location,
    period: item.period,
    // Strictly omit academic score unless owner explicitly toggled showScore === true.
    ...(item.showScore === true && item.score ? { score: item.score } : {}),
    ...(item.note ? { note: item.note } : {}),
  }));
}

export async function getPublicHackathons() {
  const items = await HackathonModel.find({ status: "published" })
    .sort({ order: 1 })
    .lean();

  const mediaMap = await getPublicMediaMap(
    items.flatMap((h) => h.galleryMediaIds ?? []),
  );

  return items.map((item) => ({
    id: item.slug,
    event: item.event,
    date: item.date,
    organizer: item.organizer,
    result: item.result,
    scaleNote: item.scaleNote,
    ...(item.relatedProjectSlug ? { relatedProjectSlug: item.relatedProjectSlug } : {}),
    ...(item.relatedProjectTitle ? { relatedProjectTitle: item.relatedProjectTitle } : {}),
    description: item.description,
    gallery: (item.galleryMediaIds ?? [])
      .map((id) => mediaMap.get(id.toString()))
      .filter((m): m is PublicMediaView => Boolean(m))
      .map((m) => ({
        id: m.id,
        src: m.url,
        alt: m.alt,
        caption: m.caption,
      })),
  }));
}

export async function getPublicAchievements() {
  const items = await AchievementModel.find({ status: "published" })
    .sort({ order: 1 })
    .lean();

  const mediaMap = await getPublicMediaMap(
    items.flatMap((a) => a.mediaIds ?? []),
  );

  return items.map((item) => {
    const media = (item.mediaIds ?? [])
      .map((id) => mediaMap.get(id.toString()))
      .filter((m): m is PublicMediaView => Boolean(m));

    return {
      id: item.slug,
      title: item.title,
      date: item.date,
      distinction: item.distinction,
      organization: item.organization,
      context: item.context,
      verificationType: item.verificationType,
      media,
      hasUploadedMedia: media.length > 0,
    };
  });
}

export async function getPublicCertifications() {
  const items = await CertificationModel.find({ status: "published" })
    .sort({ order: 1 })
    .lean();

  const mediaMap = await getPublicMediaMap(items.map((c) => c.mediaId));

  return items.map((item) => {
    const media = item.mediaId ? (mediaMap.get(item.mediaId.toString()) ?? null) : null;
    return {
      id: item.slug,
      title: item.title,
      issuer: item.issuer,
      date: item.date,
      ...(item.credentialId ? { credentialId: item.credentialId } : {}),
      ...(item.verificationUrl ? { verificationUrl: item.verificationUrl } : {}),
      ...(item.issuerLogoSlug ? { issuerLogoSlug: item.issuerLogoSlug } : {}),
      media,
      hasUploadedMedia: media !== null,
    };
  });
}

export async function getPublicResume() {
  const resume = await ResumeModel.findOne({
    key: "primary",
    status: "published",
    isApprovedPublic: true,
  }).lean();

  if (!resume || !resume.mediaId) {
    return { available: false as const, resume: null };
  }

  const mediaMap = await getPublicMediaMap([resume.mediaId]);
  const media = mediaMap.get(resume.mediaId.toString()) ?? null;

  if (!media) {
    return { available: false as const, resume: null };
  }

  return {
    available: true as const,
    resume: {
      label: resume.label,
      url: media.url,
      mimeType: media.mimeType,
      updatedNote: resume.updatedNote ?? "",
    },
  };
}
