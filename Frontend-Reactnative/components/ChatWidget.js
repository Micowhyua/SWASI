// components/ChatWidget.js
import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  KeyboardAvoidingView, Platform, Modal, StyleSheet, ActivityIndicator,
} from "react-native";
import { MessageCircle, X, Send, User } from "lucide-react-native";
import { getSocket } from "../socket/socket";
import { apiFetch } from "../socket/api";

export default function ChatWidget({ user }) {
  const socketRef = useRef(null);
  const roomIdRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [activeAdmin, setActiveAdmin] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const flatListRef = useRef(null);
  const typingTimeout = useRef(null);

  // Sinkronkan ref agar listener selalu punya roomId terbaru
  useEffect(() => {
    roomIdRef.current = roomId;
  }, [roomId]);

  // 1. Setup socket listeners SEKALI saja
  useEffect(() => {
    socketRef.current = getSocket();
    const socket = socketRef.current;

    const onMessage = (data) => {
      if (!roomIdRef.current) return;
      if (data.room_id?.toString() !== roomIdRef.current.toString()) return;
      setMessages((prev) =>
        prev.some((m) => m.id === data.id) ? prev : [...prev, data]
      );
    };

    const onTyping = (data) => {
      if (!roomIdRef.current) return;
      if (data.room_id?.toString() !== roomIdRef.current.toString()) return;
      setIsTyping(data.is_typing);
    };

    const onAdminJoined = (data) => {
      if (!roomIdRef.current) return;
      if (data.room_id?.toString() !== roomIdRef.current.toString()) return;
      setIsWaiting(false);
      setActiveAdmin({ name: data.admin_name });
    };

    socket.on("receive_chat_message", onMessage);
    socket.on("display_typing", onTyping);
    socket.on("admin_joined", onAdminJoined);

    return () => {
      socket.off("receive_chat_message", onMessage);
      socket.off("display_typing", onTyping);
      socket.off("admin_joined", onAdminJoined);
    };
  }, []);

  // 2. Cek sesi aktif berdasarkan user.id (dipanggil ulang saat ganti akun)
  useEffect(() => {
    if (!user?.id) return;

    const checkActiveSession = async () => {
      setIsCheckingSession(true);
      // Reset state dulu agar tidak tercampur data akun lama
      setRoomId(null);
      setMessages([]);
      setActiveAdmin(null);
      setIsWaiting(false);
      roomIdRef.current = null;

      try {
        const res = await apiFetch("/api/chats/init-room", {
          method: "POST",
          body: JSON.stringify({ reportId: "general" }),
        });

        const { room_id, status, admin_name } = res;

        if (!room_id) return; // Belum pernah chat

        setRoomId(room_id);
        roomIdRef.current = room_id.toString();
        setIsWaiting(status === "waiting");
        if (admin_name) setActiveAdmin({ name: admin_name });

        socketRef.current?.emit("join_chat_room", {
          roomId: room_id.toString(),
          userId: user.id,
          userRole: "user",
        });

        // ✅ SELALU fetch history, termasuk saat "waiting"
        try {
          const history = await apiFetch(`/api/chats/history/${room_id}`);
          setMessages(history || []);
        } catch (histErr) {
          console.warn("History kosong:", histErr.message);
          setMessages([]);
        }
      } catch (e) {
        console.error("Gagal memulihkan sesi chat:", e);
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkActiveSession();
  }, [user?.id]); // ✅ user.id sebagai dependency, bukan object

  const startChat = async () => {
    setConnecting(true);
    try {
      const res = await apiFetch("/api/chats/init-room", {
        method: "POST",
        body: JSON.stringify({ reportId: "general" }),
      });
      const { room_id, status, admin_name } = res;

      setRoomId(room_id);
      roomIdRef.current = room_id.toString();
      setIsWaiting(status === "waiting");
      if (admin_name) setActiveAdmin({ name: admin_name });

      socketRef.current?.emit("join_chat_room", {
        roomId: room_id.toString(),
        userId: user.id,
        userRole: "user",
      });

      try {
        const history = await apiFetch(`/api/chats/history/${room_id}`);
        setMessages(history || []);
      } catch {
        setMessages([]);
      }
    } catch (e) {
      console.error("Gagal memulai chat:", e);
    } finally {
      setConnecting(false);
    }
  };

  const sendMessage = () => {
    if (!input.trim() || !roomId) return;
    const msgData = {
      room_id: roomId.toString(),
      sender_id: user.id,
      sender_name: user.name,
      message: input.trim(),
      userRole: "user",
      is_first_message: messages.length === 0,
    };
    socketRef.current?.emit("send_chat_message", msgData);
    setInput("");
    socketRef.current?.emit("typing_stop", { room_id: roomId.toString() });
  };

  const handleTyping = (text) => {
    setInput(text);
    if (!roomId) return;
    socketRef.current?.emit("typing_start", {
      room_id: roomId.toString(),
      sender_name: user.name,
    });
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socketRef.current?.emit("typing_stop", { room_id: roomId.toString() });
    }, 2000);
  };

  const firstName = user.name?.split(" ")[0];

  return (
    <>
      <TouchableOpacity style={styles.fab} onPress={() => setIsOpen(true)} activeOpacity={0.85}>
        <MessageCircle size={26} color="#fff" />
      </TouchableOpacity>

      <Modal visible={isOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setIsOpen(false)}>
        <KeyboardAvoidingView style={styles.modalContainer} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {/* Header */}
          <View style={styles.chatHeader}>
            <View style={styles.headerLeft}>
              <View style={styles.headerAvatar}>
                <User size={20} color="#fff" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Customer Support</Text>
                <View style={styles.onlineRow}>
                  <View style={styles.onlineDot} />
                  <Text style={styles.headerSub}>Kami siap membantu</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={() => setIsOpen(false)} style={styles.closeBtn}>
              <X size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <View style={styles.chatBody}>
            {isCheckingSession ? (
              <View style={styles.welcomeWrapper}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={[styles.welcomeDesc, { marginTop: 12 }]}>Memulihkan obrolan...</Text>
              </View>
            ) : !roomId ? (
              <View style={styles.welcomeWrapper}>
                <View style={styles.welcomeEmoji}>
                  <Text style={styles.welcomeEmojiText}>👋</Text>
                </View>
                <Text style={styles.welcomeTitle}>Halo, {firstName}!</Text>
                <Text style={styles.welcomeDesc}>
                  Punya pertanyaan atau kendala? Ngobrol langsung dengan tim support kami.
                </Text>
                <TouchableOpacity style={styles.startBtn} onPress={startChat} disabled={connecting}>
                  {connecting ? <ActivityIndicator color="#fff" /> : <Text style={styles.startBtnText}>Mulai Percakapan</Text>}
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {isWaiting ? (
                  <View style={styles.waitingBanner}>
                    <View style={styles.waitingDot} />
                    <Text style={styles.waitingText}>Mencari petugas untuk Anda...</Text>
                  </View>
                ) : activeAdmin ? (
                  <View style={styles.connectedBanner}>
                    <Text style={styles.connectedText}>✨ Terhubung dengan {activeAdmin.name}</Text>
                  </View>
                ) : null}

                <FlatList
                  ref={flatListRef}
                  data={messages}
                  keyExtractor={(_, i) => i.toString()}
                  contentContainerStyle={styles.messagesList}
                  onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                  renderItem={({ item: msg }) => {
                    const isMe = Number(msg.sender_id) === Number(user.id);
                    const isSystem = msg.sender_id === 0;

                    if (isSystem) {
                      return (
                        <View style={styles.systemMsgWrapper}>
                          <Text style={styles.systemMsg}>{msg.message}</Text>
                        </View>
                      );
                    }

                    return (
                      <View style={[styles.msgRow, isMe ? styles.msgRowRight : styles.msgRowLeft]}>
                        <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleThem]}>
                          {!isMe && <Text style={styles.msgAuthor}>{msg.sender_name}</Text>}
                          <Text style={[styles.msgText, isMe && { color: "#fff" }]}>{msg.message}</Text>
                        </View>
                      </View>
                    );
                  }}
                  ListFooterComponent={
                    isTyping ? (
                      <View style={styles.typingBubble}>
                        <View style={styles.typingDotWrapper}>
                          <View style={[styles.typingDot, { opacity: 0.4 }]} />
                          <View style={[styles.typingDot, { opacity: 0.7 }]} />
                          <View style={styles.typingDot} />
                        </View>
                      </View>
                    ) : null
                  }
                />
              </>
            )}
          </View>

          {/* Input */}
          {roomId && !isCheckingSession && (
            <View style={styles.inputArea}>
              <TextInput
                style={styles.textInput}
                value={input}
                onChangeText={handleTyping}
                placeholder="Ketik pesan..."
                placeholderTextColor="#94a3b8"
                returnKeyType="send"
                onSubmitEditing={sendMessage}
              />
              <TouchableOpacity
                style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
                onPress={sendMessage}
                disabled={!input.trim()}
              >
                <Send size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.poweredBy}>Powered by Support System</Text>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // ... styles sama persis seperti sebelumnya
  fab: { position: "absolute", bottom: 24, right: 20, width: 56, height: 56, borderRadius: 16, backgroundColor: "#2563eb", alignItems: "center", justifyContent: "center", shadowColor: "#2563eb", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10, zIndex: 999 },
  modalContainer: { flex: 1, backgroundColor: "#f8fafc" },
  chatHeader: { backgroundColor: "#2563eb", paddingTop: Platform.OS === "ios" ? 0 : 16, paddingBottom: 16, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerAvatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontWeight: "700", fontSize: 14 },
  onlineRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#4ade80" },
  headerSub: { color: "#bfdbfe", fontSize: 11, fontWeight: "500" },
  closeBtn: { padding: 6, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.15)" },
  chatBody: { flex: 1 },
  welcomeWrapper: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  welcomeEmoji: { width: 80, height: 80, borderRadius: 24, backgroundColor: "#eff6ff", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  welcomeEmojiText: { fontSize: 36 },
  welcomeTitle: { fontSize: 22, fontWeight: "800", color: "#1e293b", marginBottom: 8 },
  welcomeDesc: { fontSize: 14, color: "#64748b", textAlign: "center", lineHeight: 20, marginBottom: 28 },
  startBtn: { width: "100%", backgroundColor: "#2563eb", paddingVertical: 16, borderRadius: 16, alignItems: "center", shadowColor: "#2563eb", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  startBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  waitingBanner: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fffbeb", borderBottomWidth: 1, borderBottomColor: "#fef3c7", paddingHorizontal: 16, paddingVertical: 10 },
  waitingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#f59e0b" },
  waitingText: { fontSize: 11, fontWeight: "700", color: "#b45309" },
  connectedBanner: { backgroundColor: "#eff6ff", borderBottomWidth: 1, borderBottomColor: "#dbeafe", paddingHorizontal: 16, paddingVertical: 10 },
  connectedText: { fontSize: 11, fontWeight: "700", color: "#1d4ed8" },
  messagesList: { padding: 14, gap: 12 },
  systemMsgWrapper: { alignItems: "center", marginVertical: 4 },
  systemMsg: { fontSize: 10, color: "#94a3b8", fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, backgroundColor: "#f1f5f9", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  msgRow: { marginBottom: 6 },
  msgRowRight: { alignItems: "flex-end" },
  msgRowLeft: { alignItems: "flex-start" },
  msgBubble: { maxWidth: "80%", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  msgBubbleMe: { backgroundColor: "#2563eb", borderTopRightRadius: 4 },
  msgBubbleThem: { backgroundColor: "#fff", borderTopLeftRadius: 4, borderWidth: 1, borderColor: "#e2e8f0" },
  msgAuthor: { fontSize: 9, fontWeight: "700", color: "#3b82f6", textTransform: "uppercase", marginBottom: 3 },
  msgText: { fontSize: 13, color: "#1e293b", lineHeight: 18 },
  typingBubble: { alignItems: "flex-start", paddingHorizontal: 14, marginTop: 6 },
  typingDotWrapper: { flexDirection: "row", gap: 4, backgroundColor: "#fff", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, borderWidth: 1, borderColor: "#e2e8f0" },
  typingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#94a3b8" },
  inputArea: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#f1f5f9" },
  textInput: { flex: 1, backgroundColor: "#f1f5f9", borderRadius: 999, paddingHorizontal: 18, paddingVertical: Platform.OS === "ios" ? 10 : 8, fontSize: 13, color: "#1e293b" },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#2563eb", alignItems: "center", justifyContent: "center", shadowColor: "#2563eb", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  sendBtnDisabled: { backgroundColor: "#cbd5e1", shadowOpacity: 0, elevation: 0 },
  poweredBy: { fontSize: 10, color: "#94a3b8", textAlign: "center", paddingBottom: Platform.OS === "ios" ? 24 : 12, fontWeight: "500" },
});