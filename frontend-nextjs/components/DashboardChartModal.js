"use client";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { X, Download, RefreshCw, BarChart2 } from "lucide-react";
import PieChartComponent from "./PieChartComponent";
// Menggunakan html-to-image untuk mengatasi parsing warna 'lab'
import { toPng } from "html-to-image"; 
import jsPDF from "jspdf";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function DashboardChartModal({ isOpen, onClose }) {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const printAreaRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchChartData();
    }
  }, [isOpen]);

  const fetchChartData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/reports/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const rawData = res.data.data; 

      const formattedData = [
        { name: "Pending", value: Number(rawData.pending || 0) },
        { name: "Approved", value: Number(rawData.approved || 0) },
        { name: "Rejected", value: Number(rawData.rejected || 0) }
      ];

      setChartData(formattedData);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data grafik. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

 const handleExportPDF = async () => {
    const element = printAreaRef.current;
    if (!element) return;

    try {
      setLoading(true);

      // Render elemen HTML menjadi base64 gambar PNG murni
      const dataUrl = await toPng(element, {
        quality: 0.95, // Sedikit diturunkan ke 0.95 untuk optimasi memori
        backgroundColor: "#ffffff",
        
        // 1. TAMBAHKAN INI: Lewati error resource CSS/Font luar yang gagal dimuat (CORS)
        skipFonts: true, 
        style: {
          fontFamily: "sans-serif", // Paksa fallback font aman jika font utama terkena CORS
        },
        
        // 2. Jaga-jaga jika ada gambar luar di dalam area cetak
        cacheBust: true, 

        filter: (node) => {
          // Menyembunyikan elemen tooltip bawaan chart agar tidak merusak cetakan
          if (node.classList && (
            node.classList.contains('recharts-tooltip-wrapper') || 
            node.classList.contains('chartjs-tooltip')
          )) {
            return false;
          }
          return true;
        }
      });
      
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210; // Lebar standar kertas A4 dalam mm
      
      const img = new Image();
      img.src = dataUrl;
      img.onload = () => {
        // Hitung rasio tinggi otomatis agar dokumen tidak gepeng
        const imgHeight = (img.height * imgWidth) / img.width;
        
        pdf.addImage(dataUrl, "PNG", 0, 0, imgWidth, imgHeight);
        pdf.save(`Laporan_Statistik_${new Date().toISOString().split('T')[0]}.pdf`);
        setLoading(false);
      };

    } catch (err) {
      setLoading(false);
      alert("Gagal mengekspor PDF karena pembatasan keamanan browser. Silakan coba lagi.");
      console.error("Detail Error Ekspor:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-slate-800">
            <BarChart2 className="text-blue-600" size={22} />
            <h3 className="font-black text-lg leading-tight">Analisis Grafik Aduan</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-slate-100 hover:bg-red-50 hover:text-red-500 rounded-xl transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Konten Utama / Area Cetak */}
        <div className="flex-1 overflow-y-auto p-6" ref={printAreaRef}>
          {/* Header Internal PDF */}
          <div className="mb-6 border-b pb-4 border-slate-100">
            <h2 className="text-xl font-black text-slate-800">LAPORAN DATA STATISTIK ADUAN</h2>
            <p className="text-xs text-slate-400 font-bold mt-1">
              Dicetak pada: {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>

          {loading && chartData.length === 0 && (
            <div className="py-20 flex flex-col items-center justify-center text-blue-600">
              <RefreshCw className="animate-spin mb-2" size={32} />
              <p className="text-sm font-bold animate-pulse">Menghitung data...</p>
            </div>
          )}

          {error && (
            <div className="py-20 text-center text-red-500 font-bold text-sm">
              <p>{error}</p>
              <button onClick={fetchChartData} className="mt-4 px-4 py-2 bg-slate-100 rounded-xl text-xs hover:bg-slate-200 transition">
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !error && chartData.length === 0 && (
            <p className="py-20 text-center text-slate-400 font-bold text-sm">Tidak ada data untuk ditampilkan.</p>
          )}

          {chartData.length > 0 && (
            <div className="space-y-6">
              {/* Grafik */}
              <PieChartComponent data={chartData} />

              {/* Tabel Data Statistik */}
              <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-black tracking-wider text-slate-400 uppercase border-b border-slate-100">
                      <th className="px-4 py-3">Status Laporan</th>
                      <th className="px-4 py-3 text-right">Jumlah Kasus</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartData.map((item, index) => (
                      <tr key={index} className="border-b border-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-50/50">
                        <td className="px-4 py-3 flex items-center gap-2">
                          <span>{item.name}</span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-900 text-sm">{item.value}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50/80 font-black text-xs text-slate-800 border-t border-slate-100">
                      <td className="px-4 py-3">TOTAL KESELURUHAN</td>
                      <td className="px-4 py-3 text-right font-mono text-sm">
                        {chartData.reduce((acc, curr) => acc + curr.value, 0)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Modal / Tombol Aksi */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition"
          >
            Tutup
          </button>
          <button
            disabled={loading || error || chartData.length === 0}
            onClick={handleExportPDF}
            className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition disabled:opacity-50 shadow-md shadow-blue-100"
          >
            <Download size={14} /> {loading ? "Memproses..." : "Cetak PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}
