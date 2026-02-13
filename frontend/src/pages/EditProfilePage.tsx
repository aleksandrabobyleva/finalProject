import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import { useCurrentUser } from "../hooks/userHooks";
import { updateProfile } from "../api/profileApi";

export default function EditProfilePage() {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const { user, refetch } = useCurrentUser();

  const [newUsername, setNewUsername] = useState("");
  const [website, setWebsite] = useState("");
  const [bio, setBio] = useState("");

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>("");

  const bioLimit = 150;

  useEffect(() => {
    if (!user) return;
    setNewUsername(user.username ?? "");
    setWebsite(user.bio_website ?? "");
    setBio(user.bio ?? "");
    setPhotoPreview(user.profile_image ?? "");
  }, [user]);

  const bioCount = useMemo(() => bio.length, [bio]);

  const onPickPhoto = () => fileRef.current?.click();

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0] ?? null;
    setPhotoFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const onSave = async () => {
    if (!user) return;

    setSaving(true);
    setError("");

    try {
      const trimmedUsername = newUsername.trim();
      const trimmedWebsite = website.trim();
      const trimmedBio = bio.slice(0, bioLimit);

      if (!trimmedUsername) {
        setError("Username is required.");
        setSaving(false);
        return;
      }

      await updateProfile({
        username: user.username,
        newUsername: trimmedUsername,
        website: trimmedWebsite,
        bio: trimmedBio,
        photo: photoFile,
      });

      if (refetch) await refetch();
      navigate(`/profile/${trimmedUsername}`);
    } catch (e: any) {
      console.error(e);
      setError(e?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <>
        <Sidebar />
        <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px] flex items-center justify-center">
          Please log in to edit your profile.
        </div>
      </>
    );
  }

  return (
    <>
      <Sidebar />

      <div className="min-h-screen bg-white md:ml-[72px] xl:ml-[244px]">
        <div className="max-w-[935px] mx-auto px-4 pt-8 pb-10">
          <h1 className="text-xl font-semibold mb-6">Edit profile</h1>

          <div className="max-w-[610px]">
            {/* Top block */}
            <div className="flex items-center justify-between bg-[var(--color-bg-search)] rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="w-[56px] h-[56px] aspect-square rounded-full overflow-hidden bg-white shrink-0">
                  <img
                    src={photoPreview || user.profile_image}
                    alt="avatar"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>

                <div className="leading-tight">
                  <div className="font-semibold">{user.username}</div>
                  <div className="text-sm text-[var(--color-secondary-text)] line-clamp-1 pr-5">
                    {user.bio || "—"}
                  </div>
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={onPickPhoto}
                  disabled={saving}
                  className="
                    w-[86px] h-8
                    rounded-lg
                    bg-[var(--color-primary-button)]
                    text-white text-sm font-semibold
                    flex items-center justify-center
                    hover:brightness-95
                    disabled:opacity-60
                  ">
                  New photo
                </button>

                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFileChange}
                />
              </div>
            </div>

            {/* Form */}
            <div className="mt-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Username
                </label>
                <input
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-[var(--color-separator)] outline-none focus:ring-1 focus:ring-[var(--color-primary-button)]"
                  placeholder="Username"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Website
                </label>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl border border-[var(--color-separator)] outline-none focus:ring-1 focus:ring-[var(--color-primary-button)]"
                  placeholder="Website"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  About
                </label>

                <div className="relative">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value.slice(0, bioLimit))}
                    className="w-full min-h-[110px] p-4 rounded-xl border border-[var(--color-separator)] outline-none focus:ring-1 focus:ring-[var(--color-primary-button)] resize-none"
                    placeholder="Tell people about yourself"
                  />
                  <div className="absolute bottom-3 right-4 text-xs text-[var(--color-secondary-text)]">
                    {bioCount} / {bioLimit}
                  </div>
                </div>
              </div>

              {error && <div className="text-sm text-red-600">{error}</div>}

              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="w-full h-11 rounded-lg bg-[var(--color-primary-button)] text-white font-semibold hover:brightness-95 disabled:opacity-60">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
