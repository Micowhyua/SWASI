"use client";
import { useState, useEffect, useRef } from "react";
import { socket } from "@/lib/socket"; // Pastikan path ini benar
import { Send, User, Paperclip, Smile } from "lucide-react";

export default function ChatWindow({ roomId, currentUser, adminInfo }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!roomId || !currentUser) return;

    // 1. Join Room dengan Payload Lengkap (userId & userRole)
    socket.emit("join_chat_room", { 
      roomId: roomId, 
      userId: currentUser.id, 
      userRole: currentUser.role 
    });

    // 2. Ambil History Chat
    const token = localStorage.getItem("token");
    fetch(`http://localhost:5000/api/chats/history/${roomId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setMessages(data))
      .catch(err => console.error("Gagal load history:", err));

    // 3. Listener Pesan Masuk
    const handleMessage = (newMessage) => {
      setMessages((prev) => {
        if (prev.some(m => m.id === newMessage.id)) return prev;
        return [...prev, newMessage];
      });
    };

    // 4. Listener Typing
    const handleTypingStart = (data) => {
      if (Number(data.room_id) === Number(roomId)) setIsTyping(data.is_typing);
    };

    socket.on("receive_chat_message", handleMessage);
    socket.on("display_typing", handleTypingStart);

    return () => {
      socket.off("receive_chat_message", handleMessage);
      socket.off("display_typing", handleTypingStart);
    };
  }, [roomId, currentUser]);

  // Auto Scroll
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Payload disesuaikan dengan validateRoomAccess di Backend
    const messageData = {
      room_id: roomId,
      sender_id: currentUser.id,
      sender_name: currentUser.name,
      message: input.trim(),
      userRole: currentUser.role, // Tambahkan ini agar tidak kena 'Akses Ditolak'
      created_at: new Date(),
    };

    socket.emit("send_chat_message", messageData);
    setInput("");
    socket.emit("typing_stop", { room_id: roomId });
  };

  const onInputChange = (e) => {
    setInput(e.target.value);
    if (e.target.value.length > 0) {
      socket.emit("typing_start", { room_id: roomId, sender_name: currentUser.name });
    } else {
      socket.emit("typing_stop", { room_id: roomId });
    }
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 flex items-center gap-3 text-white">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <User size={20} />
        </div>
        <div>
          <h3 className="font-bold text-sm">{adminInfo?.name || "Support Chat"}</h3>
          <p className="text-[10px] text-blue-100 uppercase font-bold tracking-wider">
            {isTyping ? "Sedang mengetik..." : "Terhubung"}
          </p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, index) => {
          const isMe = Number(msg.sender_id) === Number(currentUser.id);
          const isSystem = msg.sender_id === 0;

          if (isSystem) {
            return (
              <div key={index} className="flex justify-center">
                <span className="bg-gray-200 text-gray-500 text-[10px] px-3 py-1 rounded-full uppercase font-bold">
                  {msg.message}
                </span>
              </div>
            );
          }

          return (
            <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm shadow-sm ${
                  isMe
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-white text-gray-800 rounded-tl-none border border-gray-200"
                }`}
              >
                {!isMe && <p className="text-[10px] font-bold mb-1 text-blue-500 uppercase">{msg.sender_name}</p>}
                <p>{msg.message}</p>
                <p className={`text-[9px] mt-1 text-right ${isMe ? "text-blue-200" : "text-gray-400"}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={sendMessage} className="p-4 bg-white border-t border-gray-100 flex items-center gap-2">
        <button type="button" className="p-2 text-gray-400 hover:text-blue-600 transition">
          <Paperclip size={20} />
        </button>
        <input
          type="text"
          value={input}
          onChange={onInputChange}
          placeholder="Tulis pesan..."
          className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 transition outline-none text-black"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="bg-blue-600 p-2 rounded-full text-white hover:bg-blue-700 transition shadow-lg shadow-blue-200 disabled:bg-gray-300 disabled:shadow-none"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}