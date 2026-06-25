"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import io from "socket.io-client";
import Link from "next/link";
import { FiSend, FiMessageSquare, FiSearch, FiChevronLeft } from "react-icons/fi";

export default function AdminChatDashboard() {
    const socketRef = useRef(null);
    const scrollRef = useRef(null);
    const typingTimeoutRef = useRef(null); // Ref untuk timeout mengetik admin

    const [activeRooms, setActiveRooms] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [adminData, setAdminData] = useState(null);
    const [error, setError] = useState(null);
    const [isUserTyping, setIsUserTyping] = useState(false);
    
    // Tambahkan state untuk search query
    const [searchQuery, setSearchQuery] = useState("");

    // 1. Ambil List Chat (Waiting & Active)
    const fetchActiveRooms = useCallback(async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) return;

            const res = await axios.get("http://localhost:5000/api/chats/admin-chats", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setActiveRooms(res.data || []);
        } catch (err) {
            console.error("Gagal ambil room:", err);
            if (err.response?.status === 403) setError("Akses ditolak: Anda bukan Admin.");
        }
    }, []);

    // 2. Inisialisasi Socket & Global Listeners
    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) setAdminData(JSON.parse(userData));

        if (!socketRef.current) {
            socketRef.current = io("http://localhost:5000", {
                transports: ["websocket"],
                auth: { token: localStorage.getItem("token") }
            });
        }

        fetchActiveRooms();

        const socket = socketRef.current;
        socket.on("admin_sidebar_update", fetchActiveRooms);
        socket.on("new_waiting_chat", fetchActiveRooms);
        socket.on("remove_from_waiting_list", fetchActiveRooms);

        socket.on("chat_error", ({ message }) => {
            setError(message);
            setTimeout(() => setError(null), 4000);
        });

        return () => {
            socket.off("admin_sidebar_update");
            socket.off("new_waiting_chat");
            socket.off("remove_from_waiting_list");
            socket.off("chat_error");
        };
    }, [fetchActiveRooms]);

    // 3. Listener Khusus Chat Aktif (Pesan & Typing)
    useEffect(() => {
        if (!socketRef.current || !activeChat) return;

        const socket = socketRef.current;

        const handleReceiveMessage = (data) => {
            if (data.room_id?.toString() === activeChat.id?.toString()) {
                setMessages((prev) => {
                    if (prev.some((msg) => msg.id === data.id)) return prev;
                    return [...prev, data];
                });
            }
            fetchActiveRooms();
        };

        const handleTyping = (data) => {
            if (data.room_id?.toString() === activeChat.id?.toString()) {
                setIsUserTyping(data.is_typing);
            }
        };

        socket.on("receive_chat_message", handleReceiveMessage);
        socket.on("display_typing", handleTyping);

        return () => {
            socket.off("receive_chat_message", handleReceiveMessage);
            socket.off("display_typing", handleTyping);
        };
    }, [activeChat, fetchActiveRooms]);

    // Auto Scroll
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isUserTyping]);

    // 4. Fungsi Pilih Chat
    const selectChat = async (room) => {
        if (activeChat?.id === room.id) return;
        
        setMessages([]);
        setIsUserTyping(false);
        setActiveChat(room);

        socketRef.current?.emit("join_chat_room", {
            roomId: room.id.toString(),
            userId: adminData.id,
            userRole: adminData.role, 
        });

        try {
            const res = await axios.get(`http://localhost:5000/api/chats/history/${room.id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            setMessages(res.data || []);
        } catch (err) {
            console.error("Gagal ambil history");
        }
    };

    // 5. Ambil Alih Chat (Claim)
    const handleClaimChat = async () => {
        if (!activeChat || !adminData) return;

        try {
            const res = await axios.post(`http://localhost:5000/api/chats/claim/${activeChat.id}`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            
            if (res.data.success) {
                const updatedRoom = { ...activeChat, status: 'active', admin_id: adminData.id };
                setActiveChat(updatedRoom);
                
                socketRef.current?.emit("admin_claim_chat", {
                    roomId: activeChat.id.toString(),
                    adminId: adminData.id,
                    adminName: adminData.name
                });
                
                fetchActiveRooms(); 
            }
        } catch (err) {
            setError(err.response?.data?.message || "Gagal mengambil alih chat.");
        }
    };

    // Fungsi handle typing untuk Admin
    const handleAdminTyping = (e) => {
        const text = e.target.value;
        setInput(text);
        if (!activeChat || !adminData) return;

        // Emit status bahwa admin mulai mengetik
        socketRef.current?.emit("typing_start", {
            room_id: activeChat.id.toString(),
            sender_name: adminData.name,
        });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        
        // Stop status mengetik setelah 2 detik tidak ada aktivitas keyboard
        typingTimeoutRef.current = setTimeout(() => {
            socketRef.current?.emit("typing_stop", { 
                room_id: activeChat.id.toString() 
            });
        }, 2000);
    };

    // 6. Kirim Pesan
    const sendMessage = (e) => {
        e.preventDefault();
        
        if (activeChat.status === "waiting") {
            setError("Silahkan klik 'Ambil Chat' terlebih dahulu.");
            return;
        }

        if (!input.trim() || !activeChat || !adminData) return;

        const messageData = {
            room_id: activeChat.id.toString(),
            sender_id: adminData.id,
            sender_name: adminData.name,
            message: input.trim(),
            userRole: adminData.role 
        };

        socketRef.current.emit("send_chat_message", messageData);
        
        // Hentikan status mengetik secara instan saat pesan dikirim
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        socketRef.current?.emit("typing_stop", { room_id: activeChat.id.toString() });

        setInput("");
    };

    const filteredRooms = activeRooms.filter((room) =>
        room.user_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex h-screen bg-[#F8FAFC] text-slate-900">
            {error && <div className="fixed top-4 right-4 z-50 bg-red-600 text-white px-5 py-3 rounded-xl shadow-lg">⚠️ {error}</div>}

            {/* SIDEBAR */}
            <aside className="w-80 lg:w-96 bg-white border-r border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100">
                    <Link href="/admin/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6">
                        <FiChevronLeft /> <span className="text-xs font-bold uppercase">Dashboard</span>
                    </Link>
                    <h1 className="text-xl font-bold mb-4">Inbox Support</h1>
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Cari user..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 rounded-xl py-2 pl-10 pr-4 text-sm outline-none" 
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto py-2">
                    {filteredRooms.length > 0 ? (
                        filteredRooms.map((room) => (
                            <div
                                key={room.id}
                                onClick={() => selectChat(room)}
                                className={`mx-3 flex items-center gap-4 p-4 rounded-2xl cursor-pointer mb-1 transition ${
                                    activeChat?.id === room.id ? "bg-blue-50" : "hover:bg-slate-50"
                                }`}
                            >
                                <div className="relative">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold border ${
                                        room.status === 'waiting' ? "bg-amber-100 text-amber-600 border-amber-200" : "bg-blue-600 text-white"
                                    }`}>
                                        {room.user_name?.charAt(0)}
                                    </div>
                                    {room.status === "waiting" && <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full animate-ping"></div>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold truncate">{room.user_name}</p>
                                    <p className={`text-xs truncate ${room.status === 'waiting' ? "text-amber-600 font-medium" : "text-slate-400"}`}>
                                        {room.status === 'waiting' ? "Menunggu Bantuan..." : (room.last_message || "Chat aktif")}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-sm text-slate-400 mt-4">User tidak ditemukan</p>
                    )}
                </div>
            </aside>

            {/* MAIN CHAT AREA */}
            <main className="flex-1 flex flex-col bg-white overflow-hidden">
                {activeChat ? (
                    <>
                        <header className="h-[80px] border-b border-slate-100 px-8 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold">
                                    {activeChat.user_name?.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">{activeChat.user_name}</h3>
                                    <span className={`text-[10px] font-bold uppercase ${activeChat.status === 'waiting' ? "text-amber-500" : "text-green-500"}`}>
                                        {activeChat.status === 'waiting' ? "Dalam Antrean" : "Terhubung"}
                                    </span>
                                </div>
                            </div>
                        </header>

                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#FCFDFF]">
                            {messages.map((m, i) => {
                                const isMe = Number(m.sender_id) === Number(adminData?.id);
                                const isSystem = m.sender_id === 0;

                                if (isSystem) {
                                    return (
                                        <div key={i} className="flex justify-center">
                                            <span className="bg-slate-100 text-slate-500 text-[11px] px-3 py-1 rounded-full uppercase font-bold tracking-wider">
                                                {m.message}
                                            </span>
                                        </div>
                                    );
                                }

                                return (
                                    <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[70%] px-5 py-3 rounded-2xl text-[13.5px] shadow-sm ${
                                            isMe ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                                        }`}>
                                            {m.message}
                                        </div>
                                    </div>
                                );
                            })}
                           {isUserTyping && (
                            <div className="flex items-center gap-2 px-2 animate-fade-in">
                                {/* Bubble Tiga Titik */}
                                <div className="flex gap-1 bg-white border border-slate-100 px-3.5 py-3 rounded-2xl rounded-tl-none shadow-sm h-9 items-center justify-center">
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                                </div>
                            </div>
                        )}
                        </div>

                        {/* FOOTER */}
                        <div className="p-6 bg-white border-t border-slate-100">
                            {activeChat.status === "waiting" ? (
                                <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex flex-col items-center">
                                    <p className="text-sm text-amber-700 mb-3 font-medium">Anda belum mengambil percakapan ini.</p>
                                    <button 
                                        onClick={handleClaimChat}
                                        className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-2.5 rounded-xl font-bold text-sm transition shadow-lg shadow-amber-200"
                                    >
                                        Ambil Chat & Balas
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={sendMessage} className="max-w-4xl mx-auto flex items-center gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
                                    <input
                                        value={input}
                                        onChange={handleAdminTyping}
                                        placeholder="Tulis balasan..."
                                        className="flex-1 bg-transparent py-3 px-4 outline-none text-[13px]"
                                    />
                                    <button type="submit" className="bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition">
                                        <FiSend size={18} />
                                    </button>
                                </form>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-50">
                        <FiMessageSquare size={48} className="text-slate-300 mb-4" />
                        <p className="font-bold text-slate-400">Pilih chat untuk melayani pelanggan</p>
                    </div>
                )}
            </main>
        </div>
    );
}