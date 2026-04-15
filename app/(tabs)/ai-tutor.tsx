import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import { Screen } from "../../src/ui/Screen";
import { useTheme, cardShadow } from "../../src/theme/theme";
import { sendAIMessage } from "../../src/services/aiService";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

const QUICK_STARTERS = [
  "Explain simultaneous equations",
  "How does photosynthesis work?",
  "What is Newton's 2nd law?",
  "Tips for WAEC English essay",
  "Explain osmosis simply",
  "What is Pythagoras theorem?",
];

export default function AiTutorScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<FlatList<Message>>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await sendAIMessage(trimmed);
      const reply =
        res.lastMessage?.trim() ||
        "Sorry, I could not generate a response. Please try again.";
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", text: reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Something went wrong. Please check your connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 14,
              borderBottomColor: colors.border,
              backgroundColor: colors.bg,
            },
          ]}
        >
          <LinearGradient
            colors={
              isDark
                ? ["rgba(247,201,72,0.12)", "transparent"]
                : ["rgba(245,158,11,0.07)", "transparent"]
            }
            style={StyleSheet.absoluteFill}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
          />
          <View
            style={[styles.headerIcon, { backgroundColor: `${colors.primary}18` }]}
          >
            <Ionicons name="sparkles" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              AI Tutor
            </Text>
            <Text style={[styles.headerSub, { color: colors.muted }]}>
              Ask anything about your subjects
            </Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList<Message>
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.messageList,
            { flexGrow: 1 },
          ]}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: true })
          }
          renderItem={({ item, index }) => (
            <MotiView
              from={{ opacity: 0, translateY: 8 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 26 }}
              style={[
                styles.bubbleRow,
                item.role === "user"
                  ? styles.bubbleRowUser
                  : styles.bubbleRowAI,
              ]}
            >
              {item.role === "assistant" && (
                <View
                  style={[
                    styles.aiAvatar,
                    { backgroundColor: `${colors.primary}18` },
                  ]}
                >
                  <Ionicons
                    name="sparkles"
                    size={13}
                    color={colors.primary}
                  />
                </View>
              )}

              {item.role === "user" ? (
                <LinearGradient
                  colors={[colors.primary, isDark ? "#E8B432" : "#D97706"]}
                  style={[styles.bubble, styles.bubbleUser]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.bubbleUserText}>{item.text}</Text>
                </LinearGradient>
              ) : (
                <View
                  style={[
                    styles.bubble,
                    styles.bubbleAI,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                    cardShadow(colors.shadow, isDark),
                  ]}
                >
                  <Text style={[styles.bubbleAIText, { color: colors.text }]}>
                    {item.text}
                  </Text>
                </View>
              )}
            </MotiView>
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              {/* Hero card */}
              <MotiView
                from={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 160, damping: 20 }}
                style={[
                  styles.heroCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  cardShadow(colors.shadow, isDark),
                ]}
              >
                <LinearGradient
                  colors={
                    isDark
                      ? ["rgba(247,201,72,0.12)", "transparent"]
                      : ["rgba(245,158,11,0.08)", "transparent"]
                  }
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                />
                <View
                  style={[
                    styles.heroIcon,
                    { backgroundColor: `${colors.primary}22` },
                  ]}
                >
                  <Ionicons name="sparkles" size={26} color={colors.primary} />
                </View>
                <Text style={[styles.heroTitle, { color: colors.text }]}>
                  Ask me anything
                </Text>
                <Text style={[styles.heroBody, { color: colors.muted }]}>
                  WAEC, NECO, JAMB topics, past questions, exam tips — I'll
                  explain everything clearly.
                </Text>
              </MotiView>

              {/* Quick starters */}
              <View style={styles.starters}>
                {QUICK_STARTERS.map((s, i) => (
                  <MotiView
                    key={s}
                    from={{ opacity: 0, translateY: 6 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 200,
                      damping: 24,
                      delay: i * 50,
                    }}
                  >
                    <Pressable
                      onPress={() => sendMessage(s)}
                      style={({ pressed }) => [
                        styles.starter,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          opacity: pressed ? 0.75 : 1,
                        },
                        cardShadow(colors.shadow, isDark),
                      ]}
                    >
                      <Ionicons
                        name="arrow-forward-circle"
                        size={14}
                        color={colors.primary}
                      />
                      <Text
                        style={[styles.starterText, { color: colors.text }]}
                      >
                        {s}
                      </Text>
                    </Pressable>
                  </MotiView>
                ))}
              </View>
            </View>
          }
        />

        {/* Typing indicator */}
        {loading && (
          <View style={[styles.typingRow, { paddingHorizontal: 18 }]}>
            <View
              style={[
                styles.aiAvatar,
                { backgroundColor: `${colors.primary}18` },
              ]}
            >
              <Ionicons name="sparkles" size={13} color={colors.primary} />
            </View>
            <View
              style={[
                styles.typingBubble,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.typingText, { color: colors.muted }]}>
                Thinking…
              </Text>
            </View>
          </View>
        )}

        {/* Input bar */}
        <View
          style={[
            styles.inputBar,
            {
              paddingBottom: Math.max(insets.bottom, 12),
              borderTopColor: colors.border,
              backgroundColor: isDark
                ? "rgba(11,11,15,0.97)"
                : "rgba(255,255,255,0.97)",
            },
          ]}
        >
          <View
            style={[
              styles.inputWrap,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={input}
              onChangeText={setInput}
              placeholder="Ask your question…"
              placeholderTextColor={colors.muted}
              multiline
              maxLength={1200}
              returnKeyType="send"
              blurOnSubmit
              onSubmitEditing={() => sendMessage(input)}
            />
            <Pressable
              onPress={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: input.trim() ? colors.primary : `${colors.primary}40`,
                },
              ]}
            >
              <Ionicons name="send" size={17} color="#1a1a1a" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18, fontWeight: "900", letterSpacing: -0.3 },
  headerSub: { fontSize: 12, fontWeight: "500", marginTop: 1 },
  messageList: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    gap: 12,
  },
  bubbleRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  bubbleRowUser: { justifyContent: "flex-end" },
  bubbleRowAI: { justifyContent: "flex-start" },
  aiAvatar: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: 20,
    padding: 13,
  },
  bubbleUser: {
    borderBottomRightRadius: 5,
  },
  bubbleAI: {
    borderTopLeftRadius: 5,
    borderWidth: StyleSheet.hairlineWidth,
  },
  bubbleUserText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "600",
    color: "#1a1a1a",
  },
  bubbleAIText: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
  },
  emptyWrap: { gap: 16, paddingTop: 8, paddingBottom: 8 },
  heroCard: {
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    gap: 10,
    alignItems: "center",
    overflow: "hidden",
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  heroTitle: { fontSize: 20, fontWeight: "900", letterSpacing: -0.4 },
  heroBody: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    fontWeight: "500",
  },
  starters: { gap: 8 },
  starter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  starterText: { fontSize: 13.5, fontWeight: "600", flex: 1 },
  typingRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    paddingBottom: 8,
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  typingText: { fontSize: 12.5, fontWeight: "600" },
  inputBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "500",
    maxHeight: 110,
    paddingVertical: 4,
    lineHeight: 21,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});
