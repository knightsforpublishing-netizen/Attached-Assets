import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Visit } from "@/types";

interface VisitCardProps {
  visit: Visit;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function VisitCard({ visit, onPress }: VisitCardProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.dateBadge, { backgroundColor: colors.primaryLight }]}>
        <Feather name="calendar" size={14} color={colors.primary} />
        <Text style={[styles.dateText, { color: colors.primaryDark }]}>
          {formatDate(visit.visit_date)}
        </Text>
      </View>
      <Text style={[styles.complaint, { color: colors.foreground }]} numberOfLines={2}>
        {visit.chief_complaint}
      </Text>
      <View style={styles.row}>
        <Feather name="user" size={13} color={colors.mutedForeground} />
        <Text style={[styles.doctor, { color: colors.mutedForeground }]}>
          {" "}{visit.doctor_name}
        </Text>
      </View>
      {visit.diagnosis && (
        <Text style={[styles.diagnosis, { color: colors.foreground }]} numberOfLines={1}>
          التشخيص: {visit.diagnosis}
        </Text>
      )}
      {visit.referral && (
        <View style={[styles.referralBadge, { backgroundColor: "#fef3c7" }]}>
          <Feather name="external-link" size={11} color="#92400e" />
          <Text style={[styles.referralText, { color: "#92400e" }]}> تحويل</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 8,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  dateText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  complaint: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  row: { flexDirection: "row", alignItems: "center" },
  doctor: { fontSize: 13, fontFamily: "Inter_400Regular" },
  diagnosis: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#64748b" },
  referralBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  referralText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
