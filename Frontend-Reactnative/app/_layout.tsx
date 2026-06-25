// app/_layout.tsx
import { useEffect } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "../store/useAuthStore";

export default function RootLayout() {
  const { isLoggedIn, isLoading, checkPersistedAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // 1. Cek token di memori internal saat aplikasi pertama kali dibuka
  useEffect(() => {
    checkPersistedAuth();
  }, []);

  // 2. Efek untuk handle redirect otomatis (Gatekeeper)
  useEffect(() => {
    if (isLoading) return; // Tunggu sampai proses pengecekan selesai

    const inAppGroup = segments[0] === "(app)";

    if (!isLoggedIn && inAppGroup) {
      // Jika belum login tapi coba masuk ke halaman internal
      router.replace("/(auth)/login");
    } else if (isLoggedIn && !inAppGroup) {
      // Jika sudah login tapi masih di area auth (login/register)
      router.replace("/(app)");
    }
  }, [isLoggedIn, segments, isLoading]);

  // Tampilkan loading spinner bawaan HP saat aplikasi sedang membaca token
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return <Slot />;
}