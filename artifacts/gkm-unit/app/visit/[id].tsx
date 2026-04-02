import React, { useCallback, useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { supabase } from "@/lib/supabase";
import { Visit } from "@/types";
import { LoadingState } from "@/components/LoadingState";

interface InfoRowProps {
  label: string;
  value?: string | null;
  multiline?: boolean;
}

function InfoRow({ label, value, multiline }: InfoRowProps) {
  const colors = useColors();
  if (!value) return null;
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.foreground }, multiline && styles.multiline]}>
        {value}
      </Text>
    </View>
  );
}

export default function VisitDetailsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [visit, setVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    if (!id) return;
    const { data } = await supabase.from("visits").select("*").eq("id", id).single();
    if (data) setVisit(data as Visit);
    setLoading(false);
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (loading) return <LoadingState message="جارٍ تحميل الزيارة..." />;
  if (!visit) return null;

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>تفاصيل الزيارة</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.dateBadge, { backgroundColor: colors.primaryLight }]}>
            <Feather name="calendar" size={14} color={colors.primary} />
            <Text style={[styles.dateText, { color: colors.primaryDark }]}>
              {formatDate(visit.visit_date)}
            </Text>
          </View>
          <View style={styles.doctorRow}>
            <Feather name="user" size={14} color={colors.mutedForeground} />
            <Text style={[styles.doctorText, { color: colors.mutedForeground }]}>
              {visit.doctor_name}
            </Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>الشكوى والتاريخ</Text>
          <InfoRow label="الشكوى الرئيسية" value={visit.chief_complaint} multiline />
          <InfoRow label="التاريخ المرضي" value={visit.history} multiline />
          <InfoRow label="التاريخ السابق" value={visit.previous_history} multiline />
        </View>

        {visit.vitals && Object.values(visit.vitals).some(Boolean) && (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.primary }]}>العلامات الحيوية</Text>
            <View style={styles.vitalsGrid}>
              {[
                { key: "bp", label: "الضغط" },
                { key: "pulse", label: "النبض" },
                { key: "temp", label: "الحرارة" },
                { key: "rr", label: "التنفس" },
                { key: "spo2", label: "SpO2" },
                { key: "rbs", label: "السكر" },
              ].map(({ key, label }) => {
                const val = (visit.vitals as any)?.[key];
                if (!val) return null;
                return (
                  <View key={key} style={[styles.vitalChip, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.vitalLabel, { color: colors.mutedForeground }]}>{label}</Text>
                    <Text style={[styles.vitalValue, { color: colors.foreground }]}>{val}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>التشخيص والخطة</Text>
          <InfoRow label="الفحص السريري" value={visit.examination} multiline />
          <InfoRow label="التشخيص" value={visit.diagnosis} multiline />
          <InfoRow label="الخطة" value={visit.plan} multiline />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>الأدوية والفحوصات</Text>
          <InfoRow label="الأدوية" value={visit.medications} multiline />
          <InfoRow label="الفحوصات" value={visit.investigations} multiline />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>المتابعة</Text>
          {visit.referral && (
            <View style={[styles.referralBadge, { backgroundColor: "#fef3c7" }]}>
              <Feather name="external-link" size={14} color="#92400e" />
              <Text style={[styles.referralText, { color: "#92400e" }]}>تم التحويل لجهة أخرى</Text>
            </View>
          )}
          <InfoRow label="تعليمات المتابعة" value={visit.follow_up} multiline />
          <InfoRow label="موعد المراجعة" value={visit.next_review_date} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 14, justifyContent: "space-between" },
  headerBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold" },
  scroll: { padding: 16, gap: 12, paddingBottom: Platform.OS === "web" ? 50 : 32 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  sectionTitle: { fontSize: 14, fontFamily: "Tajawal_700Bold", marginBottom: 14 },
  dateBadge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginBottom: 8 },
  dateText: { fontSize: 13, fontFamily: "Tajawal_700Bold" },
  doctorRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  doctorText: { fontSize: 14, fontFamily: "Tajawal_400Regular" },
  infoRow: { marginBottom: 14 },
  infoLabel: { fontSize: 12, fontFamily: "Tajawal_500Medium", marginBottom: 4 },
  infoValue: { fontSize: 15, fontFamily: "Tajawal_400Regular" },
  multiline: { lineHeight: 22 },
  vitalsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  vitalChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, minWidth: "28%" },
  vitalLabel: { fontSize: 11, fontFamily: "Tajawal_500Medium", marginBottom: 2 },
  vitalValue: { fontSize: 15, fontFamily: "Tajawal_700Bold" },
  referralBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginBottom: 10 },
  referralText: { fontSize: 14, fontFamily: "Tajawal_500Medium" },
});
