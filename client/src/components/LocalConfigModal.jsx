import React, { useState, useEffect } from 'react';
import { X, Server, Sparkles, Image, CheckCircle2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const LocalConfigModal = ({ open, onClose }) => {
  const [status, setStatus] = useState(null);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [imagekitPublicKey, setImagekitPublicKey] = useState('');
  const [imagekitPrivateKey, setImagekitPrivateKey] = useState('');
  const [imagekitUrlEndpoint, setImagekitUrlEndpoint] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    api
      .get('/config/status')
      .then(({ data }) => setStatus(data))
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const handleSaveKeys = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      if (geminiApiKey.trim()) payload.geminiApiKey = geminiApiKey.trim();
      if (imagekitPublicKey.trim()) payload.imagekitPublicKey = imagekitPublicKey.trim();
      if (imagekitPrivateKey.trim()) payload.imagekitPrivateKey = imagekitPrivateKey.trim();
      if (imagekitUrlEndpoint.trim()) payload.imagekitUrlEndpoint = imagekitUrlEndpoint.trim();

      const { data } = await api.post('/config/keys', payload);
      setStatus(data);
      setGeminiApiKey('');
      setImagekitPrivateKey('');
      toast.success('Local server .env updated & activated immediately!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update keys.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Local Host Environment & Cloud API Status</h3>
            <p className="text-xs text-slate-400">
              Works 100% offline out-of-the-box, or connect optional Gemini & ImageKit keys.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Active Tier Status */}
          {status && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <Server className="w-4 h-4 text-blue-600" />
                  Persistence Tier
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {status.database?.label}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <Sparkles className="w-4 h-4 text-violet-600" />
                  Generative AI Tier
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {status.ai?.label}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-700">
                  <Image className="w-4 h-4 text-amber-600" />
                  Portrait Studio Tier
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {status.media?.label}
                </span>
              </div>
            </div>
          )}

          {/* Optional Cloud Key Form */}
          <form onSubmit={handleSaveKeys} className="space-y-3.5 pt-2 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700">
              Optional: Connect Cloud API Keys (Saved to <code className="bg-slate-100 px-1.5 py-0.5 rounded">server/.env</code>)
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Google Gemini API Key (<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-600 underline">Google AI Studio</a>)
              </label>
              <input
                type="password"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                placeholder={
                  status?.ai?.geminiConfigured
                    ? '•••••••••••••••• (Configured — paste new key to replace)'
                    : 'AIzaSy... (Leave empty to keep Local Smart NLP Engine)'
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ImageKit Public Key (Optional)
                </label>
                <input
                  type="text"
                  value={imagekitPublicKey}
                  onChange={(e) => setImagekitPublicKey(e.target.value)}
                  placeholder="public_..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ImageKit Private Key (Optional)
                </label>
                <input
                  type="password"
                  value={imagekitPrivateKey}
                  onChange={(e) => setImagekitPrivateKey(e.target.value)}
                  placeholder="private_..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  ImageKit URL Endpoint (Optional)
                </label>
                <input
                  type="text"
                  value={imagekitUrlEndpoint}
                  onChange={(e) => setImagekitUrlEndpoint(e.target.value)}
                  placeholder="https://ik.imagekit.io/your_id"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LocalConfigModal;
