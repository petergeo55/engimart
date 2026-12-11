import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [role,     setRole]     = useState('user');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const { colors, isDark }      = useTheme();

  const handle = async () => {
    if (!name.trim() || !email.trim() || !password) {
      if (Platform.OS === 'web') window.alert('Please fill in all fields');
      else Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      if (Platform.OS === 'web') window.alert('Password must be at least 6 characters');
      else Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      if (Platform.OS === 'web') window.alert('Passwords do not match');
      else Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    const r = await register(name.trim(), email.trim().toLowerCase(), password, role);
    setLoading(false);
    if (!r.success) {
      if (Platform.OS === 'web') window.alert('Registration Failed: ' + r.message);
      else Alert.alert('Registration Failed', r.message);
    }
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: isDark ? colors.background : '#FF6B00' }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.back}>
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </TouchableOpacity>
            <Text style={s.headerTitle}>🔧 ToolZone</Text>
          </View>
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Text style={[s.title, { color: colors.text }]}>Create Account</Text>
            <Text style={[s.sub, { color: colors.textSecondary }]}>Join the engineering marketplace</Text>

            <Text style={[s.label, { color: colors.textSecondary }]}>Full Name</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="person-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={name} onChangeText={setName} placeholder="John Doe" placeholderTextColor={colors.textSecondary} autoCapitalize="words" autoCorrect={false} />
            </View>

            <Text style={[s.label, { color: colors.textSecondary }]}>Email</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="mail-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={email} onChangeText={setEmail} placeholder="you@email.com" placeholderTextColor={colors.textSecondary} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
            </View>

            <Text style={[s.label, { color: colors.textSecondary }]}>Password</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor={colors.textSecondary} secureTextEntry={!showPass} autoCapitalize="none" autoCorrect={false} />
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[s.label, { color: colors.textSecondary }]}>Confirm Password</Text>
            <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.textSecondary} style={s.icon} />
              <TextInput style={[s.field, { color: colors.text }]} value={confirm} onChangeText={setConfirm} placeholder="••••••••" placeholderTextColor={colors.textSecondary} secureTextEntry autoCapitalize="none" autoCorrect={false} />
            </View>

            <Text style={[s.label, { color: colors.textSecondary }]}>Account Type</Text>
            <View style={s.roleRow}>
              {['user', 'vendor'].map((r) => (
                <TouchableOpacity key={r} style={[s.roleBtn, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }, role === r && [s.roleBtnOn, { borderColor: colors.primary, backgroundColor: isDark ? '#452a1e' : '#FFF3E0' }]]} onPress={() => setRole(r)}>
                  <Text style={[s.roleT, { color: colors.textSecondary }, role === r && { color: colors.primary }]}>{r === 'user' ? '🛒 Buyer' : '🏪 Vendor'}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={[s.btn, loading && s.btnOff]} onPress={handle} disabled={loading}>
              <Text style={s.btnT}>{loading ? 'Creating account...' : 'Create Account'}</Text>
            </TouchableOpacity>
            <View style={s.row}>
              <Text style={s.rowT}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={s.link}>Sign In</Text>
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
  container: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, paddingBottom: 24, gap: 12 },
  back: { width: 38, height: 38, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '900', color: '#FFF' },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 28, elevation: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#1A1A2E', marginBottom: 4 },
  sub: { fontSize: 13, color: '#888', marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 6 },
  input: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E8E8E8', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 4, backgroundColor: '#FAFAFA' },
  icon: { marginRight: 8 },
  field: { flex: 1, fontSize: 15, color: '#1A1A2E' },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  roleBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#E8E8E8', alignItems: 'center', backgroundColor: '#FAFAFA' },
  roleBtnOn: { borderColor: '#FF6B00', backgroundColor: '#FFF3E0' },
  roleT: { fontSize: 14, fontWeight: '600', color: '#888' },
  roleTOn: { color: '#FF6B00' },
  btn: { backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 20, elevation: 4 },
  btnOff: { backgroundColor: '#FFB07A' },
  btnT: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  rowT: { fontSize: 14, color: '#888' },
  link: { fontSize: 14, color: '#FF6B00', fontWeight: '700' },
});
