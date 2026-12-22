import path from 'path';
import SectionContent from '../models/SectionContent.js';
import { catchAsync, AppError } from '../middleware/errorHandler.js';
import { getFileUrl, deleteFile } from '../middleware/upload.js';

const parseJsonField = (raw, fallback) => {
  if (raw === undefined) return fallback;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed);
    } catch {
      return fallback;
    }
  }
  return raw;
};

const removeOldSectionFile = (imageUrl) => {
  if (!imageUrl || !imageUrl.includes('/uploads/sections/')) return;
  const filename = path.basename(imageUrl.split('?')[0]);
  if (!filename) return;
  try {
    deleteFile(path.join('./uploads/sections', filename));
  } catch {
    // Non-fatal cleanup
  }
};

// Public: Get structured content for a section ('brand' | 'story')
export const getSectionContent = catchAsync(async (req, res, next) => {
  const { key } = req.params;
  const content = await SectionContent.findOne({ sectionKey: key }).select('-updatedBy');

  if (!content) {
    return next(new AppError(`Content for section "${key}" not found`, 404));
  }

  res.status(200).json({
    success: true,
    data: content,
  });
});

// Admin: Upsert structured content for a section ('brand' | 'story')
export const updateSectionContent = catchAsync(async (req, res) => {
  const { key } = req.params;

  let content = await SectionContent.findOne({ sectionKey: key });
  if (!content) {
    content = new SectionContent({ sectionKey: key });
  }

  if (req.file) {
    removeOldSectionFile(content.imageUrl);
    content.imageUrl = getFileUrl(req, req.file.filename, 'sections');
  } else if (typeof req.body.imageUrl === 'string' && req.body.imageUrl.trim()) {
    const nextUrl = req.body.imageUrl.trim();
    if (nextUrl !== content.imageUrl) {
      removeOldSectionFile(content.imageUrl);
      content.imageUrl = nextUrl;
    }
  }

  if (typeof req.body.eyebrow === 'string') content.eyebrow = req.body.eyebrow.trim();
  if (typeof req.body.heading === 'string') content.heading = req.body.heading.trim();
  if (typeof req.body.subheading === 'string') content.subheading = req.body.subheading.trim();
  if (typeof req.body.imageAlt === 'string') content.imageAlt = req.body.imageAlt.trim();

  const paragraphs = parseJsonField(req.body.paragraphs, undefined);
  if (Array.isArray(paragraphs)) {
    content.paragraphs = paragraphs.map((p) => String(p).trim()).filter(Boolean);
  }

  const badges = parseJsonField(req.body.badges, undefined);
  if (Array.isArray(badges)) {
    content.badges = badges.filter((b) => b && b.label);
  }

  const stat = parseJsonField(req.body.stat, undefined);
  if (stat && typeof stat === 'object') {
    content.stat = {
      value: String(stat.value || '').trim(),
      label: String(stat.label || '').trim(),
    };
  }

  const storyPoints = parseJsonField(req.body.storyPoints, undefined);
  if (Array.isArray(storyPoints)) {
    content.storyPoints = storyPoints.map((pt, idx) => ({
      icon: pt.icon || 'Heart',
      title: String(pt.title || '').trim(),
      description: String(pt.description || '').trim(),
      order: typeof pt.order === 'number' ? pt.order : idx,
    }));
  }

  const timeline = parseJsonField(req.body.timeline, undefined);
  if (Array.isArray(timeline)) {
    content.timeline = timeline.map((item, idx) => ({
      year: String(item.year || '').trim(),
      title: String(item.title || '').trim(),
      detail: String(item.detail || '').trim(),
      order: typeof item.order === 'number' ? item.order : idx,
    }));
  }

  content.updatedBy = req.admin?._id;
  await content.save();

  res.status(200).json({
    success: true,
    message: 'Section content updated successfully',
    data: content,
  });
});
