export const env = {
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_URL?.trim() ||
    // Fallback: production API URL for real devices (Expo Go cannot reach your PC's localhost)
    "https://adapt-backend-urlw.onrender.com",
};

