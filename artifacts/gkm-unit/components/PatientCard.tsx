import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Patient } from "@/types";

interface PatientCardProps {
  patient: Patient;
  onPress: () => void;
}

function getAge(patient: Patient): string {
  if (patient.age) return `${patient.age} سنة`;
  if (patient.date_of_birth) {
    const birth = new Date(patient.date_of_birth);
    const now = new Date();
    const age = now.getFullYear() - birth.getFullYear();
    return `${age} سنة`;
  }
  return "—";
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "لا توجد زيارات";
  const d = new Date(dateStr);
  return d.toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
}

export function PatientCard({ patient, onPress }: PatientCardProps) {
  const colors = useColors();
  const isMale = patient.sex === "male";

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.avatar, { backgroundColor: isMale ? colors.accent : "#fce7f3" }]}>
        <Feather
          name="user"
          size={22}
          color={isMale ? colors.accentForeground : "#db2777"}
        />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {patient.full_name}
        </Text>
        <View style={styles.row}>
          <Text style={[styles.meta, { color: colors.mutedForeground }]}>
            {isMale ? "ذكر" : "أنثى"} · {getAge(patient)}
          </Text>
          {patient.phone && (
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {" "}· {patient.phone}
            </Text>
          )}
        </View>
        <View style={styles.row}>
          <Feather name="clock" size={11} color={colors.mutedForeground} />
          <Text style={[styles.lastVisit, { color: colors.mutedForeground }]}>
            {" "}{formatDate(patient.last_visit_date)}
          </Text>
          {patient.visit_count !== undefined && patient.visit_count > 0 && (
            <View style={[styles.visitBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.visitBadgeText, { color: colors.primary }]}>
                {patient.visit_count} زيارة
              </Text>
            </View>
          )}
        </View>
        {patient.chronic_diseases && patient.chronic_diseases.length > 0 && (
          <View style={styles.tagRow}>
            {patient.chronic_diseases.slice(0, 2).map((d, i) => (
              <View key={i} style={[styles.tag, { backgroundColor: "#fef3c7" }]}>
                <Text style={[styles.tagText, { color: "#92400e" }]}>{d}</Text>
              </View>
            ))}
            {patient.chronic_diseases.length > 2 && (
              <View style={[styles.tag, { backgroundColor: colors.muted }]}>
                <Text style={[styles.tagText, { color: colors.mutedForeground }]}>
                  +{patient.chronic_diseases.length - 2}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
      <Feather name="chevron-left" size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontFamily: "Tajawal_700Bold" },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap" },
  meta: { fontSize: 13, fontFamily: "Tajawal_400Regular" },
  lastVisit: { fontSize: 12, fontFamily: "Tajawal_400Regular" },
  visitBadge: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  visitBadgeText: { fontSize: 11, fontFamily: "Tajawal_700Bold" },
  tagRow: { flexDirection: "row", gap: 4, marginTop: 2, flexWrap: "wrap" },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  tagText: { fontSize: 11, fontFamily: "Tajawal_500Medium" },
});
