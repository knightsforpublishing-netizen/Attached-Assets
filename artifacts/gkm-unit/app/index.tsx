import { Redirect } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { LoadingState } from "@/components/LoadingState";

export default function Index() {
  const { session, loading } = useAuth();
  if (loading) return <LoadingState message="جارٍ التحقق..." />;
  if (session) return <Redirect href="/(tabs)" />;
  return <Redirect href="/login" />;
}
