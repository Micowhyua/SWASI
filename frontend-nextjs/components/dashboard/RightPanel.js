// components/dashboard/RightPanel.jsx
"use client";

import { useState } from "react";
import { X, Send } from "lucide-react";
import CommentThread from "./CommentThread";
import TopReportsWidget from "./TopReportsWidget";

export default function RightPanel({
  reports,
  selectedReport,
  onCloseReport,
  organizedComments,
  currentUser,
  // comment actions
  onVote,
  onDelete,
  onUpdate,
  onSendComment,
  // reply state
  replyTo,
  setReplyTo,
}) {
  const [newComment, setNewComment] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    await onSendComment(newComment, replyTo);
    setNewComment("");
    setReplyTo(null);
  };

  const handleEditStart = (id, text) => {
    setEditingCommentId(id);
    setEditText(text);
  };

  const handleEditCancel = () => {
    setEditingCommentId(null);
    setEditText("");
  };

  const handleEditSave = async (id) => {
    await onUpdate(id, editText);
    setEditingCommentId(null);
    setEditText("");
  };

  return (
    <div className="hidden lg:block w-[350px] p-6 fixed right-0 h-screen overflow-y-auto bg-[#F8FAFC]">
      {!selectedReport ? (
        /* ── Statistik + Top Reports ── */
        <div className="space-y-4">

          {/* Statistik Live */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <h3 className="font-black text-gray-900 mb-5 text-lg">Statistik Live</h3>
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 rounded-2xl flex justify-between items-center">
                <p className="text-sm font-bold text-indigo-700">Aduan Masuk</p>
                <span className="text-xl font-black text-indigo-900">{reports.length}</span>
              </div>
              <div className="p-4 bg-green-50 rounded-2xl flex justify-between items-center">
                <p className="text-sm font-bold text-green-700">Disetujui</p>
                <span className="text-xl font-black text-green-900">
                  {reports.filter((r) => r.status === "approved").length}
                </span>
              </div>
            </div>
          </div>

          {/* Top 10 Laporan Terpopuler */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-gray-900 text-lg">🔥 Terpopuler</h3>
              <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider bg-gray-100 px-2 py-1 rounded-full">
                Top 10
              </span>
            </div>
            <TopReportsWidget />
          </div>

        </div>
      ) : (
        /* ── Panel Diskusi ── */
        <div className="bg-white rounded-3xl shadow-2xl flex flex-col h-[90vh] border border-gray-100 overflow-hidden relative">
          {/* Header */}
          <div className="p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10">
            <div>
              <h2 className="font-bold text-gray-800">Diskusi Publik</h2>
              <p className="text-[10px] text-gray-400">ID Laporan: #{selectedReport.id}</p>
            </div>
            <button
              onClick={onCloseReport}
              className="p-1.5 bg-gray-100 rounded-full text-gray-500 hover:text-red-500 transition"
            >
              <X size={16} />
            </button>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 pb-32">
            <CommentThread
              comments={organizedComments}
              currentUserId={currentUser?.id}
              editingCommentId={editingCommentId}
              editText={editText}
              onVote={onVote}
              onReply={setReplyTo}
              onEditStart={handleEditStart}
              onEditChange={setEditText}
              onEditSave={handleEditSave}
              onEditCancel={handleEditCancel}
              onDelete={onDelete}
            />
          </div>

          {/* Input area */}
          <form
            onSubmit={handleSend}
            className="absolute bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t flex flex-col gap-2 z-20"
          >
            {replyTo && (
              <div className="flex justify-between items-center bg-indigo-50 px-3 py-1.5 rounded-xl border border-indigo-100">
                <p className="text-[10px] text-indigo-600 font-bold truncate">
                  Membalas <b>@{replyTo.user_name}</b>
                </p>
                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  className="text-[10px] text-red-500 font-black"
                >
                  Batal
                </button>
              </div>
            )}
            <div className="flex gap-2 items-center">
              <input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Bagikan pendapatmu..."
                className="flex-1 bg-gray-100 p-3 rounded-2xl text-sm outline-none px-4 focus:ring-2 focus:ring-indigo-200 transition"
              />
              <button
                type="submit"
                className="bg-indigo-600 text-white p-3 rounded-2xl shadow-lg active:scale-90 transition-transform"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}