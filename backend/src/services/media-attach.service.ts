import { Types } from "mongoose";
import {
  AchievementModel,
  CertificationModel,
  HackathonModel,
  ProfileModel,
  ProjectModel,
  ResumeModel,
} from "../models/index.js";
import type { AttachTarget } from "../validators/media-contact.validators.js";

export async function attachMediaToTarget(
  mediaId: Types.ObjectId,
  targetType: AttachTarget,
  targetId?: string,
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  switch (targetType) {
    case "profile-photo": {
      await ProfileModel.findOneAndUpdate(
        { key: "primary" },
        { $set: { photoMediaId: mediaId } },
      );
      return { ok: true };
    }
    case "resume-pdf": {
      await ResumeModel.findOneAndUpdate(
        { key: "primary" },
        { $set: { mediaId } },
      );
      return { ok: true };
    }
    case "project-thumbnail": {
      if (!targetId) return { ok: false, status: 400, message: "Select a project." };
      const res = await ProjectModel.findByIdAndUpdate(targetId, {
        $set: { thumbnailMediaId: mediaId },
      });
      if (!res) return { ok: false, status: 404, message: "Target project not found." };
      return { ok: true };
    }
    case "project-screenshot": {
      if (!targetId) return { ok: false, status: 400, message: "Select a project." };
      const res = await ProjectModel.findByIdAndUpdate(targetId, {
        $addToSet: { screenshotMediaIds: mediaId },
      });
      if (!res) return { ok: false, status: 404, message: "Target project not found." };
      return { ok: true };
    }
    case "hackathon-gallery": {
      if (!targetId) return { ok: false, status: 400, message: "Select a hackathon." };
      const res = await HackathonModel.findByIdAndUpdate(targetId, {
        $addToSet: { galleryMediaIds: mediaId },
      });
      if (!res) return { ok: false, status: 404, message: "Target hackathon not found." };
      return { ok: true };
    }
    case "achievement-media": {
      if (!targetId) return { ok: false, status: 400, message: "Select an achievement." };
      const res = await AchievementModel.findByIdAndUpdate(targetId, {
        $addToSet: { mediaIds: mediaId },
      });
      if (!res) return { ok: false, status: 404, message: "Target achievement not found." };
      return { ok: true };
    }
    case "certification-media": {
      if (!targetId) return { ok: false, status: 400, message: "Select a certification." };
      const res = await CertificationModel.findByIdAndUpdate(targetId, {
        $set: { mediaId },
      });
      if (!res) return { ok: false, status: 404, message: "Target certification not found." };
      return { ok: true };
    }
  }
}

export async function detachMediaReferences(mediaId: Types.ObjectId): Promise<void> {
  await Promise.all([
    ProfileModel.updateMany({ photoMediaId: mediaId }, { $set: { photoMediaId: null } }),
    ProjectModel.updateMany(
      { thumbnailMediaId: mediaId },
      { $set: { thumbnailMediaId: null } },
    ),
    ProjectModel.updateMany(
      { screenshotMediaIds: mediaId },
      { $pull: { screenshotMediaIds: mediaId } },
    ),
    HackathonModel.updateMany(
      { galleryMediaIds: mediaId },
      { $pull: { galleryMediaIds: mediaId } },
    ),
    AchievementModel.updateMany(
      { mediaIds: mediaId },
      { $pull: { mediaIds: mediaId } },
    ),
    CertificationModel.updateMany({ mediaId }, { $set: { mediaId: null } }),
    ResumeModel.updateMany(
      { mediaId },
      { $set: { mediaId: null, isApprovedPublic: false, status: "draft" } },
    ),
  ]);
}
