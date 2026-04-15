import { useFonts as useExpoFonts } from "expo-font";

export function useFonts() {
  // This is a lightweight placeholder so we can evolve typography later.
  const [loaded] = useExpoFonts({});
  return { isReady: loaded };
}

