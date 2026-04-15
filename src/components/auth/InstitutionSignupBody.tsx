import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { SignupChrome } from "./SignupChrome";
import { AuthField } from "../../ui/auth/AuthField";
import { useTheme } from "../../theme/theme";
import { me, register, registerLecturer } from "../../services/authService";
import {
  getDepartments,
  getInstitutions,
  searchInstitutions,
  type Department,
  type Institution,
} from "../../services/institutionService";
import { useAuthStore } from "../../state/auth/authStore";
import { parseApiError } from "../../utils/apiError";

const INSTITUTION_TYPES: { value: Institution["type"]; label: string }[] = [
  { value: "university", label: "University" },
  { value: "polytechnic", label: "Polytechnic" },
  { value: "college", label: "College" },
  { value: "secondary", label: "Secondary" },
];

type Mode = "student" | "lecturer";

type Props = {
  mode: Mode;
  formTitle: string;
  formSub: string;
};

export function InstitutionSignupBody({ mode, formTitle, formSub }: Props) {
  const { colors, isDark } = useTheme();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  const [institutionId, setInstitutionId] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  const [institutionType, setInstitutionType] = useState<Institution["type"]>("university");
  const [departmentId, setDepartmentId] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [useCustomInstitution, setUseCustomInstitution] = useState(false);

  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Institution[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [typeModal, setTypeModal] = useState(false);
  const [deptModal, setDeptModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "lecturer") return;
    getInstitutions().then(setInstitutions).catch(() => setInstitutions([]));
  }, [mode]);

  useEffect(() => {
    if (mode !== "lecturer") return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(() => {
      searchInstitutions(q).then(setSearchResults).catch(() => setSearchResults([]));
    }, 320);
    return () => clearTimeout(t);
  }, [searchQuery, mode]);

  useEffect(() => {
    if (mode !== "lecturer") return;
    if (institutionId && !useCustomInstitution) {
      getDepartments(institutionId).then(setDepartments).catch(() => setDepartments([]));
    } else {
      setDepartments([]);
      setDepartmentId("");
    }
  }, [institutionId, useCustomInstitution, mode]);

  const listToShow = searchQuery.trim().length >= 2 ? searchResults : institutions;
  const selectedSchool = institutions.find((i) => i.id === institutionId) ?? searchResults.find((i) => i.id === institutionId);

  function clearSchoolSelection() {
    setInstitutionId("");
    setSearchQuery("");
    setDepartmentId("");
    setDepartmentName("");
  }

  async function onSubmit() {
    setError(null);

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in your name, email and password.");
      return;
    }

    /** Students type school + department manually (no institution list / dropdowns). */
    if (mode === "student") {
      if (!institutionName.trim()) {
        setError("Please enter your school name.");
        return;
      }
      if (!departmentName.trim()) {
        setError("Please enter your department.");
        return;
      }

      setBusy(true);
      try {
        const res = await register(name.trim(), email.trim(), password, {
          institutionName: institutionName.trim(),
          institutionType,
          departmentName: departmentName.trim(),
        });
        setToken(res.accessToken ?? res.token ?? null);
        const user = await me().catch(() => res.user);
        setUser({
          id: user.id ?? (user as { _id?: string })._id,
          email: user.email,
          name: user.name,
          role: user.role,
        });
        router.replace("/(tabs)/home");
      } catch (e: unknown) {
        setError(parseApiError(e, "We could not create your account. Please try again."));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!useCustomInstitution && !institutionId) {
      setError("Please select your school.");
      return;
    }

    if (useCustomInstitution && !institutionName.trim()) {
      setError("Please enter your school name.");
      return;
    }

    const hasDepartmentFromList =
      !useCustomInstitution &&
      institutionId &&
      (departmentId || (departments.length === 0 && departmentName.trim()));
    const hasDepartmentCustom = useCustomInstitution && departmentName.trim();
    if (!hasDepartmentFromList && !hasDepartmentCustom) {
      setError(
        useCustomInstitution
          ? "Please enter your department."
          : departments.length === 0
            ? "Please enter your department name."
            : "Please select your department."
      );
      return;
    }

    const deptName = departmentName.trim();
    const baseOptions = {
      institutionId: useCustomInstitution ? undefined : institutionId || undefined,
      institutionName: useCustomInstitution ? institutionName.trim() : undefined,
      institutionType,
      departmentId: departmentId || undefined,
      departmentName: useCustomInstitution
        ? deptName
        : departments.length === 0
          ? deptName
          : "General",
    };

    setBusy(true);
    try {
      const res = await registerLecturer(name.trim(), email.trim(), password, baseOptions);
      setToken(res.accessToken ?? res.token ?? null);
      const user = await me().catch(() => res.user);
      setUser({
        id: user.id ?? (user as { _id?: string })._id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      router.replace("/(tabs)/home");
    } catch (e: unknown) {
      setError(parseApiError(e, "We could not create your account. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const institutionTypeLabel = INSTITUTION_TYPES.find((x) => x.value === institutionType)?.label ?? "University";

  return (
    <SignupChrome
      formTitle={formTitle}
      formSub={formSub}
      backHref="/(auth)/signup"
      backLabel="← Back to account type"
    >
      <AuthField
        icon="person-outline"
        value={name}
        onChangeText={setName}
        placeholder="Full name"
        autoCapitalize="words"
      />
      <AuthField
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="Email address"
        keyboardType="email-address"
      />
      <AuthField
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secure
        secureVisible={passwordVisible}
        onToggleSecureVisible={() => setPasswordVisible((v) => !v)}
      />

      {mode === "student" ? (
        <>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>School & department</Text>
          <Text style={[styles.helper, { color: colors.muted }]}>
            Type your school and department — they don&apos;t need to match a preset list.
          </Text>

          <Pressable
            onPress={() => setTypeModal(true)}
            style={[
              styles.selectRow,
              {
                backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(13,13,18,0.04)",
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.selectLabel, { color: colors.muted }]}>Institution type</Text>
            <Text style={[styles.selectValue, { color: colors.text }]}>{institutionTypeLabel}</Text>
            <Ionicons name="chevron-down" size={18} color={colors.muted} />
          </Pressable>

          <AuthField
            icon="business-outline"
            value={institutionName}
            onChangeText={setInstitutionName}
            placeholder="School name"
            autoCapitalize="words"
          />
          <AuthField
            icon="school-outline"
            value={departmentName}
            onChangeText={setDepartmentName}
            placeholder="Department (e.g. Computer Science)"
            autoCapitalize="words"
          />
        </>
      ) : (
        <>
          <Text style={[styles.sectionLabel, { color: colors.muted }]}>School</Text>

          <Pressable
            onPress={() => setUseCustomInstitution((v) => !v)}
            style={styles.checkboxRow}
          >
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: useCustomInstitution ? colors.primary : colors.border,
                  backgroundColor: useCustomInstitution ? `${colors.primary}28` : "transparent",
                },
              ]}
            >
              {useCustomInstitution ? (
                <Ionicons name="checkmark" size={14} color={colors.primary} />
              ) : null}
            </View>
            <Text style={[styles.checkboxLabel, { color: colors.text }]}>My school is not in the list</Text>
          </Pressable>

          {useCustomInstitution ? (
            <>
              <Pressable
                onPress={() => setTypeModal(true)}
                style={[
                  styles.selectRow,
                  {
                    backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(13,13,18,0.04)",
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.selectLabel, { color: colors.muted }]}>Institution type</Text>
                <Text style={[styles.selectValue, { color: colors.text }]}>{institutionTypeLabel}</Text>
                <Ionicons name="chevron-down" size={18} color={colors.muted} />
              </Pressable>

              <AuthField
                icon="business-outline"
                value={institutionName}
                onChangeText={setInstitutionName}
                placeholder="School name"
                autoCapitalize="words"
              />
              <AuthField
                icon="school-outline"
                value={departmentName}
                onChangeText={setDepartmentName}
                placeholder="Department (e.g. Computer Science)"
                autoCapitalize="words"
              />
            </>
          ) : (
            <>
              {institutionId && selectedSchool ? (
                <View
                  style={[
                    styles.selectedSchool,
                    { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}35` },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.selectedSchoolLabel, { color: colors.muted }]}>Selected school</Text>
                    <Text style={[styles.selectedSchoolName, { color: colors.text }]} numberOfLines={2}>
                      {selectedSchool.name}
                    </Text>
                  </View>
                  <Pressable onPress={clearSchoolSelection} hitSlop={8}>
                    <Text style={{ color: colors.primary, fontWeight: "800", fontSize: 13 }}>Change</Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <AuthField
                    icon="search-outline"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search or pick your school"
                    autoCapitalize="words"
                  />
                  {listToShow.length > 0 ? (
                    <ScrollView
                      style={[styles.instList, { borderColor: colors.border }]}
                      nestedScrollEnabled
                      keyboardShouldPersistTaps="handled"
                    >
                      {listToShow.map((inst) => (
                        <Pressable
                          key={inst.id}
                          onPress={() => {
                            setInstitutionId(inst.id);
                            setSearchQuery("");
                            setDepartmentId("");
                            setDepartmentName("");
                          }}
                          style={({ pressed }) => [
                            styles.instRow,
                            { borderBottomColor: colors.border, opacity: pressed ? 0.75 : 1 },
                          ]}
                        >
                          <Text style={[styles.instName, { color: colors.text }]} numberOfLines={2}>
                            {inst.name}
                          </Text>
                          <Text style={[styles.instType, { color: colors.muted }]}>{inst.type}</Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  ) : null}
                </>
              )}

              {institutionId && departments.length > 0 ? (
                <Pressable
                  onPress={() => setDeptModal(true)}
                  style={[
                    styles.selectRow,
                    {
                      backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(13,13,18,0.04)",
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.selectLabel, { color: colors.muted }]}>Department</Text>
                  <Text style={[styles.selectValue, { color: colors.text }]} numberOfLines={1}>
                    {departmentId
                      ? departments.find((d) => d.id === departmentId)?.name ?? "Select department"
                      : "Select department"}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color={colors.muted} />
                </Pressable>
              ) : null}

              {institutionId && departments.length === 0 ? (
                <AuthField
                  icon="school-outline"
                  value={departmentName}
                  onChangeText={setDepartmentName}
                  placeholder="Department (e.g. Computer Science)"
                  autoCapitalize="words"
                />
              ) : null}
            </>
          )}
        </>
      )}

      {error ? (
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          style={[
            styles.errorBox,
            {
              backgroundColor: `${colors.danger}18`,
              borderColor: `${colors.danger}40`,
            },
          ]}
        >
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        </MotiView>
      ) : null}

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        style={({ pressed }) => [styles.submitBtn, { opacity: pressed ? 0.88 : 1 }]}
      >
        <LinearGradient
          colors={isDark ? [colors.primary, "#E8B432"] : [colors.primary, "#D97706"]}
          style={styles.submitGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {busy ? (
            <ActivityIndicator color="#1a1a1a" />
          ) : (
            <Text style={styles.submitText}>{mode === "student" ? "Sign up" : "Create lecturer account"}</Text>
          )}
        </LinearGradient>
      </Pressable>

      <Modal visible={typeModal} transparent animationType="fade" onRequestClose={() => setTypeModal(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setTypeModal(false)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>Institution type</Text>
            {INSTITUTION_TYPES.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => {
                  setInstitutionType(opt.value);
                  setTypeModal(false);
                }}
                style={[styles.modalRow, { borderBottomColor: colors.border }]}
              >
                <Text style={{ color: colors.text, fontWeight: "600", fontSize: 15 }}>{opt.label}</Text>
                {institutionType === opt.value ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                ) : null}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      {mode === "lecturer" ? (
        <Modal visible={deptModal} transparent animationType="fade" onRequestClose={() => setDeptModal(false)}>
          <Pressable style={styles.modalBackdrop} onPress={() => setDeptModal(false)}>
            <Pressable
              style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>Department</Text>
              <ScrollView style={{ maxHeight: 320 }}>
                {departments.map((d) => (
                  <Pressable
                    key={d.id}
                    onPress={() => {
                      setDepartmentId(d.id);
                      setDepartmentName("");
                      setDeptModal(false);
                    }}
                    style={[styles.modalRow, { borderBottomColor: colors.border }]}
                  >
                    <Text style={{ color: colors.text, fontWeight: "600", fontSize: 15 }}>{d.name}</Text>
                    {departmentId === d.id ? (
                      <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                    ) : null}
                  </Pressable>
                ))}
              </ScrollView>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </SignupChrome>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontSize: 12, fontWeight: "700", letterSpacing: 0.3, marginTop: 2 },
  helper: { fontSize: 13, fontWeight: "500", lineHeight: 19, marginTop: -4, marginBottom: 4 },
  checkboxRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth * 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxLabel: { fontSize: 14, fontWeight: "600", flex: 1 },
  selectRow: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectLabel: { fontSize: 12, fontWeight: "600", width: 100 },
  selectValue: { flex: 1, fontSize: 15, fontWeight: "600" },
  selectedSchool: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  selectedSchoolLabel: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.4 },
  selectedSchoolName: { fontSize: 15, fontWeight: "800", marginTop: 2 },
  instList: {
    maxHeight: 220,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    overflow: "hidden",
  },
  instRow: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  instName: { fontSize: 14, fontWeight: "700" },
  instType: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  errorBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  submitBtn: { marginTop: 2 },
  submitGrad: {
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: -0.2,
    color: "#1a1a1a",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 24,
  },
  modalCard: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "900",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
