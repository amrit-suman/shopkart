// frontend/src/pages/ProfilePage.jsx
import { useState, useRef } from "react";
import axios from "axios";
import { useAuth } from "../hooks/useAuth.js";
import styles from "./ProfilePage.module.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB

function avatarSrc(avatar) {
  if (!avatar) return null;
  if (avatar.startsWith("http")) return avatar;
  return `${API_URL}${avatar}`;
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name ?? "",
    address: user?.address ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [avatarError, setAvatarError] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  // ── Profile details save ──────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    setSaveSuccess(false);
    setSaving(true);
    try {
      const { data } = await axios.put(`${API_URL}/api/profile`, form);
      updateUser(data.user);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err.response?.data?.error || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  // ── Avatar upload ─────────────────────────────────────────────────────────
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarError("");

    if (!file.type.startsWith("image/")) {
      setAvatarError("Only image files are allowed (JPG, PNG, WEBP…)");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setAvatarError("Photo must be smaller than 3 MB");
      e.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    setUploading(true);
    try {
      const { data } = await axios.post(`${API_URL}/api/profile/avatar`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(data.user);
    } catch (err) {
      setAvatarError(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <main className="container">
      <div className={styles.page}>
        <h1 className={styles.title}>My Profile</h1>

        {/* ── Avatar ── */}
        <div className={styles.avatarSection}>
          <div className={styles.avatarWrap}>
            {user?.avatar ? (
              <img
                src={avatarSrc(user.avatar)}
                alt={user.name}
                className={styles.avatarImg}
              />
            ) : (
              <div className={styles.avatarFallback}>{initials}</div>
            )}
            {uploading && <div className={styles.avatarOverlay}>Uploading…</div>}
          </div>

          <div className={styles.avatarMeta}>
            <button
              className={styles.uploadBtn}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading…" : "Change photo"}
            </button>
            <p className={styles.hint}>JPG, PNG or WEBP · max 3 MB</p>
            {avatarError && <p className={styles.error}>{avatarError}</p>}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className={styles.hiddenInput}
            onChange={handleFileChange}
          />
        </div>

        {/* ── Details form ── */}
        <form className={styles.form} onSubmit={handleSave}>
          {saveError && <p className={styles.error}>{saveError}</p>}
          {saveSuccess && <p className={styles.success}>Changes saved!</p>}

          <div className={styles.field}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={user?.email ?? ""}
              readOnly
              className={styles.readOnly}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="address">Default delivery address</label>
            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              placeholder="Flat 4B, Koregaon Park, Pune 411001"
            />
            <span className={styles.hint}>Pre-filled at checkout</span>
          </div>

          <div className={styles.field}>
            <label>Member since</label>
            <input
              type="text"
              value={
                user?.created_at
                  ? new Date(user.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"
              }
              readOnly
              className={styles.readOnly}
            />
          </div>

          <button className={styles.saveBtn} type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>
    </main>
  );
}
