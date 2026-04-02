import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Document } from "@/types";

interface DocumentCardProps {
  doc: Document;
  onPress: () => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getCategoryColor(category: string) {
  const map: Record<string, { bg: string; text: string }> = {
    "تحاليل": { bg: "#e0f2fe", text: "#0369a1" },
    "أشعة": { bg: "#fce7f3", text: "#9d174d" },
    "وصفات": { bg: "#dcfce7", text: "#166534" },
    "تحويل": { bg: "#fef3c7", text: "#92400e" },
    "تقرير خروج": { bg: "#ede9fe", text: "#5b21b6" },
    "ANC": { bg: "#ffedd5", text: "#9a3412" },
    "أخرى": { bg: "#f1f5f9", text: "#475569" },
  };
  return map[category] || { bg: "#f1f5f9", text: "#475569" };
}

function getFileIcon(fileType?: string): "file" | "image" | "file-text" {
  if (!fileType) return "file";
  if (fileType.startsWith("image")) return "image";
  if (fileType === "application/pdf") return "file-text";
  return "file";
}

export function DocumentCard({ doc, onPress }: DocumentCardProps) {
  const colors = useColors();
  const catColor = getCategoryColor(doc.category);
  const icon = getFileIcon(doc.file_type);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBox, { backgroundColor: catColor.bg }]}>
        <Feather name={icon} size={22} color={catColor.text} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
          {doc.title}
        </Text>
        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: catColor.bg }]}>
            <Text style={[styles.badgeText, { color: catColor.text }]}>{doc.category}</Text>
          </View>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {formatDate(doc.uploaded_at)}
          </Text>
        </View>
        {doc.notes && (
          <Text style={[styles.notes, { color: colors.mutedForeground }]} numberOfLines={1}>
            {doc.notes}
          </Text>
        )}
      </View>
      <Feather name="chevron-left" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 4 },
  title: { fontSize: 14, fontFamily: "Tajawal_700Bold" },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontFamily: "Tajawal_700Bold" },
  date: { fontSize: 12, fontFamily: "Tajawal_400Regular" },
  notes: { fontSize: 12, fontFamily: "Tajawal_400Regular" },
});
