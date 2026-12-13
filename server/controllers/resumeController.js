import {
  createResumeRecord,
  getResumeByOwner,
  getPublicResumeById,
  updateResumeByOwner,
  deleteResumeByOwner,
} from '../services/dataStore.js';
import { processPortraitUpload } from '../services/imageService.js';

export const createResume = async (req, res) => {
  try {
    const { title, template, accent_color, ...rest } = req.body || {};
    const resume = await createResumeRecord(req.userId, {
      title: title?.trim() || 'Untitled Resume',
      template: template || 'classic',
      accent_color: accent_color || '#3B82F6',
      ...rest,
    });

    return res.status(201).json({
      message: 'Resume created successfully.',
      resume,
    });
  } catch (err) {
    console.error('[Resume] Create error:', err);
    return res.status(500).json({ message: 'Failed to create resume.' });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await getResumeByOwner(resumeId, req.userId);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found.' });
    }
    return res.status(200).json({ resume });
  } catch (err) {
    console.error('[Resume] Get error:', err);
    return res.status(500).json({ message: 'Failed to retrieve resume.' });
  }
};

export const getPublicResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const resume = await getPublicResumeById(resumeId);
    if (!resume) {
      return res.status(404).json({
        message: 'Resume not found or public sharing is disabled.',
      });
    }
    return res.status(200).json({ resume });
  } catch (err) {
    console.error('[Resume] Public view error:', err);
    return res.status(500).json({ message: 'Failed to retrieve public resume.' });
  }
};

export const updateResume = async (req, res) => {
  try {
    let { resumeId, resumeData, removeBackground } = req.body || {};

    let parsedData = {};
    if (typeof resumeData === 'string') {
      try {
        parsedData = JSON.parse(resumeData);
      } catch {
        return res.status(400).json({ message: 'Invalid resumeData JSON payload.' });
      }
    } else if (resumeData && typeof resumeData === 'object') {
      parsedData = { ...resumeData };
    } else if (req.body && typeof req.body === 'object') {
      parsedData = { ...req.body };
    }

    resumeId = resumeId || parsedData._id;
    if (!resumeId) {
      return res.status(400).json({ message: 'resumeId is required.' });
    }

    // Verify ownership prior to media upload (prevents cross-tenant abuse)
    const existing = await getResumeByOwner(resumeId, req.userId);
    if (!existing) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    let imageProvider = null;
    if (req.file) {
      const shouldRemoveBg =
        removeBackground === true ||
        removeBackground === 'true' ||
        removeBackground === 'yes';

      const uploadResult = await processPortraitUpload(req.file, shouldRemoveBg);
      if (uploadResult?.url) {
        parsedData.personal_info = {
          ...(existing.personal_info || {}),
          ...(parsedData.personal_info || {}),
          image: uploadResult.url,
        };
        imageProvider = uploadResult.provider;
      }
    }

    const updated = await updateResumeByOwner(resumeId, req.userId, parsedData);
    if (!updated) {
      return res.status(404).json({ message: 'Resume not found.' });
    }

    return res.status(200).json({
      message: 'Resume saved successfully.',
      resume: updated,
      ...(imageProvider ? { imageProvider } : {}),
    });
  } catch (err) {
    console.error('[Resume] Update error:', err);
    return res.status(500).json({ message: 'Failed to save resume updates.' });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const deleted = await deleteResumeByOwner(resumeId, req.userId);
    if (!deleted) {
      return res.status(404).json({ message: 'Resume not found.' });
    }
    return res.status(200).json({ message: 'Resume deleted successfully.' });
  } catch (err) {
    console.error('[Resume] Delete error:', err);
    return res.status(500).json({ message: 'Failed to delete resume.' });
  }
};
