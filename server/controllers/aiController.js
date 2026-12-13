import {
  enhanceProfessionalSummary,
  enhanceJobDescription,
  extractResumeFromText,
  analyzeResumeATS,
} from '../services/aiService.js';
import { createResumeRecord } from '../services/dataStore.js';

export const enhanceProSumController = async (req, res) => {
  try {
    const { userContent } = req.body || {};
    if (!userContent || !String(userContent).trim()) {
      return res.status(400).json({
        message: 'Draft summary content is required before invoking AI Enhance.',
      });
    }
    if (String(userContent).length > 8000) {
      return res.status(400).json({
        message: 'Summary text exceeds maximum allowed length.',
      });
    }

    const result = await enhanceProfessionalSummary(String(userContent).trim());
    return res.status(200).json(result);
  } catch (err) {
    console.error('[AI] Enhance summary error:', err);
    return res.status(502).json({
      message: 'Upstream AI enhancement failed. Your draft is preserved.',
    });
  }
};

export const enhanceJobDescController = async (req, res) => {
  try {
    const { userContent, position, company } = req.body || {};
    if (!userContent || !String(userContent).trim()) {
      return res.status(400).json({
        message: 'Work experience description is required before invoking AI Enhance.',
      });
    }
    if (String(userContent).length > 10000) {
      return res.status(400).json({
        message: 'Description text exceeds maximum allowed length.',
      });
    }

    const result = await enhanceJobDescription(String(userContent).trim(), {
      position,
      company,
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error('[AI] Enhance job desc error:', err);
    return res.status(502).json({
      message: 'Upstream AI enhancement failed. Your draft is preserved.',
    });
  }
};

export const uploadResumeController = async (req, res) => {
  try {
    const { resumeText, title } = req.body || {};
    if (!resumeText || !String(resumeText).trim()) {
      return res.status(400).json({
        message: 'Extracted PDF text cannot be empty.',
      });
    }

    const { extractedData, provider } = await extractResumeFromText(
      String(resumeText).trim()
    );

    const inferredTitle =
      title?.trim() ||
      (extractedData?.personal_info?.full_name
        ? `${extractedData.personal_info.full_name} — Imported Resume`
        : 'Imported PDF Resume');

    const created = await createResumeRecord(req.userId, {
      ...extractedData,
      title: inferredTitle,
    });

    return res.status(200).json({
      message: 'Legacy PDF resume parsed and imported successfully.',
      resumeId: created._id,
      resume: created,
      provider,
    });
  } catch (err) {
    console.error('[AI] Upload resume parse error:', err);
    return res.status(502).json({
      message: 'Failed to parse resume text. Please try again.',
    });
  }
};

export const analyzeATSController = async (req, res) => {
  try {
    const { resumeData, jobDescription } = req.body || {};
    if (!resumeData || typeof resumeData !== 'object') {
      return res.status(400).json({
        message: 'Valid resumeData object is required for ATS analysis.',
      });
    }

    const analysis = analyzeResumeATS(resumeData, String(jobDescription || ''));
    return res.status(200).json({ analysis });
  } catch (err) {
    console.error('[AI] ATS analysis error:', err);
    return res.status(500).json({
      message: 'Failed to compute ATS compatibility score.',
    });
  }
};
