import { useState, useEffect, useCallback } from 'react';
import { Loader2, Save, Lock, Globe, AlertCircle } from 'lucide-react';
import {
  fetchAdminSettings,
  updateAdminSettings,
  updateAdminProfile,
  updateAdminPassword,
} from '../../utils/api';

export default function SettingsManager({ admin, onToast }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [siteForm, setSiteForm] = useState({
    restaurantName: 'FATCOOK',
    tagline: '',
    description: '',
    metaTitle: '',
    metaDescription: '',
    instagram: '',
    facebook: '',
    maintenanceEnabled: false,
    maintenanceMessage: '',
  });
  const [savingSite, setSavingSite] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPass, setSavingPass] = useState(false);

  const notify = useCallback(
    (msg, type = 'success') => {
      if (typeof onToast === 'function') onToast(msg, type);
    },
    [onToast]
  );

  useEffect(() => {
    let active = true;
    fetchAdminSettings()
      .then((res) => {
        if (!active) return;
        const d = res?.data;
        if (d) {
          setSiteForm({
            restaurantName: d.restaurantName || 'FATCOOK',
            tagline: d.tagline || '',
            description: d.description || '',
            metaTitle: d.seo?.metaTitle || '',
            metaDescription: d.seo?.metaDescription || '',
            instagram: d.socialLinks?.instagram || '',
            facebook: d.socialLinks?.facebook || '',
            maintenanceEnabled: Boolean(d.maintenanceMode?.enabled),
            maintenanceMessage: d.maintenanceMode?.message || '',
          });
        }
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Failed to load settings');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleSaveSite = async (e) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      await updateAdminSettings({
        restaurantName: siteForm.restaurantName.trim(),
        tagline: siteForm.tagline.trim(),
        description: siteForm.description.trim(),
        seo: {
          metaTitle: siteForm.metaTitle.trim(),
          metaDescription: siteForm.metaDescription.trim(),
        },
        socialLinks: {
          instagram: siteForm.instagram.trim(),
          facebook: siteForm.facebook.trim(),
        },
        maintenanceMode: {
          enabled: siteForm.maintenanceEnabled,
          message: siteForm.maintenanceMessage.trim(),
        },
      });
      notify('Website & SEO settings saved');
    } catch (err) {
      notify(err?.message || 'Failed to save settings', 'error');
    } finally {
      setSavingSite(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateAdminProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
      });
      notify('Admin profile updated');
    } catch (err) {
      notify(err?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      return notify('New passwords do not match', 'error');
    }
    setSavingPass(true);
    try {
      await updateAdminPassword(passForm);
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      notify('Password updated successfully');
    } catch (err) {
      notify(err?.message || 'Failed to update password', 'error');
    } finally {
      setSavingPass(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-card border border-white/10 rounded-lg py-16 flex flex-col items-center">
        <Loader2 className="w-8 h-8 text-fatcook-yellow animate-spin mb-3" />
        <p className="text-body-sm text-logo-white/60">Loading settings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-card border border-red-500/30 rounded-lg py-12 px-6 text-center">
        <AlertCircle className="w-9 h-9 text-fatcook-magenta mx-auto mb-3" />
        <p className="text-body-sm text-logo-white/80 mb-4">{error}</p>
        <button
          type="button"
          onClick={() => { setLoading(true); setReloadKey((k) => k + 1); }}
          className="px-5 py-2 bg-fatcook-yellow text-midnight-black font-semibold text-body-sm cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Website & SEO Settings */}
      <form onSubmit={handleSaveSite} className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-fatcook-yellow" />
            <h3 className="text-heading-md font-bold text-logo-white">Branding, Social &amp; SEO</h3>
          </div>
          <button
            type="submit"
            disabled={savingSite}
            className="inline-flex items-center gap-2 px-5 py-2 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold hover:bg-logo-white cursor-pointer"
          >
            {savingSite ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Website Settings
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Restaurant Name</label>
            <input type="text" value={siteForm.restaurantName} onChange={(e) => setSiteForm((p) => ({ ...p, restaurantName: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Tagline</label>
            <input type="text" value={siteForm.tagline} onChange={(e) => setSiteForm((p) => ({ ...p, tagline: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
        </div>

        <div>
          <label className="block text-caption text-logo-white/70 mb-1">Short Description</label>
          <textarea rows={2} value={siteForm.description} onChange={(e) => setSiteForm((p) => ({ ...p, description: e.target.value }))} className="input-field !py-2.5 !text-body-sm resize-none" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Instagram URL</label>
            <input type="url" value={siteForm.instagram} onChange={(e) => setSiteForm((p) => ({ ...p, instagram: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Facebook URL</label>
            <input type="url" value={siteForm.facebook} onChange={(e) => setSiteForm((p) => ({ ...p, facebook: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">SEO Meta Title</label>
            <input type="text" value={siteForm.metaTitle} onChange={(e) => setSiteForm((p) => ({ ...p, metaTitle: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">SEO Meta Description</label>
            <input type="text" value={siteForm.metaDescription} onChange={(e) => setSiteForm((p) => ({ ...p, metaDescription: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
        </div>
      </form>

      {/* Admin Profile & Password */}
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveProfile} className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
          <h3 className="text-heading-md font-bold text-logo-white">Admin Profile</h3>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Name</label>
            <input type="text" required value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
          <div>
            <label className="block text-caption text-logo-white/70 mb-1">Email</label>
            <input type="email" required value={profileForm.email} onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))} className="input-field !py-2.5 !text-body-sm" />
          </div>
          <button type="submit" disabled={savingProfile} className="inline-flex items-center gap-2 px-5 py-2.5 bg-fatcook-yellow text-midnight-black text-body-sm font-semibold cursor-pointer">
            {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Profile
          </button>
        </form>

        <form onSubmit={handleSavePassword} className="bg-card border border-white/10 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-fatcook-magenta" />
            <h3 className="text-heading-md font-bold text-logo-white">Change Password</h3>
          </div>
          <input type="password" required value={passForm.currentPassword} onChange={(e) => setPassForm((p) => ({ ...p, currentPassword: e.target.value }))} placeholder="Current password" className="input-field !py-2.5 !text-body-sm" />
          <input type="password" required minLength={6} value={passForm.newPassword} onChange={(e) => setPassForm((p) => ({ ...p, newPassword: e.target.value }))} placeholder="New password (min 6 chars)" className="input-field !py-2.5 !text-body-sm" />
          <input type="password" required minLength={6} value={passForm.confirmPassword} onChange={(e) => setPassForm((p) => ({ ...p, confirmPassword: e.target.value }))} placeholder="Confirm new password" className="input-field !py-2.5 !text-body-sm" />
          <button type="submit" disabled={savingPass} className="inline-flex items-center gap-2 px-5 py-2.5 bg-fatcook-magenta text-logo-white text-body-sm font-semibold cursor-pointer">
            {savingPass && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
