import { Redirect } from "expo-router";
import React from "react";

import { useAuthStore } from "../src/state/auth/authStore";

export default function Index() {
  const token = useAuthStore((s) => s.token);
  return <Redirect href={token ? "/(tabs)/home" : "/(auth)/login"} />;
}

