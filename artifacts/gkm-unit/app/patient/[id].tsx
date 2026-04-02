import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Platform,
  RefreshControl,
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
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Patient, Visit, Document } from "@/types";
import { VisitCard } from "@/components/VisitCard";
import { DocumentCard } from "@/components/DocumentCard";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";

type Tab = "visits" | "documents";

export default function PatientProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("visits");

  const fetchData = useCallback(async () => {
    if (!id || !session) return;
    try {
      const [{ data: p }, { data: v }, { data: d }] = await Promise.all([
        supabase.from("patients").select("*").eq("id", id).single(),
        supabase.from("visits").select("*").eq("patient_id", id).order("visit_date", { ascending: false }),
        supabase.from("documents").select("*").eq("patient_id", id).order("uploaded_at", { ascending: false }),
      ]);
      if (p) setPatient(p as Patient);
      if (v) setVisits(v as Visit[]);
      if (d) setDocuments(d as Document[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id, session]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (loading) return <LoadingState message="جارٍ تحميل ملف المريض..." />;
  if (!patient) return (
    <EmptyState icon="alert-circle" title="لم يتم العثور على المريض" />
  );

  function getAge() {
    if (patient!.age) return `${patient!.age} سنة`;
    if (patient!.date_of_birth) {
      const age = new Date().getFullYear() - new Date(patient!.date_of_birth).getFullYear();
      return `${age} سنة`;
    }
    return "—";
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Feather name="arrow-right" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{patient.full_name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.avatar, { backgroundColor: patient.sex === "male" ? colors.accent : "#fce7f3" }]}>
            <Feather
              name="user"
              size={32}
              color={patient.sex === "male" ? colors.accentForeground : "#db2777"}
            />
          </View>
          <Text style={[styles.patientName, { color: colors.foreground }]}>{patient.full_name}</Text>
          <View style={styles.metaRow}>
            <Text style={[styles.metaChip, { backgroundColor: colors.muted, color: colors.mutedForeground }]}>
              {patient.sex === "male" ? "ذكر" : "أنثى"}
            </Text>
            <Text style={[styles.metaChip, { backgroundColor: colors.muted, color: colors.mutedForeground }]}>
              {getAge()}
            </Text>
            {patient.file_number && (
              <Text style={[styles.metaChip, { backgroundColor: colors.primaryLight, color: colors.primaryDark }]}>
                ملف #{patient.file_number}
              </Text>
            )}
          </View>

          {patient.phone && (
            <View style={styles.infoRow}>
              <Feather name="phone" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>{patient.phone}</Text>
            </View>
          )}
          {patient.address && (
            <View style={styles.infoRow}>
              <Feather name="map-pin" size={14} color={colors.mutedForeground} />
              <Text style={[styles.infoText, { color: colors.mutedForeground }]}>{patient.address}</Text>
            </View>
          )}

          {patient.chronic_diseases && patient.chronic_diseases.length > 0 && (
            <View style={styles.tagSection}>
              <Text style={[styles.tagLabel, { color: colors.mutedForeground }]}>الأمراض المزمنة:</Text>
              <View style={styles.tagRow}>
                {patient.chronic_diseases.map((d, i) => (
                  <View key={i} style={[styles.tag, { backgroundColor: "#fef3c7" }]}>
                    <Text style={[styles.tagText, { color: "#92400e" }]}>{d}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {patient.drug_allergies && (
            <View style={[styles.allergyBox, { backgroundColor: "#fef2f2", borderColor: "#fecaca" }]}>
              <Feather name="alert-triangle" size={14} color="#ef4444" />
              <Text style={[styles.allergyText, { color: "#991b1b" }]}>
                {" "}حساسية: {patient.drug_allergies}
              </Text>
            </View>
          )}

          {patient.notes && (
            <View style={[styles.notesBox, { backgroundColor: colors.muted }]}>
              <Text style={[styles.notesText, { color: colors.mutedForeground }]}>{patient.notes}</Text>
            </View>
          )}

          {(patient.brief_history || patient.examination || patient.diagnosis || patient.investigations) && (
            <View style={[styles.clinicalSection, { borderTopColor: colors.border }]}>
              {patient.diagnosis && (
                <View style={styles.clinicalItem}>
                  <View style={styles.clinicalLabelRow}>
                    <Feather name="clipboard" size={13} color={colors.primary} />
                    <Text style={[styles.clinicalLabel, { color: colors.primary }]}>التشخيص</Text>
                  </View>
                  <Text style={[styles.clinicalValue, { color: colors.foreground }]}>{patient.diagnosis}</Text>
                </View>
              )}
              {patient.brief_history && (
                <View style={styles.clinicalItem}>
                  <View style={styles.clinicalLabelRow}>
                    <Feather name="book-open" size={13} color={colors.primary} />
                    <Text style={[styles.clinicalLabel, { color: colors.primary }]}>السيرة المرضية الموجزة</Text>
                  </View>
                  <Text style={[styles.clinicalValue, { color: colors.foreground }]}>{patient.brief_history}</Text>
                </View>
              )}
              {patient.examination && (
                <View style={styles.clinicalItem}>
                  <View style={styles.clinicalLabelRow}>
                    <Feather name="activity" size={13} color={colors.primary} />
                    <Text style={[styles.clinicalLabel, { color: colors.primary }]}>الفحص السريري</Text>
                  </View>
                  <Text style={[styles.clinicalValue, { color: colors.foreground }]}>{patient.examination}</Text>
                </View>
              )}
              {patient.investigations && (
                <View style={styles.clinicalItem}>
                  <View style={styles.clinicalLabelRow}>
                    <Feather name="search" size={13} color={colors.primary} />
                    <Text style={[styles.clinicalLabel, { color: colors.primary }]}>الفحوصات والتحاليل</Text>
                  </View>
                  <Text style={[styles.clinicalValue, { color: colors.foreground }]}>{patient.investigations}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={[styles.stat, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.statNum, { color: colors.primaryDark }]}>{visits.length}</Text>
              <Text style={[styles.statLabel, { color: colors.primary }]}>زيارة</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: "#ede9fe" }]}>
              <Text style={[styles.statNum, { color: "#5b21b6" }]}>{documents.length}</Text>
              <Text style={[styles.statLabel, { color: "#7c3aed" }]}>مستند</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabBar}>
          {(["visits", "documents"] as Tab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tabBtn,
                { borderBottomColor: activeTab === tab ? colors.primary : "transparent" },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Feather
                name={tab === "visits" ? "clock" : "paperclip"}
                size={16}
                color={activeTab === tab ? colors.primary : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab ? colors.primary : colors.mutedForeground },
                ]}
              >
                {tab === "visits" ? `الزيارات (${visits.length})` : `المستندات (${documents.length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === "visits" && (
          <View style={styles.tabContent}>
            <TouchableOpacity
              style={[styles.addItemBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push({ pathname: "/add-visit", params: { patientId: id } })}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.addItemBtnText}>إضافة زيارة</Text>
            </TouchableOpacity>
            {visits.length === 0 ? (
              <EmptyState icon="clock" title="لا توجد زيارات" subtitle="أضف الزيارة الأولى للمريض" />
            ) : (
              visits.map((v) => (
                <VisitCard
                  key={v.id}
                  visit={v}
                  onPress={() => router.push({ pathname: "/visit/[id]", params: { id: v.id } })}
                />
              ))
            )}
          </View>
        )}

        {activeTab === "documents" && (
          <View style={styles.tabContent}>
            <TouchableOpacity
              style={[styles.addItemBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push({ pathname: "/upload-document", params: { patientId: id } })}
            >
              <Feather name="upload" size={18} color="#fff" />
              <Text style={styles.addItemBtnText}>رفع مستند</Text>
            </TouchableOpacity>
            {documents.length === 0 ? (
              <EmptyState icon="folder" title="لا توجد مستندات" subtitle="ارفع صور أو PDF هنا" />
            ) : (
              documents.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  onPress={() => {}}
                />
              ))
            )}
          </View>
        )}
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
  headerBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerTitle: { flex: 1, color: "#fff", fontSize: 17, fontFamily: "Tajawal_700Bold", textAlign: "center" },
  scroll: { padding: 16, paddingBottom: Platform.OS === "web" ? 50 : 32 },
  profileCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  patientName: { fontSize: 20, fontFamily: "Tajawal_800ExtraBold", textAlign: "center" },
  metaRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", justifyContent: "center" },
  metaChip: { fontSize: 13, fontFamily: "Tajawal_500Medium", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  infoText: { fontSize: 14, fontFamily: "Tajawal_400Regular" },
  tagSection: { width: "100%", gap: 6 },
  tagLabel: { fontSize: 12, fontFamily: "Tajawal_500Medium" },
  tagRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 12, fontFamily: "Tajawal_500Medium" },
  allergyBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    width: "100%",
  },
  allergyText: { fontSize: 13, fontFamily: "Tajawal_500Medium", flex: 1 },
  notesBox: { width: "100%", padding: 12, borderRadius: 10 },
  notesText: { fontSize: 13, fontFamily: "Tajawal_400Regular", lineHeight: 20 },
  clinicalSection: { width: "100%", borderTopWidth: 1, paddingTop: 10, gap: 10 },
  clinicalItem: { width: "100%", gap: 4 },
  clinicalLabelRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  clinicalLabel: { fontSize: 12, fontFamily: "Tajawal_700Bold" },
  clinicalValue: { fontSize: 14, fontFamily: "Tajawal_400Regular", lineHeight: 22 },
  statsRow: { flexDirection: "row", gap: 12, width: "100%", marginTop: 4 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 12 },
  statNum: { fontSize: 22, fontFamily: "Tajawal_800ExtraBold" },
  statLabel: { fontSize: 12, fontFamily: "Tajawal_500Medium" },
  tabBar: { flexDirection: "row", marginBottom: 12 },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderBottomWidth: 2,
  },
  tabText: { fontSize: 14, fontFamily: "Tajawal_700Bold" },
  tabContent: { gap: 0 },
  addItemBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  addItemBtnText: { color: "#fff", fontSize: 15, fontFamily: "Tajawal_700Bold" },
});
