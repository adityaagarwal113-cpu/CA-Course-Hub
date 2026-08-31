import React, { useState } from 'react';
import { 
  Image as ImageIcon, 
  Upload, 
  Copy, 
  Check, 
  Trash2, 
  Plus, 
  Search, 
  Folder, 
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { MediaItem, PageView } from '../../types';

interface AdminMediaLibraryProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminMediaLibrary: React.FC<AdminMediaLibraryProps> = ({ onNavigate }) => {
  const [media, setMedia] = useState<MediaItem[]>(() => DataService.getMedia());
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFolder, setNewFolder] = useState<'banners' | 'faculties' | 'updates' | 'resources'>('banners');

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;

    const item = DataService.addMedia({
      title: newTitle || 'Uploaded Image',
      url: newUrl,
      folder: newFolder,
      mimeType: 'image/jpeg'
    });

    setMedia(DataService.getMedia());
    setShowUploadModal(false);
    setNewTitle('');
    setNewUrl('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-900 mb-1">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Digital Asset Library</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Media & Banner Asset Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Store promotional banners, faculty portraits, course thumbnails, and blog cover illustrations.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2 text-xs font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg transition flex items-center gap-1.5 shadow-xs"
        >
          <Upload className="w-4 h-4" />
          <span>Upload / Add Media URL</span>
        </button>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-bold text-slate-900">Add Media Asset</h3>
            <form onSubmit={handleAddMedia} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Asset Title / Name</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. CA Final FR Fastrack Banner"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Folder Category</label>
                <select
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                >
                  <option value="banners">Banners</option>
                  <option value="faculties">Faculties</option>
                  <option value="updates">Updates & Announcements</option>
                  <option value="resources">Study Guides</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image URL (Direct link)</label>
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-lg shadow-xs"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid of Media Assets */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {media.map((item) => (
          <div
            key={item.id}
            id={`admin-media-card-${item.id}`}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between group hover:border-indigo-300 transition"
          >
            <div className="h-36 w-full bg-slate-100 relative overflow-hidden">
              <img
                src={item.url}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform group-hover:scale-105"
              />
              <div className="absolute top-2 left-2 bg-slate-900/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                {item.folder || 'general'}
              </div>
            </div>

            <div className="p-3 text-xs">
              <h4 className="font-bold text-slate-900 truncate" title={item.title}>
                {item.title}
              </h4>
              
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => copyUrl(item.url)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 px-2 py-1 rounded"
                >
                  {copiedUrl === item.url ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-slate-700 p-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
