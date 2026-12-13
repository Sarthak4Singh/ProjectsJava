import React, { useRef } from 'react';
import {
  Camera,
  Sparkles,
  Trash2,
  User,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Globe,
  Wand2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  processLocalPortraitFile,
  createDemoPortraitFile,
} from '../../utils/localPortraitStudio';

const PersonalInfoForm = ({
  data = {},
  onChange,
  removeBackground,
  setRemoveBackground,
  onSelectPortraitFile,
  rawPortraitFile,
}) => {
  const fileInputRef = useRef(null);

  const handleField = (field, value) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  const applyFileSelection = async (file, bgRemoveFlag) => {
    if (!file) return;
    try {
      const { processedFile, previewUrl } = await processLocalPortraitFile(
        file,
        bgRemoveFlag
      );
      onSelectPortraitFile(file, processedFile);
      onChange({
        ...data,
        image: previewUrl,
      });
    } catch (err) {
      toast.error(err.message || 'Could not process image.');
    }
  };

  const handleUploadChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await applyFileSelection(file, removeBackground);
    toast.success(
      removeBackground
        ? 'Portrait loaded with AI Background Removal preview!'
        : 'Portrait loaded! Click Save to persist.'
    );
  };

  const handleToggleBgRemove = async (checked) => {
    setRemoveBackground(checked);
    if (rawPortraitFile) {
      await applyFileSelection(rawPortraitFile, checked);
      toast.success(
        checked ? 'Background stripped in live studio preview!' : 'Original background restored.'
      );
    }
  };

  const handleTryDemoPortrait = async () => {
    const sampleFile = await createDemoPortraitFile();
    await applyFileSelection(sampleFile, removeBackground);
    toast.success('Sample casual headshot loaded — toggle "Remove Background" to test!');
  };

  const handleRemoveImage = () => {
    onSelectPortraitFile(null, null);
    onChange({ ...data, image: '' });
  };

  const fields = [
    { key: 'full_name', label: 'Full Name', placeholder: 'e.g., Sarthak Singh', icon: User, type: 'text' },
    {
      key: 'profession',
      label: 'Target Role / Profession',
      placeholder: 'e.g., Full Stack Software Engineer',
      icon: Briefcase,
      type: 'text',
    },
    { key: 'email', label: 'Email Address', placeholder: 'e.g., sarthak@glbitm.ac.in', icon: Mail, type: 'email' },
    { key: 'phone', label: 'Phone Number', placeholder: 'e.g., +91 98765 43210', icon: Phone, type: 'tel' },
    {
      key: 'location',
      label: 'Location (City, State)',
      placeholder: 'e.g., Greater Noida, Uttar Pradesh',
      icon: MapPin,
      type: 'text',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn Profile URL',
      placeholder: 'linkedin.com/in/your-handle',
      icon: Linkedin,
      type: 'text',
    },
    {
      key: 'website',
      label: 'GitHub / Portfolio URL',
      placeholder: 'github.com/your-username',
      icon: Globe,
      type: 'text',
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-slate-900">Personal Information & Portrait Studio</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Add contact links and an optional studio-cropped headshot with one-click AI background removal.
        </p>
      </div>

      {/* Portrait Studio Card */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div
          className="w-20 h-20 rounded-full shrink-0 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative"
          style={{
            backgroundImage: data.image
              ? 'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)'
              : 'none',
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
          }}
        >
          {data.image ? (
            <img src={data.image} alt="Portrait" className="w-full h-full object-cover" />
          ) : (
            <User className="w-8 h-8 text-slate-400" />
          )}
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleUploadChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
            >
              <Camera className="w-3.5 h-3.5" />
              Upload Portrait
            </button>

            <button
              type="button"
              onClick={handleTryDemoPortrait}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium transition"
              title="Generate a casual portrait with colored background to test AI BG removal"
            >
              <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
              Sample Photo
            </button>

            {data.image && (
              <button
                type="button"
                onClick={handleRemoveImage}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-medium transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={removeBackground}
              onChange={(e) => handleToggleBgRemove(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
            />
            <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              AI Remove Background & Face-Center Crop (300×300)
            </span>
          </label>
        </div>
      </div>

      {/* Contact Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {fields.map(({ key, label, placeholder, icon: Icon, type }, index) => (
          <div
            key={key}
            className={index === fields.length - 1 ? 'sm:col-span-2' : ''}
          >
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {label}
            </label>
            <div className="relative">
              <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={type}
                value={data[key] || ''}
                onChange={(e) => handleField(key, e.target.value)}
                placeholder={placeholder}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PersonalInfoForm;
