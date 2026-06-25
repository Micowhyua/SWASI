// components/dashboard/MediaTracker.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function MediaTracker({ children, reportId, mediaType }) {
  const elementRef = useRef(null);
  const [hasIncrementedView, setHasIncrementedView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasIncrementedView) {
            handleIncrementView(reportId);
            setHasIncrementedView(true);
            if (mediaType === "video") {
              elementRef.current?.querySelector("video")?.play().catch(() => {});
            }
          } else if (!entry.isIntersecting && mediaType === "video") {
            elementRef.current?.querySelector("video")?.pause();
          }
        });
      },
      { threshold: 0.6 }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [reportId, hasIncrementedView, mediaType]);

  const handleIncrementView = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/reports/${id}/view`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (_) {}
  };

  return (
    <div ref={elementRef} className="w-full h-full">
      {children}
    </div>
  );
}