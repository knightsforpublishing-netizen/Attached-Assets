import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Patient } from "@/types";
import { PatientCard } from "@/components/PatientCard";
import { LoadingState } from "@/components/LoadingState";
import { EmptyState } from "@/components/EmptyState";

export default function PatientsListScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, session, signOut } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const fetchPatients = useCallback(async () => {
    if (!session) return;
    try {
      const { data } = await supabase
        .from("patients")
        .select(`
          *,
          visits(count, visit_date)
        `)
        .order("created_at", { ascending: false });

      if (data) {
        const enriched = data.map((p: any) => ({
          ...p,
          visit_count: p.visits?.[0]?.count ?? 0,
          last_visit_date: p.visits
            ?.sort((a: any, b: any) => new Date(b.visit_date).getTime() - new Date(a.visit_date).getTime())[0]?.visit_date,
        }));
        setPatients(enriched);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      fetchPatients();
    }, [fetchPatients])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPatients();
  };

  const filtered = patients.filter((p) => {
    const s = search.toLowerCase();
    return (
      !s ||
      p.full_name.toLowerCase().includes(s) ||
      (p.phone && p.phone.includes(s)) ||
      (p.file_number && p.file_number.includes(s))
    );
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  if (loading) return <LoadingState message="جارٍ تحميل المرضى..." />;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary, paddingTop: topPad + 12 }]}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={signOut} style={styles.headerBtn}>
            <Feather name="log-out" size={20} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>وحدة GKM</Text>
            {profile && (
              <Text style={styles.headerSub}>{profile.full_name}</Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
            onPress={() => router.push("/add-patient")}
          >
            <Feather name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={[styles.searchBar, { backgroundColor: "rgba(255,255,255,0.15)" }]}>
          <Feather name="search" size={16} color="rgba(255,255,255,0.7)" />
          <TextInput
            style={styles.searchInput}
            placeholder="بحث بالاسم، الهاتف، أو رقم الملف..."
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={search}
            onChangeText={setSearch}
            textAlign="right"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Feather name="x" size={16} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PatientCard
            patient={item}
            onPress={() => router.push({ pathname: "/patient/[id]", params: { id: item.id } })}
          />
        )}
        contentContainerStyle={[styles.list, filtered.length === 0 && styles.emptyList]}
        ListEmptyComponent={
          search ? (
            <EmptyState
              icon="search"
              title="لا توجد نتائج"
              subtitle={`لا يوجد مريض يطابق "${search}"`}
            />
          ) : (
            <EmptyState
              icon="users"
              title="لا يوجد مرضى بعد"
              subtitle="اضغط على + لإضافة مريض جديد"
            />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        scrollEnabled={filtered.length > 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  headerBtn: { padding: 8 },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: { color: "#fff", fontSize: 18, fontFamily: "Tajawal_800ExtraBold" },
  headerSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Tajawal_400Regular" },
  addBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 14,
    fontFamily: "Tajawal_400Regular",
    paddingVertical: 0,
  },
  list: { padding: 16, paddingBottom: Platform.OS === "web" ? 50 : 24 },
  emptyList: { flex: 1 },
});
