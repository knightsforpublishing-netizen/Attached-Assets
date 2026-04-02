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
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { FormInput } from "@/components/FormInput";
import { DOCUMENT_CATEGORIES, DocumentCategory } from "@/types";

export default function UploadDocumentScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const { profile, supabaseUser } = useAuth();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory | "">("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const name = asset.fileName ?? `image_${Date.now()}.jpg`;
      setFile({ uri: asset.uri, name, type: asset.mimeType ?? "image/jpeg" });
      if (!title) setTitle(name);
    }
  };

  const pickCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("يلزم الإذن", "يرجى السماح بالوصول إلى الكاميرا");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const name = `photo_${Date.now()}.jpg`;
      setFile({ uri: asset.uri, name, type: "image/jpeg" });
      if (!title) setTitle(name);
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/*"],
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setFile({ uri: asset.uri, name: asset.name, type: asset.mimeType ?? "application/octet-stream" });
      if (!title) setTitle(asset.name);
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "العنوان مطلوب";
    if (!category) e.category = "الفئة مطلوبة";
    if (!file) e.file = "يرجى اختيار ملف";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpload = async () => {
    if (!validate()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setUploading(true);
    try {
      const unitId = profile?.unit_id ?? supabaseUser?.id ?? "default";
      const ext = file!.name.split(".").pop() ?? "bin";
      const path = `${unitId}/${patientId}/${Date.now()}.${ext}`;

      const response = await fetch(file!.uri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from("patient-documents")
        .upload(path, blob, { contentType: file!.type });

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from("documents").insert({
        unit_id: unitId,
        patient_id: patientId,
        category,
        title: title.trim(),
        notes: notes.trim() || null,
        file_path: path,
        file_type: file!.type,
        uploaded_by: supabaseUser?.id ?? null,
      });
      if (dbError) throw dbError;

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("خطأ في الرفع", e.message || "فشل رفع الملف");
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>رفع مستند</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>اختر الملف</Text>
          <View style={styles.pickersRow}>
            {[
              { icon: "camera" as const, label: "كاميرا", action: pickCamera },
              { icon: "image" as const, label: "معرض", action: pickImage },
              { icon: "file" as const, label: "ملفات", action: pickDocument },
            ].map((p) => (
              <TouchableOpacity
                key={p.label}
                style={[styles.pickerBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
                onPress={p.action}
              >
                <Feather name={p.icon} size={22} color={colors.primary} />
                <Text style={[styles.pickerLabel, { color: colors.foreground }]}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {file && (
            <View style={[styles.fileChip, { backgroundColor: colors.primaryLight }]}>
              <Feather name="check-circle" size={14} color={colors.primary} />
              <Text style={[styles.fileChipText, { color: colors.primaryDark }]} numberOfLines={1}>
                {file.name}
              </Text>
              <TouchableOpacity onPress={() => setFile(null)}>
                <Feather name="x" size={14} color={colors.primary} />
              </TouchableOpacity>
            </View>
          )}
          {errors.file && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.file}</Text>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>معلومات المستند</Text>
          <FormInput label="العنوان" placeholder="عنوان المستند" value={title} onChangeText={setTitle} required error={errors.title} />
          <Text style={[styles.catLabel, { color: colors.mutedForeground }]}>
            الفئة <Text style={{ color: colors.destructive }}>*</Text>
          </Text>
          <View style={styles.catGrid}>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.catBtn,
                  {
                    borderColor: category === cat ? colors.primary : colors.border,
                    backgroundColor: category === cat ? colors.primaryLight : colors.muted,
                  },
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.catText, { color: category === cat ? colors.primary : colors.mutedForeground }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.category && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{errors.category}</Text>
          )}
          <FormInput label="ملاحظات" placeholder="أي ملاحظات إضافية" value={notes} onChangeText={setNotes} multiline numberOfLines={2} />
        </View>

        <TouchableOpacity
          style={[styles.uploadBtn, { backgroundColor: uploading ? colors.primaryDark : colors.primary }]}
          onPress={handleUpload}
          disabled={uploading}
          activeOpacity={0.8}
        >
          <Feather name="upload" size={20} color="#fff" />
          <Text style={styles.uploadBtnText}>{uploading ? "جارٍ الرفع..." : "رفع المستند"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, justifyContent: "space-between" },
  backBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold" },
  scroll: { padding: 16, gap: 12, paddingBottom: Platform.OS === "web" ? 50 : 32 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 14, fontFamily: "Tajawal_700Bold", marginBottom: 14 },
  pickersRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  pickerBtn: { flex: 1, alignItems: "center", paddingVertical: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  pickerLabel: { fontSize: 13, fontFamily: "Tajawal_500Medium" },
  fileChip: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  fileChipText: { flex: 1, fontSize: 13, fontFamily: "Tajawal_500Medium" },
  errorText: { fontSize: 12, fontFamily: "Tajawal_400Regular", marginTop: 4 },
  catLabel: { fontSize: 13, fontFamily: "Tajawal_500Medium", marginBottom: 8 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  catBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5 },
  catText: { fontSize: 13, fontFamily: "Tajawal_500Medium" },
  uploadBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 14, marginTop: 8 },
  uploadBtnText: { color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold" },
});
