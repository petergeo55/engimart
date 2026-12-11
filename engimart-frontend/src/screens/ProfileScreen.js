import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, TextInput, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { updateProfileAPI } from '../api/api';
import { useTheme } from '../context/ThemeContext';

const ROLES = { user: { label: 'Buyer', color: '#2196F3', bg: '#E3F2FD' }, vendor: { label: 'Vendor', color: '#9C27B0', bg: '#F3E5F5' }, admin: { label: 'Admin', color: '#EF5350', bg: '#FFEBEE' } };

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuth();
  const { clearCart } = useCart();
  const { colors, isDark, toggleTheme } = useTheme();
  const [editing, setEditing] = useState(false);
  const [name,    setName]    = useState(user?.name || '');
  const [phone,   setPhone]   = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saving,  setSaving]  = useState(false);
  const role = ROLES[user?.role] || ROLES.user;

  const save = async () => {
    if (!name.trim()) {
      if (Platform.OS === 'web') window.alert('Name cannot be empty');
      else Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    setSaving(true);
    try {
      const { data } = await updateProfileAPI({ name: name.trim(), phone, address });
      updateUser(data);
      setEditing(false);
      if (Platform.OS === 'web') window.alert('Saved: Profile updated successfully.');
      else Alert.alert('Saved', 'Profile updated.');
    } catch (err) { 
      if (Platform.OS === 'web') window.alert('Error: ' + (err.message || 'Could not update'));
      else Alert.alert('Error', err.message || 'Could not update'); 
    }
    finally { setSaving(false); }
  };

  const doLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Logout\nAre you sure you want to log out?')) {
        clearCart(); 
        logout();
      }
    } else {
      Alert.alert('Logout', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => { clearCart(); logout(); } },
      ]);
    }
  };

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
        <View style={[s.hero, { backgroundColor: colors.primary }]}>
          <View style={s.avatar}><Text style={s.avatarT}>{user?.name?.charAt(0).toUpperCase()}</Text></View>
          <Text style={s.name}>{user?.name}</Text>
          <Text style={s.email}>{user?.email}</Text>
          <View style={[s.roleBadge, { backgroundColor: role.bg }]}>
            <Text style={[s.roleT, { color: role.color }]}>{role.label}</Text>
          </View>
        </View>

        <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
          <View style={s.cardHdr}>
            <Text style={[s.cardTitle, { color: colors.text }]}>Personal Info</Text>
            <TouchableOpacity style={[s.editBtn, { backgroundColor: isDark ? colors.border : '#FFF3E0' }, editing && [s.editBtnOn, { backgroundColor: isDark ? '#451a1e' : '#FFEBEE' }]]} onPress={() => { if (editing) { setName(user?.name || ''); setPhone(user?.phone || ''); setAddress(user?.address || ''); } setEditing(!editing); }}>
              <Ionicons name={editing ? 'close-outline' : 'create-outline'} size={16} color={editing ? '#EF5350' : colors.primary} />
              <Text style={[s.editBtnT, { color: colors.primary }, editing && { color: '#EF5350' }]}>{editing ? 'Cancel' : 'Edit'}</Text>
            </TouchableOpacity>
          </View>
          {editing ? (
            <>
              {[['Full Name','person-outline',name,setName,'words'],['Phone','call-outline',phone,setPhone,'phone-pad'],['Address','location-outline',address,setAddress,'default']].map(([label, icon, val, setter, kb]) => (
                <View key={label} style={s.field}>
                  <Text style={[s.label, { color: colors.textSecondary }]}>{label}</Text>
                  <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}><Ionicons name={icon} size={17} color={colors.textSecondary} style={{ marginRight: 8 }} /><TextInput style={[s.textInput, { color: colors.text }]} value={val} onChangeText={setter} placeholder={label} placeholderTextColor={colors.textSecondary} keyboardType={kb} autoCapitalize={kb === 'words' ? 'words' : 'none'} autoCorrect={false} /></View>
                </View>
              ))}
              <TouchableOpacity style={[s.saveBtn, saving && s.saveBtnOff]} onPress={save} disabled={saving}>
                <Text style={s.saveBtnT}>{saving ? 'Saving...' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {[['person-outline','Name',user?.name],['mail-outline','Email',user?.email],['call-outline','Phone',user?.phone || 'Not set'],['location-outline','Address',user?.address || 'Not set']].map(([icon, label, val]) => (
                <View key={label} style={s.infoRow}>
                  <View style={[s.infoIcon, { backgroundColor: isDark ? colors.border : '#FFF3E0' }]}><Ionicons name={icon} size={18} color={colors.primary} /></View>
                  <View><Text style={[s.infoLabel, { color: colors.textSecondary }]}>{label}</Text><Text style={[s.infoVal, { color: colors.text }]}>{val}</Text></View>
                </View>
              ))}
            </>
          )}
        </View>

        <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
          <Text style={[s.cardTitle, { color: colors.text }]}>Quick Links</Text>
          {[
            { icon: isDark ? 'moon' : 'sunny', label: isDark ? 'Dark Mode' : 'Light Mode', color: isDark ? '#334155' : '#FFF3E0', iconColor: isDark ? '#F1C40F' : '#FF6B00', onPress: toggleTheme },
            { icon: 'receipt-outline', label: 'My Orders', color: '#FFF3E0', iconColor: '#FF6B00', onPress: () => navigation.navigate('Orders') },
            ...(user?.role === 'vendor' ? [{ icon: 'add-circle-outline', label: 'Add Product', color: '#F3E5F5', iconColor: '#9C27B0', onPress: () => navigation.navigate('AddProduct') }] : []),
          ].map((item) => (
            <TouchableOpacity key={item.label} style={[s.menuItem, { borderBottomColor: colors.border }]} onPress={item.onPress}>
              <View style={s.menuLeft}>
                <View style={[s.menuIcon, { backgroundColor: isDark && item.label !== 'Dark Mode' && item.label !== 'Light Mode' ? colors.border : item.color }]}><Ionicons name={item.icon} size={18} color={item.iconColor} /></View>
                <Text style={[s.menuT, { color: colors.text }]}>{item.label}</Text>
              </View>
              {item.label === 'Dark Mode' || item.label === 'Light Mode' ? (
                <View style={[s.toggleTrack, isDark && s.toggleTrackOn]}><View style={[s.toggleThumb, isDark && s.toggleThumbOn]} /></View>
              ) : (
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[s.logoutBtn, { backgroundColor: isDark ? '#451a1e' : '#FFEBEE' }]} onPress={doLogout}>
          <Ionicons name="log-out-outline" size={20} color="#EF5350" />
          <Text style={s.logoutT}>Logout</Text>
        </TouchableOpacity>
        <Text style={[s.version, { color: colors.textSecondary }]}>ToolZone v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  container: { paddingHorizontal: 16, paddingBottom: 40 },
  hero: { backgroundColor: '#FF6B00', borderRadius: 24, padding: 28, alignItems: 'center', marginTop: 16, marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarT: { fontSize: 36, fontWeight: '900', color: '#FFF' },
  name: { fontSize: 20, fontWeight: '800', color: '#FFF', marginBottom: 4 },
  email: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginBottom: 10 },
  roleBadge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  roleT: { fontSize: 13, fontWeight: '700' },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 18, marginBottom: 14, elevation: 3 },
  cardHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1A1A2E' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: '#FFF3E0' },
  editBtnOn: { backgroundColor: '#FFEBEE' },
  editBtnT: { fontSize: 13, fontWeight: '700', color: '#FF6B00' },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  infoIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#FFF3E0', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoLabel: { fontSize: 11, color: '#999', marginBottom: 1 },
  infoVal: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E8E8E8', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FAFAFA' },
  textInput: { flex: 1, fontSize: 14, color: '#1A1A2E' },
  saveBtn: { backgroundColor: '#FF6B00', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  saveBtnOff: { backgroundColor: '#FFB07A' },
  saveBtnT: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuT: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFEBEE', borderRadius: 16, paddingVertical: 16, marginBottom: 12 },
  logoutT: { fontSize: 15, fontWeight: '800', color: '#EF5350' },
  version: { textAlign: 'center', fontSize: 12, color: '#CCC' },
  toggleTrack: { width: 40, height: 22, borderRadius: 11, backgroundColor: '#E0E0E0', justifyContent: 'center', padding: 2 },
  toggleTrackOn: { backgroundColor: '#FF6B00' },
  toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#FFF' },
  toggleThumbOn: { transform: [{ translateX: 18 }] },
});
