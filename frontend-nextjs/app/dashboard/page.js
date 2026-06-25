// app/dashboard/page.jsx
"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import io from "socket.io-client";
import toast, { Toaster } from "react-hot-toast";

import Sidebar from "../../components/dashboard/Sidebar";
import ReportCard from "../../components/dashboard/ReportCard";
import RightPanel from "../../components/dashboard/RightPanel";
import ChatWidget from "../../components/ChatWidget.js";

export default function DashboardPage() {
  const socketRef = useRef(null);
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [replyTo, setReplyTo] = useState(null);

  // ─── Auth / logout ───────────────────────────────────────────────────────────
  const handleLogout = useCallback(() => {
    localStorage.clear();
    router.push("/login");
  }, [router]);

  // ─── Fetch reports ───────────────────────────────────────────────────────────
  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:5000/api/reports/public", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // ─── Init: socket + auth ─────────────────────────────────────────────────────
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!storedToken || !storedUser) {
      handleLogout();
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    if (parsedUser.role === "admin" || parsedUser.role === "super_admin") {
      setIsAdmin(true);
      router.push("/admin/dashboard");
      return;
    }

    fetchReports();

    const newSocket = io("http://localhost:5000");
    socketRef.current = newSocket;

    newSocket.on("new_report_submitted", (newReport) => {
      setReports((prev) => {
        const isExist = prev.some((r) => Number(r.id) === Number(newReport.id));
        if (isExist) return prev;
        return [{ ...newReport, id: Number(newReport.id) }, ...prev];
      });
      toast.success("Ada laporan baru masuk!", {
        icon: "🚀",
        style: { borderRadius: "10px", background: "#333", color: "#fff" },
      });
    });

    newSocket.on("status_updated", (updatedData) => {
      setReports((prev) => {
        if (updatedData.status === "rejected") {
          return prev.filter((r) => Number(r.id) !== Number(updatedData.id));
        }
        return prev.map((r) =>
          Number(r.id) === Number(updatedData.id)
            ? {
                ...r,
                status: updatedData.status,
                rejection_reason: updatedData.rejection_reason ?? r.rejection_reason,
              }
            : r
        );
      });

      setSelectedReport((prevSelected) => {
        if (prevSelected && Number(prevSelected.id) === Number(updatedData.id)) {
          if (updatedData.status === "rejected") return null;
          return {
            ...prevSelected,
            status: updatedData.status,
            rejection_reason: updatedData.rejection_reason ?? prevSelected.rejection_reason,
          };
        }
        return prevSelected;
      });

      if (updatedData.status === "approved") {
        toast.success(`Laporan #${updatedData.id} telah disetujui.`, {
          icon: "✅",
          style: { borderRadius: "12px", background: "#333", color: "#fff" },
          duration: 5000,
        });
      } else if (updatedData.status === "rejected") {
        toast.error(
          `Laporan ditolak: "${updatedData.rejection_reason || "Konten tidak sesuai pedoman"}"`,
          {
            icon: "❌",
            style: { borderRadius: "12px", background: "#333", color: "#fff" },
            duration: 5000,
          }
        );
      }
    });

    return () => {
      newSocket.off("new_report_submitted");
      newSocket.off("status_updated");
      newSocket.disconnect();
    };
  }, [handleLogout]);

  // ─── Socket: komentar realtime ────────────────────────────────────────────────
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !selectedReport) return;

    socket.emit("join_report", selectedReport.id);

    const handleReceive = (data) => {
      setComments((prev) => {
        if (data.report_id === selectedReport.id && !prev.some((c) => c.id === data.id)) {
          return [...prev, data];
        }
        return prev;
      });
    };
    const handleUpdate = (updated) => {
      setComments((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    };
    const handleDelete = (id) => {
      setComments((prev) => prev.filter((c) => c.id !== id));
    };

    socket.on("receive_comment", handleReceive);
    socket.on("comment_updated", handleUpdate);
    socket.on("comment_deleted", handleDelete);

    return () => {
      socket.off("receive_comment", handleReceive);
      socket.off("comment_updated", handleUpdate);
      socket.off("comment_deleted", handleDelete);
    };
  }, [selectedReport]);

  // ─── Organized comments (tree) ───────────────────────────────────────────────
  const organizedComments = useMemo(() => {
    const commentMap = {};
    comments.forEach((c) => { commentMap[c.id] = { ...c, replies: [] }; });
    const rootComments = [];
    comments.forEach((c) => {
      if (c.parent_id && commentMap[c.parent_id]) {
        commentMap[c.parent_id].replies.push(commentMap[c.id]);
      } else if (!c.parent_id) {
        rootComments.push(commentMap[c.id]);
      }
    });
    return rootComments;
  }, [comments]);

  // ─── Report actions ───────────────────────────────────────────────────────────
  const handleLikeReport = async (e, reportId) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/reports/${reportId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, likes_count: res.data.likes_count, is_liked: res.data.is_liked }
            : r
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavorite = async (e, reportId) => {
    e.stopPropagation();
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/reports/${reportId}/favorite`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, is_favorited: res.data.is_favorited } : r
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const openReportDetail = async (report) => {
    setSelectedReport(report);
    setComments([]);
    setReplyTo(null);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/comments/${report.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  // ─── Comment actions ──────────────────────────────────────────────────────────
  const handleSendComment = async (text, replyTarget) => {
    if (!text.trim() || !selectedReport) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/comments",
        {
          report_id: selectedReport.id,
          comment_text: text,
          parent_id: replyTarget?.id || null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      socketRef.current?.emit("send_comment", res.data);
      setComments((prev) => [...prev, res.data]);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleVote = async (id, type) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.patch(
        `http://localhost:5000/api/comments/${id}/vote`,
        { type },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments((prev) => prev.map((c) => (c.id === id ? res.data : c)));
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleUpdateComment = async (id, text) => {
    if (!text.trim()) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `http://localhost:5000/api/comments/${id}`,
        { comment_text: text },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      socketRef.current?.emit("update_comment", res.data);
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, ...res.data } : c)));
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm("Hapus komentar ini?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/comments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      socketRef.current?.emit("delete_comment", id);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  // ─── Loading state ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 mb-4" />
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex justify-center overflow-x-hidden text-black font-sans relative">
      <Toaster position="top-right" />

      <div className="w-full max-w-7xl flex">

        {/* Sidebar kiri */}
        <Sidebar user={user} isAdmin={isAdmin} onLogout={handleLogout} />

        {/* Feed utama */}
        <div className="flex-1 md:ml-64 lg:mr-80 w-full max-w-2xl bg-white min-h-screen border-r border-gray-100 shadow-sm">
          <header className="sticky top-0 bg-white/80 backdrop-blur-md p-4 border-b border-gray-100 z-10">
            <h2 className="text-xl font-bold text-gray-900">Aduan Warga</h2>
          </header>

          <div className="divide-y divide-gray-100">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onLike={handleLikeReport}
                onFavorite={handleToggleFavorite}
                onOpenDiscussion={openReportDetail}
              />
            ))}
          </div>
        </div>

        {/* Panel kanan */}
        <RightPanel
          reports={reports}
          selectedReport={selectedReport}
          onCloseReport={() => setSelectedReport(null)}
          organizedComments={organizedComments}
          currentUser={user}
          onVote={handleVote}
          onDelete={handleDeleteComment}
          onUpdate={handleUpdateComment}
          onSendComment={handleSendComment}
          replyTo={replyTo}
          setReplyTo={setReplyTo}
        />
      </div>

      {user && !isAdmin && <ChatWidget user={user} />}
    </div>
  );
}