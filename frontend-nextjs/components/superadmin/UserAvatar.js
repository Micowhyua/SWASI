const API_BASE_URL = "http://localhost:5000";

function getFileUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : "/" + path}`;
}

export default function UserAvatar({ user }) {
  const photoSrc = user.photo_url || (user.photo_profile ? getFileUrl(user.photo_profile) : null);
  const hasValidPhoto = photoSrc && photoSrc.trim() !== "" && photoSrc !== "null";

  if (hasValidPhoto) {
    return (
      <img
        src={photoSrc}
        alt={user.name || "User"}
        className="w-10 h-10 rounded-xl object-cover shadow-sm ring-2 ring-blue-100 border border-white shrink-0"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "User")}&background=2563EB&color=fff`;
        }}
      />
    );
  }
  return (
    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-blue-100 shrink-0">
      {(user.name || user.email || "U").charAt(0).toUpperCase()}
    </div>
  );
}