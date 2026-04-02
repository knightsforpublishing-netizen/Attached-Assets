import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Redirect } from "expo-router";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/contexts/AuthContext";
import { FormInput } from "@/components/FormInput";

const DEMO_EMAIL = "lordsosox4@gmail.com";
const DEMO_PASSWORD = "12345678";

export default function LoginScreen() {
  const colors = useColors();
  const { session, signIn, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  if (!loading && session) {
    return <Redirect href="/(tabs)" />;
  }

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = "البريد الإلكتروني مطلوب";
    if (!password) e.password = "كلمة المرور مطلوبة";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignIn = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ في تسجيل الدخول", "البريد الإلكتروني أو كلمة المرور غير صحيحة");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    Haptics.selectionAsync();
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Text style={styles.logoText}>GKM</Text>
          </View>
          <Text style={[styles.appName, { color: colors.foreground }]}>وحدة GKM</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            سجل المرضى المشترك
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>تسجيل الدخول</Text>
          <FormInput
            label="البريد الإلكتروني"
            placeholder="doctor@gkm.health"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            required
            error={errors.email}
          />
          <FormInput
            label="كلمة المرور"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            isPassword
            required
            error={errors.password}
          />
          <TouchableOpacity
            style={[
              styles.loginBtn,
              { backgroundColor: submitting ? colors.primaryDark : colors.primary },
            ]}
            onPress={handleSignIn}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <Text style={styles.loginBtnText}>
              {submitting ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Demo credentials */}
        <TouchableOpacity
          style={[styles.demoBox, { backgroundColor: colors.primaryLight, borderColor: colors.primary + "40" }]}
          onPress={fillDemo}
          activeOpacity={0.75}
        >
          <View style={styles.demoHeader}>
            <Feather name="zap" size={14} color={colors.primaryDark} />
            <Text style={[styles.demoTitle, { color: colors.primaryDark }]}>بيانات تجريبية</Text>
            <Text style={[styles.demoTap, { color: colors.primary }]}>اضغط للملء التلقائي</Text>
          </View>
          <View style={[styles.demoRow, { borderTopColor: colors.primary + "20" }]}>
            <View style={styles.demoField}>
              <Text style={[styles.demoLabel, { color: colors.primary }]}>البريد الإلكتروني</Text>
              <Text style={[styles.demoValue, { color: colors.primaryDark }]}>{DEMO_EMAIL}</Text>
            </View>
            <View style={[styles.demoDivider, { backgroundColor: colors.primary + "30" }]} />
            <View style={styles.demoField}>
              <Text style={[styles.demoLabel, { color: colors.primary }]}>كلمة المرور</Text>
              <Text style={[styles.demoValue, { color: colors.primaryDark }]}>{DEMO_PASSWORD}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          للوصول يرجى التواصل مع مدير الوحدة
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, paddingTop: Platform.OS === "web" ? 100 : 60 },
  logoArea: { alignItems: "center", marginBottom: 36 },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  logoText: { color: "#fff", fontSize: 26, fontFamily: "Tajawal_800ExtraBold" },
  appName: { fontSize: 24, fontFamily: "Tajawal_800ExtraBold" },
  tagline: { fontSize: 14, fontFamily: "Tajawal_400Regular", marginTop: 4 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 20, fontFamily: "Tajawal_800ExtraBold", marginBottom: 20, textAlign: "center" },
  loginBtn: {
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 8,
  },
  loginBtnText: { color: "#fff", fontSize: 16, fontFamily: "Tajawal_700Bold" },
  demoBox: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
  },
  demoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  demoTitle: { fontSize: 13, fontFamily: "Tajawal_700Bold", flex: 1 },
  demoTap: { fontSize: 11, fontFamily: "Tajawal_400Regular" },
  demoRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 0,
  },
  demoField: { flex: 1, gap: 2 },
  demoLabel: { fontSize: 11, fontFamily: "Tajawal_500Medium" },
  demoValue: { fontSize: 14, fontFamily: "Tajawal_700Bold" },
  demoDivider: { width: 1, marginHorizontal: 12 },
  footer: { textAlign: "center", fontSize: 13, fontFamily: "Tajawal_400Regular" },
});
