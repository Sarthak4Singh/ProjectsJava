import mongoose from 'mongoose';

const ExperienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: '' },
    position: { type: String, default: '' },
    start_date: { type: String, default: '' },
    end_date: { type: String, default: '' },
    description: { type: String, default: '' },
    is_current: { type: Boolean, default: false },
  },
  { _id: true }
);

const ProjectSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    type: { type: String, default: '' },
    link: { type: String, default: '' },
    description: { type: String, default: '' },
  },
  { _id: true }
);

const EducationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: '' },
    degree: { type: String, default: '' },
    field: { type: String, default: '' },
    graduation_date: { type: String, default: '' },
    gpa: { type: String, default: '' },
  },
  { _id: true }
);

const ResumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'Untitled Resume',
      trim: true,
    },
    public: {
      type: Boolean,
      default: false,
    },
    template: {
      type: String,
      enum: ['classic', 'modern', 'minimal'],
      default: 'classic',
    },
    accent_color: {
      type: String,
      default: '#3B82F6',
    },
    professional_summary: {
      type: String,
      default: '',
    },
    skills: {
      type: [String],
      default: [],
    },
    personal_info: {
      image: { type: String, default: '' },
      full_name: { type: String, default: '' },
      profession: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    experience: {
      type: [ExperienceSchema],
      default: [],
    },
    project: {
      type: [ProjectSchema],
      default: [],
    },
    education: {
      type: [EducationSchema],
      default: [],
    },
  },
  { timestamps: true, minimize: false }
);

const Resume = mongoose.models.Resume || mongoose.model('Resume', ResumeSchema);
export default Resume;
