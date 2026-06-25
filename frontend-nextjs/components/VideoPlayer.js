"use client";
import { useEffect, useRef, useState } from "react";

export default function VideoPlayer({ src, onView }) {
  const videoRef = useRef(null);
  const [isViewed, setIsViewed] = useState(false);

  useEffect(() => {
    const options = { threshold: 0.6 }; // Video harus terlihat 60% baru main

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          videoRef.current.play().catch(() => {}); // Play otomatis
          if (!isViewed) {
            onView(); // Panggil fungsi hit views ke backend
            setIsViewed(true);
          }
        } else {
          videoRef.current.pause(); // Pause saat keluar layar
        }
      });
    }, options);

    if (videoRef.current) observer.observe(videoRef.current);
    return () => observer.disconnect();
  }, [isViewed, onView]);

  return (
    <video
      ref={videoRef}
      src={src}
      className="w-full h-full object-cover"
      loop
      muted // Autoplay wajib muted di banyak browser modern
      playsInline
      onClick={(e) => {
        // Toggle play/pause manual saat diklik
        if (videoRef.current.paused) videoRef.current.play();
        else videoRef.current.pause();
      }}
    />
  );
}