import { useRef } from "react";
import axios from "axios";
import { Upload, Trash2 } from "lucide-react";
import { Modal, Avatar } from "./Modal";
import { StatusBanner, PrimaryButton } from "./ui";
import { API, authHeader, useAsyncAction } from "./api";

export function PhotoModal({ open, onClose, user, token, onUpdated }) {
  const fileRef = useRef();
  const { loading, error, run } = useAsyncAction();

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return;
    await run(async () => {
      const form = new FormData();
      form.append("photo", file);
      const { data } = await axios.post(`${API}/api/profile/photo`, form, {
        headers: { ...authHeader(token), "Content-Type": "multipart/form-data" },
      });
      onUpdated({ photo_url: data.photo_url });
      onClose();
    });
  };

  const remove = () =>
    run(async () => {
      await axios.delete(`${API}/api/profile/photo`, { headers: authHeader(token) });
      onUpdated({ photo_url: null });
      onClose();
    });

  return (
    <Modal open={open} onClose={onClose} title="Foto profil">
      <StatusBanner error={error} />
      <div className="flex flex-col items-center gap-3 mb-6">
        <Avatar user={user} size="lg" />
        <p className="text-xs text-slate-400 text-center">
          Format: JPG, PNG, atau WebP (Maks. 3 MB)
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={upload}
        />
        <PrimaryButton loading={loading} onClick={() => fileRef.current?.click()} icon={Upload}>
          Pilih foto baru
        </PrimaryButton>
        {user?.photo_url && (
          <PrimaryButton loading={loading} variant="danger" onClick={remove} icon={Trash2}>
            Hapus foto
          </PrimaryButton>
        )}
      </div>
    </Modal>
  );
}