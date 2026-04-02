import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { FormInput } from "@/components/FormInput";

export default function AddPatientScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, supabaseUser } = useAuth();

  const [form, setForm] = useState({
    full_name: "",
    sex: "" as "male" | "female" | "",
    date_of_birth: "",
    age: "",
    phone: "",
    address: "",
    file_number: "",
    national_id: "",
    chronic_diseases: "",
    drug_allergies: "",
    brief_history: "",
    examination: "",
    diagnosis: "",
    investigations: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.full_name.trim()) e.full_name = "الاسم مطلوب";
    if (!form.sex) e.sex = "الجنس مطلوب";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    if (!profile && !supabaseUser) {
      Alert.alert("خطأ", "يجب تسجيل الدخول أولاً");
      return;
    }

    setSaving(true);
    try {
      const unitId = profile?.unit_id ?? supabaseUser?.id ?? "default";
      const chronic = form.chronic_diseases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: any = {
        unit_id: unitId,
        full_name: form.full_name.trim(),
        sex: form.sex,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        file_number: form.file_number.trim() || null,
        national_id: form.national_id.trim() || null,
        chronic_diseases: chronic.length > 0 ? chronic : null,
        drug_allergies: form.drug_allergies.trim() || null,
        brief_history: form.brief_history.trim() || null,
        examination: form.examination.trim() || null,
        diagnosis: form.diagnosis.trim() || null,
        investigations: form.investigations.trim() || null,
        notes: form.notes.trim() || null,
        created_by: supabaseUser?.id ?? null,
      };

      if (form.date_of_birth.trim()) {
        payload.date_of_birth = form.date_of_birth.trim();
      }
      if (form.age.trim()) {
        payload.age = parseInt(form.age.trim(), 10);
      }

      const { error } = await supabase.from("patients").insert(payload);
      if (error) throw error;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ", e.message || "فشل في حفظ بيانات المريض");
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
        <Text style={styles.headerTitle}>إضافة مريض جديد</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>البيانات الأساسية</Text>
          <FormInput
            label="الاسم الكامل"
            placeholder="اسم المريض"
            value={form.full_name}
            onChangeText={set("full_name")}
            required
            error={errors.full_name}
          />
          <Text style={[styles.label, { color: colors.mutedForeground }]}>
            الجنس <Text style={{ color: colors.destructive }}>*</Text>
          </Text>
          <View style={styles.genderRow}>
            {(["male", "female"] as const).map((g) => (
              <TouchableOpacity
                key={g}
                style={[
                  styles.genderBtn,
                  {
                    borderColor: form.sex === g ? colors.primary : colors.border,
                    backgroundColor: form.sex === g ? colors.primaryLight : colors.card,
                  },
                ]}
                onPress={() => setForm((f) => ({ ...f, sex: g }))}
              >
                <Feather
                  name="user"
                  size={16}
                  color={form.sex === g ? colors.primary : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.genderText,
                    { color: form.sex === g ? colors.primary : colors.mutedForeground },
                  ]}
                >
                  {g === "male" ? "ذكر" : "أنثى"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.sex && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.sex}</Text>
          )}

          <FormInput
            label="تاريخ الميلاد"
            placeholder="YYYY-MM-DD"
            value={form.date_of_birth}
            onChangeText={set("date_of_birth")}
            keyboardType="numbers-and-punctuation"
          />
          <FormInput
            label="العمر (سنة)"
            placeholder="مثال: 35"
            value={form.age}
            onChangeText={set("age")}
            keyboardType="number-pad"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>معلومات التواصل</Text>
          <FormInput
            label="رقم الهاتف"
            placeholder="07xxxxxxxxx"
            value={form.phone}
            onChangeText={set("phone")}
            keyboardType="phone-pad"
          />
          <FormInput
            label="العنوان"
            placeholder="المدينة / الحي"
            value={form.address}
            onChangeText={set("address")}
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>بيانات الملف</Text>
          <FormInput
            label="رقم الملف"
            placeholder="رقم الملف في الوحدة"
            value={form.file_number}
            onChangeText={set("file_number")}
            keyboardType="default"
          />
          <FormInput
            label="الرقم الوطني"
            placeholder="الرقم الوطني"
            value={form.national_id}
            onChangeText={set("national_id")}
            keyboardType="number-pad"
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>معلومات طبية</Text>
          <FormInput
            label="الأمراض المزمنة"
            placeholder="مثال: سكري، ضغط (مفصولة بفاصلة)"
            value={form.chronic_diseases}
            onChangeText={set("chronic_diseases")}
            multiline
            numberOfLines={2}
          />
          <FormInput
            label="حساسية الأدوية"
            placeholder="أي أدوية يعاني منها المريض؟"
            value={form.drug_allergies}
            onChangeText={set("drug_allergies")}
            multiline
            numberOfLines={2}
          />
          <FormInput
            label="ملاحظات"
            placeholder="أي ملاحظات إضافية"
            value={form.notes}
            onChangeText={set("notes")}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>السيرة المرضية والفحص</Text>
          <FormInput
            label="السيرة المرضية الموجزة"
            placeholder="ملخص تاريخ المريض المرضي..."
            value={form.brief_history}
            onChangeText={set("brief_history")}
            multiline
            numberOfLines={4}
          />
          <FormInput
            label="الفحص السريري"
            placeholder="نتائج الفحص الجسدي..."
            value={form.examination}
            onChangeText={set("examination")}
            multiline
            numberOfLines={4}
          />
          <FormInput
            label="التشخيص"
            placeholder="التشخيص الرئيسي للمريض..."
            value={form.diagnosis}
            onChangeText={set("diagnosis")}
            multiline
            numberOfLines={3}
          />
          <FormInput
            label="الفحوصات والتحاليل"
            placeholder="الفحوصات المطلوبة أو المنجزة..."
            value={form.investigations}
            onChangeText={set("investigations")}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.primaryDark : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Feather name="check" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>{saving ? "جارٍ الحفظ..." : "حفظ المريض"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    justifyContent: "space-between",
  },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold" },
  scroll: { padding: 16, gap: 12, paddingBottom: Platform.OS === "web" ? 50 : 32 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 0 },
  sectionTitle: { fontSize: 14, fontFamily: "Tajawal_700Bold", marginBottom: 14 },
  label: { fontSize: 13, fontFamily: "Tajawal_500Medium", marginBottom: 8 },
  genderRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  genderBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  genderText: { fontSize: 15, fontFamily: "Tajawal_500Medium" },
  errorText: { fontSize: 12, marginTop: -8, marginBottom: 8, fontFamily: "Tajawal_400Regular" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 8,
  },
  saveBtnText: { color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold" },
});
