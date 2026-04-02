import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { FormInput } from "@/components/FormInput";

export default function AddVisitScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const { profile, supabaseUser } = useAuth();

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    visit_date: today,
    doctor_name: profile?.full_name ?? "",
    chief_complaint: "",
    history: "",
    previous_history: "",
    bp: "",
    pulse: "",
    temp: "",
    rr: "",
    spo2: "",
    rbs: "",
    examination: "",
    diagnosis: "",
    plan: "",
    medications: "",
    investigations: "",
    referral: false,
    follow_up: "",
    next_review_date: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.chief_complaint.trim()) e.chief_complaint = "الشكوى الرئيسية مطلوبة";
    if (!form.diagnosis.trim()) e.diagnosis = "التشخيص مطلوب";
    if (!form.doctor_name.trim()) e.doctor_name = "اسم الطبيب مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSaving(true);
    try {
      const unitId = profile?.unit_id ?? supabaseUser?.id ?? "default";
      const { error } = await supabase.from("visits").insert({
        unit_id: unitId,
        patient_id: patientId,
        doctor_name: form.doctor_name.trim(),
        visit_date: form.visit_date,
        chief_complaint: form.chief_complaint.trim(),
        history: form.history.trim() || null,
        previous_history: form.previous_history.trim() || null,
        vitals: {
          bp: form.bp || null,
          pulse: form.pulse || null,
          temp: form.temp || null,
          rr: form.rr || null,
          spo2: form.spo2 || null,
          rbs: form.rbs || null,
        },
        examination: form.examination.trim() || null,
        diagnosis: form.diagnosis.trim(),
        plan: form.plan.trim() || null,
        medications: form.medications.trim() || null,
        investigations: form.investigations.trim() || null,
        referral: form.referral,
        follow_up: form.follow_up.trim() || null,
        next_review_date: form.next_review_date.trim() || null,
      });
      if (error) throw error;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", e.message || "فشل في حفظ الزيارة");
    } finally {
      setSaving(false);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إضافة زيارة</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>معلومات الزيارة</Text>
          <FormInput label="التاريخ" value={form.visit_date} onChangeText={set("visit_date")} placeholder="YYYY-MM-DD" required />
          <FormInput label="اسم الطبيب" value={form.doctor_name} onChangeText={set("doctor_name")} placeholder="د. محمد علي" required error={errors.doctor_name} />
          <FormInput label="الشكوى الرئيسية" value={form.chief_complaint} onChangeText={set("chief_complaint")} placeholder="وصف الشكوى..." multiline numberOfLines={2} required error={errors.chief_complaint} />
          <FormInput label="التاريخ المرضي" value={form.history} onChangeText={set("history")} placeholder="تاريخ المرض الحالي..." multiline numberOfLines={3} />
          <FormInput label="التاريخ السابق" value={form.previous_history} onChangeText={set("previous_history")} placeholder="الأمراض والعمليات السابقة..." multiline numberOfLines={2} />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>العلامات الحيوية</Text>
          <View style={styles.vitalsGrid}>
            {[
              { key: "bp", label: "الضغط (mmHg)", placeholder: "120/80" },
              { key: "pulse", label: "النبض (bpm)", placeholder: "72" },
              { key: "temp", label: "الحرارة (°C)", placeholder: "37.0" },
              { key: "rr", label: "التنفس (bpm)", placeholder: "16" },
              { key: "spo2", label: "SpO2 (%)", placeholder: "98" },
              { key: "rbs", label: "السكر RBS", placeholder: "100" },
            ].map((v) => (
              <View key={v.key} style={styles.vitalItem}>
                <FormInput
                  label={v.label}
                  value={(form as any)[v.key]}
                  onChangeText={set(v.key as any)}
                  placeholder={v.placeholder}
                  keyboardType="decimal-pad"
                />
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>الفحص والتشخيص</Text>
          <FormInput label="الفحص السريري" value={form.examination} onChangeText={set("examination")} placeholder="نتائج الفحص..." multiline numberOfLines={3} />
          <FormInput label="التشخيص" value={form.diagnosis} onChangeText={set("diagnosis")} placeholder="التشخيص الرئيسي..." multiline numberOfLines={2} required error={errors.diagnosis} />
          <FormInput label="الخطة العلاجية" value={form.plan} onChangeText={set("plan")} placeholder="الخطة والإجراءات..." multiline numberOfLines={3} />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>الأدوية والفحوصات</Text>
          <FormInput label="الأدوية الموصوفة" value={form.medications} onChangeText={set("medications")} placeholder="اسم الدواء، الجرعة، الدورة..." multiline numberOfLines={3} />
          <FormInput label="الفحوصات المطلوبة" value={form.investigations} onChangeText={set("investigations")} placeholder="CBC, CXR, Echo..." multiline numberOfLines={2} />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>المتابعة</Text>
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: colors.foreground }]}>تحويل لجهة أخرى</Text>
            <Switch
              value={form.referral}
              onValueChange={(v) => setForm((f) => ({ ...f, referral: v }))}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          <FormInput label="تعليمات المتابعة" value={form.follow_up} onChangeText={set("follow_up")} placeholder="تعليمات للمريض..." multiline numberOfLines={2} />
          <FormInput label="موعد المراجعة" value={form.next_review_date} onChangeText={set("next_review_date")} placeholder="YYYY-MM-DD" />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.primaryDark : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Feather name="check" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>{saving ? "جارٍ الحفظ..." : "حفظ الزيارة"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 17, fontFamily: "Inter_600SemiBold" },
  scroll: { padding: 16, gap: 12, paddingBottom: Platform.OS === "web" ? 50 : 32 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 14 },
  vitalsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 0 },
  vitalItem: { width: "50%", paddingRight: 6 },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 8, marginBottom: 12 },
  switchLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14, marginTop: 8 },
  saveBtnText: { color: "#fff", fontSize: 17, fontFamily: "Inter_600SemiBold" },
});
