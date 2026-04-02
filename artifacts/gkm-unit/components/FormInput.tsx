import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string;
  required?: boolean;
  isPassword?: boolean;
  rightElement?: React.ReactNode;
}

export function FormInput({
  label,
  error,
  required,
  isPassword,
  rightElement,
  ...props
}: FormInputProps) {
  const colors = useColors();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>
        {label}
        {required && <Text style={{ color: colors.destructive }}> *</Text>}
      </Text>
      <View
        style={[
          styles.inputWrapper,
          {
            borderColor: error ? colors.destructive : colors.border,
            backgroundColor: colors.card,
          },
        ]}
      >
        <TextInput
          style={[styles.input, { color: colors.foreground }]}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry={isPassword && !showPassword}
          textAlign="right"
          {...props}
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword((v) => !v)}
            style={styles.eyeIcon}
          >
            <Feather
              name={showPassword ? "eye-off" : "eye"}
              size={18}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        )}
        {rightElement && (
          <View style={styles.rightElement}>{rightElement}</View>
        )}
      </View>
      {error && (
        <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 13, fontFamily: "Tajawal_500Medium", marginBottom: 6 },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Tajawal_400Regular",
    paddingVertical: 12,
  },
  eyeIcon: { padding: 4 },
  rightElement: { marginLeft: 8 },
  error: { fontSize: 12, marginTop: 4, fontFamily: "Tajawal_400Regular" },
});
