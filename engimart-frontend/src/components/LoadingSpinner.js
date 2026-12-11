import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  const { colors } = useTheme();
  return (
    <View style={[s.c, { backgroundColor: colors.background }]}><ActivityIndicator size="large" color={colors.primary} /><Text style={[s.t, { color: colors.textSecondary }]}>{message}</Text></View>
  );
};
const s = StyleSheet.create({ c: { flex: 1, justifyContent: 'center', alignItems: 'center' }, t: { marginTop: 12, fontSize: 14 } });
export default LoadingSpinner;
