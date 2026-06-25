// components/CommentSection.js
import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from "react-native";
import {
  ThumbsUp,
  ThumbsDown,
  Send,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";
import { apiFetch } from "../socket/api";

function CommentBubble({
  comment,
  currentUserId,
  onVote,
  onReply,
  onEdit,
  onDelete,
}) {
  const isMe = Number(comment.user_id) === Number(currentUserId);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.comment_text);

  const saveEdit = () => {
    onEdit(comment.id, editText);
    setEditing(false);
  };

  return (
    <View style={[styles.bubbleRow, isMe ? styles.rowRight : styles.rowLeft]}>
      <View
        style={[
          styles.bubble,
          isMe ? styles.bubbleMe : styles.bubbleThem,
        ]}
      >
        <Text style={[styles.bubbleAuthor, isMe ? { color: "rgba(255,255,255,0.7)" } : { color: "#6366f1" }]}>
          {comment.user_name}
        </Text>

        {editing ? (
          <>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              style={[styles.editInput, { color: isMe ? "#fff" : "#1e293b" }]}
              multiline
              autoFocus
            />
            <View style={styles.editActions}>
              <TouchableOpacity onPress={saveEdit} style={styles.editSave}>
                <Text style={styles.editSaveText}>Simpan</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditing(false)} style={styles.editCancel}>
                <Text style={styles.editCancelText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.bubbleText, isMe && { color: "#fff" }]}>
              {comment.comment_text}
            </Text>
            <View style={styles.bubbleFooter}>
              <TouchableOpacity
                style={styles.voteBtn}
                onPress={() => onVote(comment.id, "like")}
              >
                <ThumbsUp size={11} color={isMe ? "rgba(255,255,255,0.7)" : "#64748b"} />
                <Text style={[styles.voteCnt, isMe && { color: "rgba(255,255,255,0.7)" }]}>
                  {comment.likes || 0}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.voteBtn}
                onPress={() => onVote(comment.id, "dislike")}
              >
                <ThumbsDown size={11} color={isMe ? "rgba(255,255,255,0.7)" : "#64748b"} />
                <Text style={[styles.voteCnt, isMe && { color: "rgba(255,255,255,0.7)" }]}>
                  {comment.dislikes || 0}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onReply(comment)}>
                <Text style={[styles.replyBtn, isMe && { color: "rgba(255,255,255,0.7)" }]}>
                  Balas
                </Text>
              </TouchableOpacity>
              {isMe && (
                <>
                  <TouchableOpacity onPress={() => setEditing(true)}>
                    <Text style={[styles.replyBtn, isMe && { color: "rgba(255,255,255,0.7)" }]}>
                      Edit
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => onDelete(comment.id)}>
                    <Text style={styles.deleteBtn}>Hapus</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

export default function CommentSection({
  reportId,
  currentUser,
  socket,
  visible,
  onClose,
}) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [expandedReplies, setExpandedReplies] = useState({});
  const flatListRef = useRef(null);

  // Load comments
  useEffect(() => {
    if (!visible || !reportId) return;
    setComments([]);
    apiFetch(`/api/comments/${reportId}`)
      .then(setComments)
      .catch(console.error);
  }, [reportId, visible]);

  // Socket events
  useEffect(() => {
    if (!socket || !reportId) return;
    socket.emit("join_report", reportId);
    const onReceive = (data) => {
      if (data.report_id === reportId) {
        setComments((prev) =>
          prev.some((c) => c.id === data.id) ? prev : [...prev, data]
        );
      }
    };
    const onUpdate = (updated) =>
      setComments((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    const onDelete = (id) =>
      setComments((prev) => prev.filter((c) => c.id !== id));

    socket.on("receive_comment", onReceive);
    socket.on("comment_updated", onUpdate);
    socket.on("comment_deleted", onDelete);
    return () => {
      socket.off("receive_comment", onReceive);
      socket.off("comment_updated", onUpdate);
      socket.off("comment_deleted", onDelete);
    };
  }, [socket, reportId]);

  const organizedComments = useMemo(() => {
    const map = {};
    comments.forEach((c) => { map[c.id] = { ...c, replies: [] }; });
    const roots = [];
    comments.forEach((c) => {
      if (c.parent_id && map[c.parent_id]) {
        map[c.parent_id].replies.push(map[c.id]);
      } else if (!c.parent_id) {
        roots.push(map[c.id]);
      }
    });
    return roots;
  }, [comments]);

  const sendComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await apiFetch("/api/comments", {
        method: "POST",
        body: JSON.stringify({
          report_id: reportId,
          comment_text: newComment,
          parent_id: replyTo?.id || null,
        }),
      });
      socket?.emit("send_comment", res);
      setComments((prev) => [...prev, res]);
      if (replyTo) {
        setExpandedReplies((p) => ({ ...p, [replyTo.id]: true }));
      }
      setNewComment("");
      setReplyTo(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handleVote = async (id, type) => {
    try {
      const res = await apiFetch(`/api/comments/${id}/vote`, {
        method: "PATCH",
        body: JSON.stringify({ type }),
      });
      setComments((prev) => prev.map((c) => (c.id === id ? res : c)));
    } catch (e) {}
  };

  const handleEdit = async (id, text) => {
    try {
      const res = await apiFetch(`/api/comments/${id}`, {
        method: "PUT",
        body: JSON.stringify({ comment_text: text }),
      });
      socket?.emit("update_comment", res);
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...res } : c)));
    } catch (e) {}
  };

  const handleDelete = (id) => {
    Alert.alert("Hapus Komentar", "Yakin ingin menghapus komentar ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            await apiFetch(`/api/comments/${id}`, { method: "DELETE" });
            socket?.emit("delete_comment", id);
            setComments((prev) => prev.filter((c) => c.id !== id));
          } catch (e) {}
        },
      },
    ]);
  };

  if (!visible) return null;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Diskusi Publik</Text>
          <Text style={styles.headerSub}>ID Laporan: #{reportId}</Text>
        </View>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <X size={16} color="#64748b" />
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={organizedComments}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        renderItem={({ item: c }) => (
          <View>
            <CommentBubble
              comment={c}
              currentUserId={currentUser?.id}
              onVote={handleVote}
              onReply={setReplyTo}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />

            {/* Replies */}
            {c.replies?.length > 0 && (
              <View style={styles.repliesWrapper}>
                <TouchableOpacity
                  style={styles.toggleReplies}
                  onPress={() =>
                    setExpandedReplies((p) => ({
                      ...p,
                      [c.id]: !p[c.id],
                    }))
                  }
                >
                  {expandedReplies[c.id] ? (
                    <ChevronUp size={12} color="#6366f1" />
                  ) : (
                    <ChevronDown size={12} color="#6366f1" />
                  )}
                  <Text style={styles.toggleRepliesText}>
                    {expandedReplies[c.id]
                      ? "Sembunyikan"
                      : `${c.replies.length} balasan`}
                  </Text>
                </TouchableOpacity>

                {expandedReplies[c.id] &&
                  c.replies.map((reply) => (
                    <CommentBubble
                      key={reply.id}
                      comment={reply}
                      currentUserId={currentUser?.id}
                      onVote={handleVote}
                      onReply={setReplyTo}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
              </View>
            )}
          </View>
        )}
      />

      {/* Reply indicator */}
      {replyTo && (
        <View style={styles.replyBanner}>
          <Text style={styles.replyBannerText}>
            Membalas <Text style={{ fontWeight: "900" }}>@{replyTo.user_name}</Text>
          </Text>
          <TouchableOpacity onPress={() => setReplyTo(null)}>
            <Text style={styles.replyBannerCancel}>Batal</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={newComment}
          onChangeText={setNewComment}
          placeholder="Bagikan pendapatmu..."
          placeholderTextColor="#94a3b8"
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, !newComment.trim() && styles.sendBtnDisabled]}
          onPress={sendComment}
          disabled={!newComment.trim()}
        >
          <Send size={16} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: {
    fontWeight: "700",
    fontSize: 15,
    color: "#1e293b",
  },
  headerSub: {
    fontSize: 10,
    color: "#94a3b8",
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    padding: 12,
    gap: 8,
  },
  bubbleRow: {
    marginBottom: 6,
  },
  rowRight: { alignItems: "flex-end" },
  rowLeft: { alignItems: "flex-start" },
  bubble: {
    maxWidth: "82%",
    borderRadius: 16,
    padding: 10,
  },
  bubbleMe: {
    backgroundColor: "#4f46e5",
    borderTopRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: "#f8fafc",
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  bubbleAuthor: {
    fontSize: 9,
    fontWeight: "700",
    marginBottom: 3,
    textTransform: "uppercase",
  },
  bubbleText: {
    fontSize: 13,
    color: "#1e293b",
    lineHeight: 18,
  },
  bubbleFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },
  voteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  voteCnt: {
    fontSize: 10,
    color: "#64748b",
    fontWeight: "600",
  },
  replyBtn: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748b",
  },
  deleteBtn: {
    fontSize: 10,
    fontWeight: "800",
    color: "#fca5a5",
  },
  editInput: {
    fontSize: 13,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: 8,
    padding: 6,
    minHeight: 60,
    marginBottom: 6,
  },
  editActions: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
  },
  editSave: {
    backgroundColor: "#22c55e",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  editSaveText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  editCancel: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  editCancelText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  repliesWrapper: {
    marginLeft: 24,
  },
  toggleReplies: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
    marginBottom: 4,
  },
  toggleRepliesText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#6366f1",
  },
  replyBanner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#eef2ff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#e0e7ff",
  },
  replyBannerText: {
    fontSize: 11,
    color: "#4f46e5",
    fontWeight: "600",
  },
  replyBannerCancel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#ef4444",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    padding: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  input: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    fontSize: 13,
    color: "#1e293b",
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4f46e5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  sendBtnDisabled: {
    backgroundColor: "#cbd5e1",
    shadowOpacity: 0,
    elevation: 0,
  },
});