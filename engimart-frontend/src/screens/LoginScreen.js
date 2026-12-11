import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const { colors, isDark }      = useTheme();

  const handle = async () => {
    if (!email.trim() || !password) {
      if (Platform.OS === 'web') window.alert('Please fill in all fields');
      else Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    const r = await login(email.trim().toLowerCase(), password);
    setLoading(false);
    if (!r.success) {
      if (Platform.OS === 'web') window.alert('Login Failed: ' + r.message);
      else Alert.alert('Login Failed', r.message);
    }
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: isDark ? colors.background : '#FF6B00' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
          <View style={s.logo}>
            <View style={[s.logoCircle, isDark && { backgroundColor: colors.card }]}><Text style={s.logoIcon}>🔧</Text></View>
            <Text style={[s.logoText, isDark && { color: colors.text }]}>ToolZone</Text>
            <Text style={[s.logoSub, isDark && { color: colors.textSecondary }]}>Engineering Tools Marketplace</Text>
          </View>
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Text style={[s.title, { color: colors.text }]}>Welcome Back</Text>
            <Text style={[s.sub, { color: colors.textSecondary }]}>Sign in to continue</Text>
            <Text style={[s.label, { color: colors.textSecondary }]}>Email</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="mail-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={email} onChangeText={setEmail} placeholder="your@email.com" placeholderTextColor={colors.textSecondary} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="next" />
            </View>
            <Text style={[s.label, { color: colors.textSecondary }]}>Password</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor={colors.textSecondary} secureTextEntry={!showPass} autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={handle} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={[s.btn, loading && s.btnOff]} onPress={handle} disabled={loading}>
              <Text style={s.btnT}>{loading ? 'Signing in...' : 'Sign In'}</Text>
            </TouchableOpacity>
            <View style={s.row}>
              <Text style={s.rowT}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={s.link}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FF6B00' },
  container: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 40 },
  logo: { alignItems: 'center', marginBottom: 32 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoIcon: { fontSize: 42 },
  logoText: { fontSize: 32, fontWeight: '900', color: '#FFF', letterSpacing: 1 },
  logoSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 28, elevation: 10 },
  title: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', marginBottom: 4 },
  sub: { fontSize: 14, color: '#888', marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 4 },
  input: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E8E8E8', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 4, backgroundColor: '#FAFAFA' },
  icon: { marginRight: 8 },
  field: { flex: 1, fontSize: 15, color: '#1A1A2E' },
  btn: { backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 20, elevation: 4 },
  btnOff: { backgroundColor: '#FFB07A' },
  btnT: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  rowT: { fontSize: 14, color: '#888' },
  link: { fontSize: 14, color: '#FF6B00', fontWeight: '700' },
});
