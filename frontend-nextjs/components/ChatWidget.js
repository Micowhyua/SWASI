// components/ChatWidget.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { FiSend, FiX, FiMessageCircle, FiUser } from "react-icons/fi";

export default function ChatWidget({ user }) {
  const socketRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [activeAdmin, setActiveAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Inisialisasi socket SEKALI saja
  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io("http://localhost:5000", {
        transports: ["websocket"],
        autoConnect: true,
      });
    }
    return () => {
      // Jangan disconnect socket di sini agar persistent
    };
  }, []);

  // Cek sesi aktif saat user login
  useEffect(() => {
    if (!user?.id) return;

    const checkActiveRoom = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await axios.post(
          "http://localhost:5000/api/chats/init-room",
          { reportId: "general" },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const { room_id, status, admin_name } = res.data;

        if (!room_id) return; // User belum pernah chat sama sekali

        setRoomId(room_id);
        setIsWaiting(status === "waiting");
        if (admin_name) setActiveAdmin({ name: admin_name });

        // Join socket room
        socketRef.current?.emit("join_chat_room", {
          roomId: room_id.toString(),
          userId: user.id,
          userRole: "user",
        });

        // ✅ SELALU ambil history, termasuk saat status "waiting"
        // karena mungkin ada pesan lama sebelum admin join
        try {
          const history = await axios.get(
            `http://localhost:5000/api/chats/history/${room_id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setMessages(history.data || []);
        } catch (histErr) {
          console.warn("History kosong atau belum ada pesan:", histErr.message);
          setMessages([]);
        }
      } catch (err) {
        console.error("Gagal memulihkan sesi chat:", err);
      } finally {
        setIsLoading(false);
      }
    };

    checkActiveRoom();
  }, [user?.id]); // ✅ Bergantung pada user.id, bukan object user

  // Socket listeners — diperbarui setiap roomId berubah
  useEffect(() => {
    if (!socketRef.current) return;
    const socket = socketRef.current;

    const onMessage = (data) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === data.id)) return prev;
        return [...prev, data];
      });
    };

    const onTyping = (data) => {
      if (Number(data.room_id) === Number(roomId)) {
        setIsTyping(data.is_typing);
      }
    };

    const onAdminJoined = (data) => {
      if (Number(data.room_id) === Number(roomId)) {
        setIsWaiting(false);
        setActiveAdmin({ name: data.admin_name });
      }
    };

    socket.on("receive_chat_message", onMessage);
    socket.on("display_typing", onTyping);
    socket.on("admin_joined", onAdminJoined);

    return () => {
      socket.off("receive_chat_message", onMessage);
      socket.off("display_typing", onTyping);
      socket.off("admin_joined", onAdminJoined);
    };
  }, [roomId]);

  // Tombol "Mulai Percakapan" — hanya untuk user yang benar-benar belum pernah chat
  const handleStartChat = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/chats/init-room",
        { reportId: "general" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { room_id, status, admin_name } = res.data;
      setRoomId(room_id);
      setIsWaiting(status === "waiting");
      if (admin_name) setActiveAdmin({ name: admin_name });

      socketRef.current?.emit("join_chat_room", {
        roomId: room_id.toString(),
        userId: user.id,
        userRole: "user",
      });

      try {
        const history = await axios.get(
          `http://localhost:5000/api/chats/history/${room_id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages(history.data || []);
      } catch {
        setMessages([]);
      }
    } catch (err) {
      console.error("Gagal memulai chat:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !roomId) return;

    const msgData = {
      room_id: roomId,
      sender_id: user.id,
      sender_name: user.name,
      message: input.trim(),
      userRole: "user",
      is_first_message: messages.length === 0,
    };

    socketRef.current?.emit("send_chat_message", msgData);
    setInput("");
    socketRef.current?.emit("typing_stop", { room_id: roomId });
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!roomId) return;
    socketRef.current?.emit("typing_start", {
      room_id: roomId,
      sender_name: user.name,
    });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit("typing_stop", { room_id: roomId });
    }, 2000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 rounded-2xl shadow-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 group"
        >
          <FiMessageCircle size={28} className="group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {isOpen && (
        <div className="w-[380px] h-[600px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col animate-in fade-in slide-in-from-bottom-10 duration-300">
          {/* Header */}
          <div className="bg-blue-600 p-5 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/30">
                  <FiUser size={20} />
                </div>
                <div>
                  <h2 className="font-bold text-sm tracking-tight">Customer Support</h2>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <p className="text-[10px] text-blue-100 font-medium">Kami siap membantu</p>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/20 p-2 rounded-lg transition">
                <FiX size={20} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 space-y-4">
            {isLoading ? (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Memuat percakapan...
              </div>
            ) : !roomId ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl flex items-center justify-center text-3xl mb-6 shadow-sm">👋</div>
                <h3 className="font-extrabold text-slate-800 text-xl mb-2">Halo, {user?.name?.split(" ")[0]}!</h3>
                <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                  Punya pertanyaan atau kendala? Ngobrol langsung dengan tim support kami.
                </p>
                <button
                  onClick={handleStartChat}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 transition-all active:scale-95"
                >
                  Mulai Percakapan
                </button>
              </div>
            ) : (
              <>
                {isWaiting ? (
                  <div className="bg-amber-50 border border-amber-100 p-3 rounded-2xl">
                    <p className="text-amber-700 text-[11px] font-bold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>
                      Mencari petugas untuk Anda...
                    </p>
                  </div>
                ) : activeAdmin ? (
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-2xl">
                    <p className="text-blue-700 text-[11px] font-bold">
                      ✨ Anda terhubung dengan {activeAdmin.name}
                    </p>
                  </div>
                ) : null}

                <div className="space-y-4">
                  {messages.map((msg, i) => {
                    const isMe = Number(msg.sender_id) === Number(user.id);
                    const isSystem = msg.sender_id === 0;

                    if (isSystem)
                      return (
                        <div key={i} className="flex justify-center italic text-[10px] text-slate-400 uppercase tracking-widest">
                          {msg.message}
                        </div>
                      );

                    return (
                      <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start animate-in slide-in-from-left-2"}`}>
                        <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed shadow-sm ${
                          isMe
                            ? "bg-blue-600 text-white rounded-tr-none"
                            : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                        }`}>
                          {!isMe && <p className="text-[9px] font-bold text-blue-500 mb-0.5 uppercase tracking-tighter">{msg.sender_name}</p>}
                          {msg.message}
                        </div>
                      </div>
                    );
                  })}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white px-4 py-2 rounded-2xl border border-slate-100 flex gap-1 items-center">
                        <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>
              </>
            )}
          </div>

          {/* Input */}
          {roomId && !isLoading && (
            <div className="p-4 bg-white border-t border-slate-100">
              <form onSubmit={sendMessage} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={handleTyping}
                  placeholder="Ketik pesan..."
                  className="w-full bg-slate-50 rounded-2xl pl-4 pr-12 py-3.5 outline-none focus:ring-2 focus:ring-blue-100 border border-slate-100 text-sm text-slate-700 transition-all placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className={`absolute right-1.5 p-2.5 rounded-xl transition-all ${
                    input.trim()
                      ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <FiSend size={18} />
                </button>
              </form>
              <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">Powered by Support System</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}