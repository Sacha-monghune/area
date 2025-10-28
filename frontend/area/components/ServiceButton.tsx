import React from "react";
import { Button } from "react-native-paper";
import { ViewStyle } from "react-native";

type Props = {
  title: string;
  icon?: string;
  onPress: () => void;
  style?: ViewStyle;
  disabled?: boolean;
};

export default function ServiceButton({ title, icon, onPress, style, disabled }: Props) {
  return (
    <Button
      mode="contained"
      icon={icon}
      onPress={onPress}
      disabled={disabled}
      style={[{ marginVertical: 6, borderRadius: 10 }, style]}
      labelStyle={{ fontSize: 16 }}
      contentStyle={{ paddingVertical: 8 }}
    >
      {title}
    </Button>
  );
}
