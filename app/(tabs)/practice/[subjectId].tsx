import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../../../src/ui/Screen";
import { useTheme, cardShadow } from "../../../src/theme/theme";
import {
  getQuestions,
  submitAnswer,
  type Question,
  type QuestionSession,
} from "../../../src/services/questionService";
import { explainQuestion } from "../../../src/services/aiService";

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

function resolveCorrectOption(correctAnswer: string, options: string[]): string {
  const direct = options.find(
    (o) => o.trim().toUpperCase() === correctAnswer.trim().toUpperCase()
  );
  if (direct) return direct;
  const letter = correctAnswer.trim().toUpperCase();
  if (/^[A-Z]$/.test(letter)) {
    const idx = letter.charCodeAt(0) - 65;
    if (idx >= 0 && idx < options.length) return options[idx];
  }
  return correctAnswer;
}

export default function PracticeSession() {
  const { subjectId, subjectName: paramName } = useLocalSearchParams<{
    subjectId: string;
    subjectName?: string;
  }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [session, setSession] = useState<QuestionSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const loadQuestions = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getQuestions(subjectId, 1, 50);
      setSession(data);
      const firstUnanswered = data.questions.findIndex(
        (q) => !q.progress?.isAnswered
      );
      setCurrentIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
    } catch (e: any) {
      setError(e?.response?.data?.error?.message || "Failed to load questions.");
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => { loadQuestions(); }, [loadQuestions]);

  useEffect(() => {
    setSelected(null);
    setSubmitted(false);
    setIsCorrect(null);
    setCorrectAnswer(null);
    setAiExplanation(null);
  }, [currentIndex]);

  const currentQuestion: Question | undefined = session?.questions[currentIndex];
  const total = session?.questions.length ?? 0;

  const handleSubmit = async () => {
    if (!selected || !currentQuestion?.id || submitting) return;
    setSubmitting(true);
    try {
      const selectedIdx = currentQuestion.options.findIndex((o) => o === selected);
      const userAnswer =
        selectedIdx !== -1
          ? String.fromCharCode(65 + selectedIdx)
          : selected;
      const res = await submitAnswer(currentQuestion.id, userAnswer);
      setSubmitted(true);
      setIsCorrect(res.isCorrect);
      setCorrectAnswer(
        resolveCorrectOption(res.correctAnswer, currentQuestion.options)
      );
      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          questions: prev.questions.map((q, i) =>
            i === currentIndex ? { ...q, progress: res.progress } : q
          ),
        };
      });
      if (res.dailyStatus && res.dailyStatus.questionsRemaining <= 0) {
        Alert.alert(
          "Daily Limit Reached",
          "You've used all 50 free questions today. Come back tomorrow or subscribe for unlimited access."
        );
      }
    } catch (e: any) {
      const code = e?.response?.data?.error?.code;
      if (code === "DAILY_LIMIT_REACHED") {
        Alert.alert(
          "Daily Limit Reached",
          "You've used your free questions for today. Subscribe for unlimited access."
        );
      } else {
        Alert.alert(
          "Error",
          e?.response?.data?.error?.message || "Failed to submit answer."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleExplain = async () => {
    if (!currentQuestion?.id || aiLoading) return;
    setAiLoading(true);
    try {
      const res = await explainQuestion(currentQuestion.id, {
        text: currentQuestion.text,
        options: currentQuestion.options,
        correctAnswer: currentQuestion.correctAnswer ?? "",
        explanation: currentQuestion.explanation,
      });
      setAiExplanation(res.elaboratedExplanation);
    } catch {
      Alert.alert("AI Explanation", "Could not load explanation. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const goNext = () => { if (currentIndex < total - 1) setCurrentIndex((p) => p + 1); };
  const goPrev = () => { if (currentIndex > 0) setCurrentIndex((p) => p - 1); };

  // ── Loading ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <View style={[styles.loadIcon, { backgroundColor: `${colors.primary}18` }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
        <Text style={[styles.loadText, { color: colors.muted }]}>
          Loading questions…
        </Text>
      </View>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <View style={[styles.loadIcon, { backgroundColor: `${colors.danger}18` }]}>
          <Ionicons name="alert-circle" size={32} color={colors.danger} />
        </View>
        <Text style={[styles.loadText, { color: colors.text }]}>{error}</Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.ghostBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
        >
          <Text style={[{ color: colors.text, fontWeight: "800", fontSize: 14 }]}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  // ── Empty ────────────────────────────────────────────────────────────────
  if (!session || total === 0) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.bg }]}>
        <View style={[styles.loadIcon, { backgroundColor: `${colors.primary2}18` }]}>
          <Ionicons name="school" size={32} color={colors.primary2} />
        </View>
        <Text style={[styles.loadText, { color: colors.muted }]}>
          No questions available for this subject yet.
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.ghostBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
        >
          <Text style={[{ color: colors.text, fontWeight: "800", fontSize: 14 }]}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const displaySubjectName = session.subjectName ?? paramName ?? "Practice";
  const progress = (currentIndex + 1) / total;

  return (
    <Screen>
      {/* Full-screen subtle bg */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(139,92,246,0.10)", colors.bg]
            : ["rgba(124,58,237,0.05)", colors.bg]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.4 }}
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 10,
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.surface }, cardShadow(colors.shadow, isDark)]}
        >
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>

        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
            {displaySubjectName}
          </Text>
          <Text style={[styles.qCounter, { color: colors.muted }]}>
            {currentIndex + 1} / {total}
          </Text>
        </View>

        {/* Progress circle */}
        <View
          style={[
            styles.progressPill,
            { backgroundColor: `${colors.primary}18` },
          ]}
        >
          <Text style={[styles.progressPct, { color: colors.primary }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
        <MotiView
          animate={{ width: `${progress * 100}%` as any }}
          transition={{ type: "spring", stiffness: 180, damping: 24 }}
          style={[styles.progressFill, { backgroundColor: colors.primary }]}
        />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 60 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Daily limit banner */}
        {!session.isPaid && session.dailyStatus && (
          <MotiView
            from={{ opacity: 0, translateY: -6 }}
            animate={{ opacity: 1, translateY: 0 }}
            style={[
              styles.limitBanner,
              { backgroundColor: `${colors.warning}14`, borderColor: `${colors.warning}40` },
            ]}
          >
            <Ionicons name="time-outline" size={15} color={colors.warning} />
            <Text style={[styles.limitText, { color: colors.warning }]}>
              {session.dailyStatus.questionsRemaining} of{" "}
              {session.dailyStatus.dailyLimit} free questions remaining
            </Text>
          </MotiView>
        )}

        {/* Question card */}
        {currentQuestion && (
          <MotiView
            key={`q-${currentIndex}`}
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            style={[
              styles.questionCard,
              { backgroundColor: colors.surface },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            {/* Meta row */}
            {(currentQuestion.year || currentQuestion.topic) && (
              <View style={styles.metaRow}>
                {currentQuestion.year ? (
                  <View
                    style={[
                      styles.metaBadge,
                      { backgroundColor: `${colors.primary2}18` },
                    ]}
                  >
                    <Ionicons name="calendar" size={10} color={colors.primary2} />
                    <Text style={[styles.metaText, { color: colors.primary2 }]}>
                      {currentQuestion.year}
                    </Text>
                  </View>
                ) : null}
                {currentQuestion.topic ? (
                  <View
                    style={[
                      styles.metaBadge,
                      {
                          backgroundColor: isDark
                            ? "rgba(255,255,255,0.07)"
                            : "rgba(13,13,18,0.05)",
                        },
                    ]}
                  >
                    <Text
                      style={[styles.metaText, { color: colors.muted }]}
                      numberOfLines={1}
                    >
                      {currentQuestion.topic}
                    </Text>
                  </View>
                ) : null}
              </View>
            )}
            <Text style={[styles.questionText, { color: colors.text }]}>
              {currentQuestion.text}
            </Text>
          </MotiView>
        )}

        {/* Options */}
        {currentQuestion?.options?.map((option, optIdx) => {
          const isSelected = selected === option;
          const isCorrectOpt = submitted && !!correctAnswer && option === correctAnswer;
          const isWrong = submitted && isSelected && !isCorrect;
          const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

          let cardBg = colors.surface;
          let letterBg = isDark ? "rgba(255,255,255,0.07)" : "rgba(13,13,18,0.06)";
          let letterColor = colors.muted;
          let borderHighlight = false;

          if (isCorrectOpt) {
            cardBg = isDark ? "rgba(34,197,94,0.15)" : "rgba(22,163,74,0.08)";
            letterBg = `${colors.success}22`;
            letterColor = colors.success;
            borderHighlight = true;
          } else if (isWrong) {
            cardBg = isDark ? "rgba(244,63,94,0.15)" : "rgba(225,29,72,0.08)";
            letterBg = `${colors.danger}22`;
            letterColor = colors.danger;
            borderHighlight = true;
          } else if (isSelected) {
            cardBg = isDark ? "rgba(247,201,72,0.14)" : "rgba(245,158,11,0.10)";
            letterBg = `${colors.primary}22`;
            letterColor = colors.primary;
            borderHighlight = true;
          }

          return (
            <MotiView
              key={option}
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                stiffness: 220,
                damping: 26,
                delay: optIdx * 40,
              }}
            >
              <Pressable
                onPress={() => !submitted && setSelected(option)}
                disabled={submitted}
                style={({ pressed }) => [
                  styles.optionCard,
                  {
                    backgroundColor: cardBg,
                    borderColor: borderHighlight
                      ? isCorrectOpt
                        ? colors.success
                        : isWrong
                        ? colors.danger
                        : colors.primary
                      : colors.border,
                    borderWidth: borderHighlight ? 1.5 : StyleSheet.hairlineWidth,
                    transform: [{ scale: pressed && !submitted ? 0.985 : 1 }],
                  },
                  !borderHighlight && cardShadow(colors.shadow, isDark),
                ]}
              >
                {/* Letter badge */}
                <View
                  style={[
                    styles.letterBadge,
                    { backgroundColor: letterBg },
                  ]}
                >
                  {isCorrectOpt ? (
                    <Ionicons name="checkmark" size={15} color={colors.success} />
                  ) : isWrong ? (
                    <Ionicons name="close" size={15} color={colors.danger} />
                  ) : (
                    <Text style={[styles.letterText, { color: letterColor }]}>
                      {letter}
                    </Text>
                  )}
                </View>

                <Text
                  style={[
                    styles.optionText,
                    {
                      color: isCorrectOpt
                        ? colors.success
                        : isWrong
                        ? colors.danger
                        : isSelected
                        ? colors.primary
                        : colors.text,
                    },
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            </MotiView>
          );
        })}

        {/* Feedback banner */}
        {submitted && (
          <MotiView
            from={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            style={[
              styles.feedbackBanner,
              {
                backgroundColor: isCorrect
                  ? isDark ? "rgba(34,197,94,0.14)" : "rgba(22,163,74,0.09)"
                  : isDark ? "rgba(244,63,94,0.14)" : "rgba(225,29,72,0.09)",
                borderColor: isCorrect ? `${colors.success}60` : `${colors.danger}60`,
              },
            ]}
          >
            <View
              style={[
                styles.feedbackIcon,
                {
                  backgroundColor: isCorrect
                    ? `${colors.success}22`
                    : `${colors.danger}22`,
                },
              ]}
            >
              <Ionicons
                name={isCorrect ? "checkmark-circle" : "close-circle"}
                size={22}
                color={isCorrect ? colors.success : colors.danger}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.feedbackTitle,
                  { color: isCorrect ? colors.success : colors.danger },
                ]}
              >
                {isCorrect ? "Correct!" : "Incorrect"}
              </Text>
              {!isCorrect && (
                <Text style={[styles.feedbackSub, { color: colors.muted }]}>
                  The correct answer is highlighted in green.
                </Text>
              )}
            </View>
          </MotiView>
        )}

        {/* AI Explain button */}
        {submitted && !aiExplanation && (
          <Pressable
            onPress={handleExplain}
            disabled={aiLoading}
            style={({ pressed }) => [
              styles.aiBtn,
              {
                backgroundColor: isDark
                  ? "rgba(247,201,72,0.09)"
                  : "rgba(245,158,11,0.07)",
                borderColor: `${colors.primary}44`,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            {aiLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <View
                style={[
                  styles.aiBtnIcon,
                  { backgroundColor: `${colors.primary}22` },
                ]}
              >
                <Ionicons name="sparkles" size={14} color={colors.primary} />
              </View>
            )}
            <Text style={[styles.aiBtnText, { color: colors.primary }]}>
              {aiLoading ? "Getting explanation…" : "Explain with AI"}
            </Text>
          </Pressable>
        )}

        {/* AI explanation card */}
        {aiExplanation ? (
          <MotiView
            from={{ opacity: 0, translateY: 8 }}
            animate={{ opacity: 1, translateY: 0 }}
            style={[
              styles.aiCard,
              {
                backgroundColor: isDark
                  ? "rgba(247,201,72,0.07)"
                  : "rgba(245,158,11,0.05)",
                borderColor: `${colors.primary}33`,
              },
            ]}
          >
            <View style={styles.aiCardHeader}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={[styles.aiCardTitle, { color: colors.primary }]}>
                AI Explanation
              </Text>
            </View>
            <Text
              style={[styles.aiCardBody, { color: colors.text }]}
            >
              {aiExplanation}
            </Text>
          </MotiView>
        ) : null}

        {/* Navigation */}
        <View style={styles.navRow}>
          <Pressable
            onPress={goPrev}
            disabled={currentIndex === 0}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: currentIndex === 0 ? 0.35 : 1,
              },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <Ionicons name="chevron-back" size={18} color={colors.text} />
            <Text style={[styles.navBtnText, { color: colors.text }]}>
              Prev
            </Text>
          </Pressable>

          {submitted ? (
            <Pressable
              onPress={goNext}
              disabled={currentIndex >= total - 1}
              style={({ pressed }) => [
                styles.submitBtn,
                {
                  opacity:
                    currentIndex >= total - 1 || pressed ? 0.5 : 1,
                },
              ]}
            >
              <LinearGradient
                colors={[colors.primary, isDark ? "#E8B432" : "#D97706"]}
                style={styles.submitGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.submitText}>Next</Text>
                <Ionicons name="chevron-forward" size={16} color="#1a1a1a" />
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleSubmit}
              disabled={!selected || submitting}
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: !selected || submitting || pressed ? 0.5 : 1 },
              ]}
            >
              <LinearGradient
                colors={[colors.primary, isDark ? "#E8B432" : "#D97706"]}
                style={styles.submitGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#1a1a1a" />
                ) : (
                  <Text style={styles.submitText}>Submit</Text>
                )}
              </LinearGradient>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Loading / error states
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 16,
  },
  loadIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  loadText: { fontSize: 15, fontWeight: "600", textAlign: "center" },
  ghostBtn: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectName: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  qCounter: { fontSize: 12, fontWeight: "600" },
  progressPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  progressPct: { fontSize: 12, fontWeight: "800" },
  // Progress bar
  progressTrack: {
    height: 4,
    overflow: "hidden",
  },
  progressFill: { height: 4 },
  // Scroll body
  scroll: {
    padding: 18,
    gap: 14,
  },
  limitBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  limitText: { flex: 1, fontSize: 12.5, fontWeight: "700" },
  // Question card
  questionCard: {
    borderRadius: 24,
    padding: 20,
    gap: 12,
  },
  metaRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  metaText: { fontSize: 11, fontWeight: "700" },
  questionText: {
    fontSize: 15.5,
    lineHeight: 24,
    fontWeight: "600",
    letterSpacing: -0.1,
  },
  // Option buttons
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    padding: 14,
    minHeight: 60,
  },
  letterBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  letterText: {
    fontSize: 14,
    fontWeight: "900",
  },
  optionText: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 20,
    fontWeight: "600",
  },
  // Feedback
  feedbackBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
  },
  feedbackIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackTitle: { fontSize: 15, fontWeight: "900", letterSpacing: -0.2 },
  feedbackSub: { fontSize: 12.5, fontWeight: "500", marginTop: 2 },
  // AI buttons / card
  aiBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  aiBtnIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  aiBtnText: { fontSize: 13.5, fontWeight: "800" },
  aiCard: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 10,
  },
  aiCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  aiCardTitle: { fontSize: 12.5, fontWeight: "800" },
  aiCardBody: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: "500",
  },
  // Navigation
  navRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  navBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    height: 50,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  navBtnText: { fontSize: 14, fontWeight: "800" },
  submitBtn: { flex: 1 },
  submitGrad: {
    height: 50,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  submitText: {
    fontSize: 15,
    fontWeight: "900",
    color: "#1a1a1a",
    letterSpacing: -0.2,
  },
});
