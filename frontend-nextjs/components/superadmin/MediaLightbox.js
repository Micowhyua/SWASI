import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const API_BASE_URL = "http://localhost:5000";

function getFileUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : "/" + path}`;
}

function getFileType(path) {
  if (!path) return "image";
  const ext = path.split("?")[0].split(".").pop().toLowerCase();
  return ["mp4", "webm", "ogg", "mov", "avi"].includes(ext) ? "video" : "image";
}

export default function MediaLightbox({ src, isOpen, onClose }) {
  if (!isOpen || !src) return null;
  const type = getFileType(src);
  const fullUrl = getFileUrl(src);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[99] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
        >
          <motion.button
            whileHover={{ rotate: 90, scale: 1.1 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 p-3 rounded-full text-white transition"
          >
            <X size={24} />
          </motion.button>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="max-w-4xl max-h-[85vh] w-full flex items-center justify-center"
          >
            {type === "video" ? (
              <video
                src={fullUrl}
                controls
                autoPlay
                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
              />
            ) : (
              <img
                src={fullUrl}
                alt="Pratinjau"
                className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}