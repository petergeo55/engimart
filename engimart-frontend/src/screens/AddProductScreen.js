import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoriesAPI, createProductAPI } from '../api/api';
import { useTheme } from '../context/ThemeContext';

export default function AddProductScreen({ navigation }) {
  const [name,     setName]     = useState('');
  const [desc,     setDesc]     = useState('');
  const [price,    setPrice]    = useState('');
  const [stock,    setStock]    = useState('');
  const [image,    setImage]    = useState('');
  const [brand,    setBrand]    = useState('');
  const [catId,    setCatId]    = useState('');
  const [cats,     setCats]     = useState([]);
  const [loading,  setLoading]  = useState(false);
  const { colors, isDark }      = useTheme();

  useEffect(() => { getCategoriesAPI().then((r) => setCats(r.data)).catch(() => {}); }, []);

  const submit = async () => {
    if (!name.trim() || !price || !catId) return Alert.alert('Error', 'Name, price, and category are required');
    if (isNaN(price) || Number(price) <= 0) return Alert.alert('Error', 'Enter a valid price');
    if (stock && isNaN(stock)) return Alert.alert('Error', 'Enter a valid stock number');
    setLoading(true);
    try {
      await createProductAPI({ name: name.trim(), description: desc, price: Number(price), stock: Number(stock) || 0, image, brand, category: catId });
      if (Platform.OS === 'web') {
        window.alert('Product Added! Your product is now live.');
        navigation.goBack();
      } else {
        Alert.alert('Product Added!', 'Your product is now live.', [
          { text: 'Add Another', onPress: () => { setName(''); setDesc(''); setPrice(''); setStock(''); setImage(''); setBrand(''); setCatId(''); } },
          { text: 'Go Back', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) { 
      if (Platform.OS === 'web') window.alert('Error: ' + (err.message || 'Failed to add product'));
      else Alert.alert('Error', err.message || 'Failed to add product'); 
    }
    finally { setLoading(false); }
  };

  const F = ({ label, val, setter, placeholder, keyboard, multiline, icon }) => (
    <View style={s.field}>
      <Text style={[s.label, { color: colors.textSecondary }]}>{label}</Text>
      <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }, multiline && { height: 90, alignItems: 'flex-start' }]}>
        <Ionicons name={icon} size={17} color={colors.textSecondary} style={{ marginRight: 8, marginTop: multiline ? 2 : 0 }} />
        <TextInput style={[s.textInput, { color: colors.text }, multiline && { height: 70, textAlignVertical: 'top' }]} value={val} onChangeText={setter} placeholder={placeholder} placeholderTextColor={colors.textSecondary} keyboardType={keyboard || 'default'} multiline={multiline} autoCorrect={false} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.hdr}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[s.back, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={[s.hdrT, { color: colors.text }]}>Add Product</Text>
        <View style={{ width: 40 }} />
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.form} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <F label="Product Name *" val={name} setter={setName} placeholder="e.g. DeWalt Drill Machine" icon="cube-outline" />
          <F label="Description" val={desc} setter={setDesc} placeholder="Describe the product..." icon="document-text-outline" multiline />
          <F label="Brand" val={brand} setter={setBrand} placeholder="e.g. DeWalt, Bosch" icon="ribbon-outline" />
          <View style={s.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Price (EGP) *</Text>
              <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}><Ionicons name="pricetag-outline" size={17} color={colors.textSecondary} style={{ marginRight: 8 }} /><TextInput style={[s.textInput, { color: colors.text }]} value={price} onChangeText={setPrice} placeholder="0.00" placeholderTextColor={colors.textSecondary} keyboardType="decimal-pad" /></View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.label, { color: colors.textSecondary }]}>Stock *</Text>
              <View style={[s.input, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }]}><Ionicons name="layers-outline" size={17} color={colors.textSecondary} style={{ marginRight: 8 }} /><TextInput style={[s.textInput, { color: colors.text }]} value={stock} onChangeText={setStock} placeholder="0" placeholderTextColor={colors.textSecondary} keyboardType="number-pad" /></View>
            </View>
          </View>
          <F label="Image URL" val={image} setter={setImage} placeholder="https://..." icon="image-outline" />
          <Text style={[s.label, { color: colors.textSecondary }]}>Category *</Text>
          <View style={s.catGrid}>
            {cats.map((cat) => (
              <TouchableOpacity key={cat._id} style={[s.catChip, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder }, catId === cat._id && [s.catChipOn, { borderColor: colors.primary, backgroundColor: isDark ? '#452a1e' : '#FFF3E0' }]]} onPress={() => setCatId(cat._id)}>
                <Text style={s.catIcon}>{cat.icon}</Text>
                <Text style={[s.catT, { color: colors.textSecondary }, catId === cat._id && { color: colors.primary }]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[s.btn, loading && s.btnOff]} onPress={submit} disabled={loading}>
            <Ionicons name="add-circle-outline" size={20} color="#FFF" />
            <Text style={s.btnT}>{loading ? 'Adding...' : 'Add Product'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 2 },
  hdrT: { fontSize: 18, fontWeight: '800', color: '#1A1A2E' },
  form: { padding: 16, paddingBottom: 40 },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#E8E8E8', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FFF' },
  textInput: { flex: 1, fontSize: 14, color: '#1A1A2E' },
  row: { flexDirection: 'row', marginBottom: 14 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: '#E8E8E8', backgroundColor: '#FFF' },
  catChipOn: { borderColor: '#FF6B00', backgroundColor: '#FFF3E0' },
  catIcon: { fontSize: 16 },
  catT: { fontSize: 13, fontWeight: '600', color: '#888' },
  catTOn: { color: '#FF6B00' },
  btn: { backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20 },
  btnOff: { backgroundColor: '#FFB07A' },
  btnT: { color: '#FFF', fontSize: 16, fontWeight: '800' },
});
