// components/admin/dashboard/LoadingScreen.jsx
"use client";
import { motion } from "framer-motion";
import { LayoutDashboard } from "lucide-react";

export function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="h-screen flex flex-col items-center justify-center bg-white"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="mb-6"
      >
        <LayoutDashboard size={40} className="text-blue-600" strokeWidth={2.5} />
      </motion.div>
      <motion.p
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="font-bold text-blue-600"
      >
        Memasuki Panel Kendali...
      </motion.p>
    </motion.div>
  );
}