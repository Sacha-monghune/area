import React from "react";
import { Text } from "react-native-paper";
import { View, StyleSheet } from "react-native";

export default function StatusMessage({ message }: { message: string }) {
  if (!message) return null;
  const isError = message.toLowerCase().includes("erreur") || message.startsWith("❌");
  return (
    <View style={styles.container}>
      <Text style={[styles.text, isError ? styles.error : styles.success]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 15, alignItems: "center" },
  text: { fontSize: 15 },
  success: { color: "green" },
  error: { color: "red" },
});
