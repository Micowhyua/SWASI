// "use client";

// import { useState, useEffect } from "react";
// import { User, MessageCircle, ShieldCheck, Loader2, AlertCircle } from "lucide-react";

// export default function AdminList({ onSelectAdmin }) {
//   const [admins, setAdmins] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const fetchAdmins = async () => {
//       try {
//         setLoading(true);
//         setError(null);
        
//         const token = localStorage.getItem("token");
        
//         // Proteksi: Jika tidak ada token, jangan tembak API (pasti 401)
//         if (!token) {
//           throw new Error("Sesi berakhir, silakan login kembali.");
//         }

//         const res = await fetch("http://localhost:5000/api/chats/admins", {
//           method: "GET",
//           headers: {
//             "Authorization": `Bearer ${token}`,
//             "Content-Type": "application/json"
//           }
//         });

//         // Jika response 401/403/500, ini akan ditangkap oleh catch (err)
//         if (!res.ok) {
//           const errorData = await res.json().catch(() => ({}));
//           throw new Error(errorData.message || "Gagal mengambil data admin");
//         }

//         const data = await res.json();
        
//         // Filter tambahan di frontend (Opsional, untuk double-check)
//         // Memastikan hanya role 'admin' yang masuk
//         if (Array.isArray(data)) {
//           const onlyAdmins = data.filter(user => user.role === 'admin');
//           setAdmins(onlyAdmins);
//         } else {
//           setAdmins([]);
//         }
//       } catch (err) {
//         console.error("Fetch error:", err);
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchAdmins();
//   }, []);

//   // Tampilan saat loading
//   if (loading) {
//     return (
//       <div className="flex flex-col items-center justify-center p-12 text-indigo-600 h-[300px]">
//         <Loader2 className="w-8 h-8 animate-spin mb-2" />
//         <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Menghubungkan...</p>
//       </div>
//     );
//   }

//   // Tampilan jika error (Misal 401 Unauthorized)
//   if (error) {
//     return (
//       <div className="p-8 text-center flex flex-col items-center justify-center h-[300px]">
//         <AlertCircle className="text-red-400 mb-2" size={32} />
//         <p className="text-red-500 text-xs font-bold uppercase tracking-tight">{error}</p>
//         <button 
//           onClick={() => window.location.reload()}
//           className="mt-4 text-[10px] font-black text-indigo-600 underline uppercase"
//         >
//           Coba Lagi
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="grid grid-cols-1 gap-3 p-4 max-h-[450px] overflow-y-auto custom-scrollbar bg-slate-50/50">
//       <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 px-1">
//         Petugas Tersedia
//       </p>

//       {admins.length === 0 ? (
//         <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
//           <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
//             <User className="text-slate-300" size={30} />
//           </div>
//           <p className="text-slate-500 text-sm font-black">Admin Offline</p>
//           <p className="text-[10px] text-slate-400 font-medium px-6">
//             Saat ini tidak ada akun dengan role 'admin' yang terdaftar.
//           </p>
//         </div>
//       ) : (
//         admins.map((admin) => (
//           <div
//             key={admin.id}
//             onClick={() => onSelectAdmin(admin)}
//             className="group relative bg-white border border-slate-100 p-4 rounded-[1.5rem] shadow-sm hover:shadow-xl hover:translate-y-[-2px] hover:border-indigo-200 transition-all duration-300 cursor-pointer flex items-center gap-4 active:scale-95"
//           >
//             {/* Avatar dengan Status */}
//             <div className="relative">
//               <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
//                 <span className="font-black text-lg">{admin.name.charAt(0).toUpperCase()}</span>
//               </div>
//               {/* Indikator Online */}
//               <div 
//                 className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
//                   admin.is_online ? 'bg-green-500' : 'bg-slate-300'
//                 }`}
//               ></div>
//             </div>

//             {/* Info Admin */}
//             <div className="flex-1 min-w-0">
//               <div className="flex items-center gap-1.5">
//                 <h4 className="font-black text-slate-800 group-hover:text-indigo-600 transition-colors truncate text-sm">
//                   {admin.name}
//                 </h4>
//                 <ShieldCheck size={14} className="text-indigo-500 flex-shrink-0" />
//               </div>
//               <div className="flex items-center gap-1.5 mt-0.5">
//                  <span className={`text-[9px] font-black uppercase tracking-widest ${admin.is_online ? 'text-green-500' : 'text-slate-400'}`}>
//                     {admin.is_online ? "Online" : "Offline"}
//                  </span>
//               </div>
//             </div>

//             {/* Tombol Chat Ikon */}
//             <div className="bg-slate-50 p-2.5 rounded-xl text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
//               <MessageCircle size={18} />
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   );
// }