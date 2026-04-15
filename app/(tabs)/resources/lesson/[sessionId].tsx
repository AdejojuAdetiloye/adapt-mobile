import { useLocalSearchParams, router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";

import { useTheme } from "../../../../src/theme/theme";
import {
  getNextSegment,
  askLessonQuestion,
  LessonSegment,
} from "../../../../src/services/learnService";

type Message =
  | { kind: "segment"; segment: LessonSegment }
  | { kind: "q"; text: string }
  | { kind: "a"; text: string }
  | { kind: "loading" };

const SEGMENT_LABELS: Record<string, { icon: string; color: string }> = {
  explanation: { icon: "book", color: "#6366f1" },
  example: { icon: "flask", color: "#f59e0b" },
  checkpoint: { icon: "checkmark-circle", color: "#10b981" },
  summary: { icon: "layers", color: "#8b5cf6" },
};

export default function AILessonScreen() {
  const { sessionId, topicTitle } = useLocalSearchParams<{
    sessionId: string;
    topicTitle?: string;
  }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [state, setState] = useState("");
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addMessage = (m: Message) =>
    setMessages((prev) => prev.filter((x) => x.kind !== "loading").concat(m));

  const loadNext = async () => {
    if (!sessionId || busy) return;
    setBusy(true);
    setMessages((prev) => [...prev, { kind: "loading" }]);
    try {
      const res = await getNextSegment(sessionId);
      if (res.segment) {
        addMessage({ kind: "segment", segment: res.segment });
      }
      setHasMore(res.hasMore);
      setState(res.state);
    } catch (e: any) {
      setMessages((prev) => prev.filter((x) => x.kind !== "loading"));
      setError(e?.response?.data?.error?.message || "Could not load next segment.");
    } finally {
      setBusy(false);
    }
  };

  const askQuestion = async () => {
    if (!question.trim() || busy || !sessionId) return;
    const text = question.trim();
    setQuestion("");
    setMessages((prev) => [
      ...prev,
      { kind: "q", text },
      { kind: "loading" },
    ]);
    setBusy(true);
    try {
      const res = await askLessonQuestion(sessionId, text);
      addMessage({ kind: "a", text: res.answer });
    } catch (e: any) {
      addMessage({
        kind: "a",
        text: "Sorry, I couldn't answer that. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadNext();
  }, []);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 200);
  }, [messages]);

  const userBubble = isDark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.06)";

  return (
    <KeyboardAvoidingView
      style={[styles.wrap, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={insets.top + 60}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {topicTitle ? decodeURIComponent(topicTitle) : "AI Lesson"}
          </Text>
          {state ? (
            <Text style={[styles.headerSub, { color: colors.muted }]}>
              {state.replace("_", " ")}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Messages */}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          padding: 16,
          gap: 12,
          paddingBottom: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg, i) => {
          if (msg.kind === "loading") {
            return (
              <View key={`load-${i}`} style={styles.loadingDots}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            );
          }
          if (msg.kind === "segment") {
            const meta = SEGMENT_LABELS[msg.segment.type] ?? {
              icon: "document-text",
              color: colors.primary,
            };
            return (
              <MotiView
                key={`seg-${i}`}
                from={{ opacity: 0, translateY: 8 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "timing", duration: 340 }}
                style={[
                  styles.segCard,
                  {
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.05)"
                      : "#fff",
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.segLabel,
                    { backgroundColor: `${meta.color}1a` },
                  ]}
                >
                  <Ionicons
                    name={meta.icon as any}
                    size={14}
                    color={meta.color}
                  />
                  <Text
                    style={[styles.segLabelText, { color: meta.color }]}
                  >
                    {msg.segment.type.charAt(0).toUpperCase() +
                      msg.segment.type.slice(1)}
                  </Text>
                </View>
                <Text style={[styles.segText, { color: colors.text }]}>
                  {msg.segment.text}
                </Text>
              </MotiView>
            );
          }
          if (msg.kind === "q") {
            return (
              <MotiView
                key={`q-${i}`}
                from={{ opacity: 0, translateX: 20 }}
                animate={{ opacity: 1, translateX: 0 }}
                style={[
                  styles.qBubble,
                  { backgroundColor: colors.primary },
                ]}
              >
                <Text style={styles.qText}>{msg.text}</Text>
              </MotiView>
            );
          }
          if (msg.kind === "a") {
            return (
              <MotiView
                key={`a-${i}`}
                from={{ opacity: 0, translateX: -10 }}
                animate={{ opacity: 1, translateX: 0 }}
                style={[
                  styles.aBubble,
                  { backgroundColor: userBubble, borderColor: colors.border },
                ]}
              >
                <Ionicons name="sparkles" size={14} color={colors.primary} />
                <Text style={[styles.aText, { color: colors.text }]}>
                  {msg.text}
                </Text>
              </MotiView>
            );
          }
          return null;
        })}

        {error ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>
            {error}
          </Text>
        ) : null}

        {!hasMore && state !== "" && (
          <View
            style={[
              styles.doneBanner,
              {
                backgroundColor: `${colors.success}18`,
                borderColor: `${colors.success}44`,
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[styles.doneText, { color: colors.success }]}>
              Lesson complete! Ask any questions below.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom controls */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + 10,
            borderTopColor: colors.border,
            backgroundColor: colors.bg,
          },
        ]}
      >
        {hasMore && (
          <Pressable
            onPress={loadNext}
            disabled={busy}
            style={({ pressed }) => [
              styles.nextBtn,
              { backgroundColor: colors.primary, opacity: busy || pressed ? 0.75 : 1 },
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#151515" size="small" />
            ) : (
              <>
                <Text style={styles.nextBtnText}>Next</Text>
                <Ionicons name="chevron-forward" size={16} color="#151515" />
              </>
            )}
          </Pressable>
        )}

        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: isDark
                ? "rgba(255,255,255,0.07)"
                : "rgba(0,0,0,0.05)",
              borderColor: colors.border,
            },
          ]}
        >
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask a question…"
            placeholderTextColor={colors.muted}
            style={[styles.input, { color: colors.text }]}
            onSubmitEditing={askQuestion}
            returnKeyType="send"
            multiline
          />
          <Pressable
            onPress={askQuestion}
            disabled={!question.trim() || busy}
            style={[
              styles.sendBtn,
              {
                backgroundColor: question.trim()
                  ? colors.primary
                  : `${colors.primary}40`,
              },
            ]}
          >
            <Ionicons name="send" size={16} color="#151515" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
  },
  headerTitle: { fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  headerSub: { fontSize: 11, fontWeight: "600", textTransform: "capitalize" },
  loadingDots: {
    alignSelf: "flex-start",
    padding: 8,
  },
  segCard: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 8,
  },
  segLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  segLabelText: { fontSize: 11, fontWeight: "800" },
  segText: { fontSize: 14, lineHeight: 21, fontWeight: "500" },
  qBubble: {
    alignSelf: "flex-end",
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomRightRadius: 5,
  },
  qText: { fontSize: 13.5, fontWeight: "700", color: "#151515" },
  aBubble: {
    flexDirection: "row",
    gap: 8,
    alignSelf: "flex-start",
    maxWidth: "88%",
    padding: 12,
    borderRadius: 16,
    borderBottomLeftRadius: 5,
    borderWidth: StyleSheet.hairlineWidth,
  },
  aText: { flex: 1, fontSize: 13.5, fontWeight: "500", lineHeight: 20 },
  errorText: { fontSize: 13, fontWeight: "600", textAlign: "center" },
  doneBanner: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  doneText: { flex: 1, fontSize: 13, fontWeight: "700" },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 12,
    gap: 8,
  },
  nextBtn: {
    height: 44,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  nextBtnText: { fontSize: 14, fontWeight: "900", color: "#151515" },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "600",
    maxHeight: 80,
    paddingVertical: 4,
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
