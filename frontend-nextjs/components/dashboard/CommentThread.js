// components/dashboard/CommentThread.jsx
"use client";

import { useState } from "react";
import { ThumbsUp, ThumbsDown, Reply, ChevronDown, ChevronUp, Pencil, Trash2, Check, X } from "lucide-react";

function CommentBubble({
  comment,
  currentUserId,
  editingCommentId,
  editText,
  onVote,
  onReply,
  onEditStart,
  onEditChange,
  onEditSave,
  onEditCancel,
  onDelete,
  isReply = false,
}) {
  const isOwn = comment.user_id === currentUserId;
  const isEditing = editingCommentId === comment.id;

  const avatarLetter = comment.user_name?.charAt(0)?.toUpperCase() || "?";

  return (
    <div className={`flex gap-2.5 ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-black shadow-sm
          ${isOwn
            ? "bg-indigo-600 text-white"
            : "bg-slate-200 text-slate-600"
          }`}
      >
        {avatarLetter}
      </div>

      <div className={`flex flex-col gap-1 max-w-[78%] ${isOwn ? "items-end" : "items-start"}`}>
        {/* Name + time */}
        <div className={`flex items-center gap-1.5 px-1 ${isOwn ? "flex-row-reverse" : ""}`}>
          <span className="text-[10px] font-bold text-gray-600">{comment.user_name}</span>
          {comment.created_at && (
            <span className="text-[9px] text-gray-400">
              · {new Date(comment.created_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
        </div>

        {/* Bubble */}
        <div
          className={`relative px-3.5 py-2.5 rounded-2xl shadow-sm text-sm leading-relaxed
            ${isOwn
              ? isReply
                ? "bg-indigo-500 text-white rounded-tr-md"
                : "bg-indigo-600 text-white rounded-tr-md"
              : isReply
                ? "bg-white text-gray-800 border border-gray-100 rounded-tl-md"
                : "bg-white text-gray-800 border border-gray-100 rounded-tl-md"
            }`}
        >
          {isEditing ? (
            <div className="space-y-2 min-w-[180px]">
              <textarea
                value={editText}
                onChange={(e) => onEditChange(e.target.value)}
                className="w-full p-2 rounded-xl text-gray-800 text-sm outline-none border border-indigo-300 bg-white resize-none focus:ring-2 focus:ring-indigo-300"
                rows={3}
                autoFocus
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={onEditCancel}
                  className="flex items-center gap-1 text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-600 px-2.5 py-1 rounded-lg font-bold transition"
                >
                  <X size={10} /> Batal
                </button>
                <button
                  type="button"
                  onClick={() => onEditSave(comment.id)}
                  className="flex items-center gap-1 text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1 rounded-lg font-bold transition"
                >
                  <Check size={10} /> Simpan
                </button>
              </div>
            </div>
          ) : (
            <p>{comment.comment_text}</p>
          )}
        </div>

        {/* Actions row */}
        {!isEditing && (
          <div className={`flex items-center gap-2 px-1 ${isOwn ? "flex-row-reverse" : ""}`}>
            {/* Votes */}
            <button
              onClick={() => onVote(comment.id, "like")}
              className={`flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-lg transition
                ${(comment.user_vote === "like") ? "text-indigo-600 bg-indigo-50" : "text-gray-400 hover:text-indigo-500 hover:bg-indigo-50"}`}
            >
              <ThumbsUp size={10} /> {comment.likes || 0}
            </button>
            <button
              onClick={() => onVote(comment.id, "dislike")}
              className={`flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-lg transition
                ${(comment.user_vote === "dislike") ? "text-rose-600 bg-rose-50" : "text-gray-400 hover:text-rose-500 hover:bg-rose-50"}`}
            >
              <ThumbsDown size={10} /> {comment.dislikes || 0}
            </button>

            {!isReply && (
              <button
                onClick={() => onReply(comment)}
                className="flex items-center gap-1 text-[10px] font-semibold text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 px-1.5 py-0.5 rounded-lg transition"
              >
                <Reply size={10} /> Balas
              </button>
            )}

            {isOwn && (
              <>
                <button
                  onClick={() => onEditStart(comment.id, comment.comment_text)}
                  className="flex items-center gap-1 text-[10px] font-semibold text-gray-400 hover:text-amber-500 hover:bg-amber-50 px-1.5 py-0.5 rounded-lg transition"
                >
                  <Pencil size={10} />
                </button>
                <button
                  onClick={() => onDelete(comment.id)}
                  className="flex items-center gap-1 text-[10px] font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 px-1.5 py-0.5 rounded-lg transition"
                >
                  <Trash2 size={10} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentThread({
  comments,
  currentUserId,
  editingCommentId,
  editText,
  onVote,
  onReply,
  onEditStart,
  onEditChange,
  onEditSave,
  onEditCancel,
  onDelete,
}) {
  const [expandedReplies, setExpandedReplies] = useState({});

  const toggleReplies = (id) =>
    setExpandedReplies((p) => ({ ...p, [id]: !p[id] }));

  if (!comments || comments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
          <span className="text-2xl">💬</span>
        </div>
        <p className="text-sm font-semibold text-gray-500">Belum ada komentar</p>
        <p className="text-xs text-gray-400">Jadilah yang pertama berkomentar!</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {comments.map((c) => (
        <div key={c.id} className="space-y-3">
          <CommentBubble
            comment={c}
            currentUserId={currentUserId}
            editingCommentId={editingCommentId}
            editText={editText}
            onVote={onVote}
            onReply={onReply}
            onEditStart={onEditStart}
            onEditChange={onEditChange}
            onEditSave={onEditSave}
            onEditCancel={onEditCancel}
            onDelete={onDelete}
          />

          {c.replies?.length > 0 && (
            <div className="ml-9 space-y-3">
              <button
                onClick={() => toggleReplies(c.id)}
                className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-500 hover:text-indigo-700 transition group"
              >
                <span className="w-4 h-px bg-indigo-200 group-hover:w-6 transition-all duration-200" />
                {expandedReplies[c.id] ? (
                  <><ChevronUp size={11} /> Sembunyikan</>
                ) : (
                  <><ChevronDown size={11} /> {c.replies.length} balasan</>
                )}
              </button>

              {expandedReplies[c.id] && (
                <div className="space-y-3 border-l-2 border-indigo-100 pl-3">
                  {c.replies.map((reply) => (
                    <CommentBubble
                      key={`reply-${reply.id}`}
                      comment={reply}
                      currentUserId={currentUserId}
                      editingCommentId={editingCommentId}
                      editText={editText}
                      onVote={onVote}
                      onReply={() => {}}
                      onEditStart={onEditStart}
                      onEditChange={onEditChange}
                      onEditSave={onEditSave}
                      onEditCancel={onEditCancel}
                      onDelete={onDelete}
                      isReply
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}