import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Image, Alert, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrderAPI } from '../api/api';
import { useTheme } from '../context/ThemeContext';

export default function CartScreen({ navigation }) {
  const { cartItems, removeFromCart, increaseQty, decreaseQty, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const [address, setAddress] = useState(user?.address || '');
  const [placing, setPlacing] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const { colors, isDark } = useTheme();

  const placeOrder = async () => {
    if (!address.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Please enter your delivery address in the box below before placing your order.');
        return;
      }
      return Alert.alert('Error', 'Please enter your delivery address');
    }
    
    const executeOrder = async () => {
      setPlacing(true);
      try {
        await createOrderAPI({ items: cartItems.map((i) => ({ product: i._id, quantity: i.quantity })), shippingAddress: address, paymentMethod: 'cash' });
        clearCart();
        if (Platform.OS === 'web') {
          setSuccessMsg(true);
        } else {
          Alert.alert('Order Placed!', 'Your order has been placed.', [
            { text: 'View Orders', onPress: () => navigation.navigate('OrdersTab') },
            { text: 'OK' },
          ]);
        }
      } catch (err) {
        if (Platform.OS === 'web') window.alert('Error: ' + (err.message || 'Failed to place order'));
        else Alert.alert('Error', err.message || 'Failed to place order');
      } finally { setPlacing(false); }
    };

    if (Platform.OS === 'web') {
      executeOrder();
    } else {
      Alert.alert('Confirm Order', 'Total: EGP ' + totalPrice.toFixed(2) + '\nProceed?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Place Order', onPress: executeOrder },
      ]);
    }
  };

  if (successMsg) return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.successContainer}>
        <View style={s.successCircle}>
          <Ionicons name="checkmark" size={50} color="#FFF" />
        </View>
        <Text style={[s.successTitle, { color: colors.text }]}>Order Placed Successfully!</Text>
        <Text style={[s.successSub, { color: colors.textSecondary }]}>Thank you for your order. We are now processing it.</Text>
        <TouchableOpacity style={s.successBtn} onPress={() => { setSuccessMsg(false); navigation.navigate('OrdersTab'); }}>
          <Text style={s.successBtnT}>View My Orders</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.continueBtn} onPress={() => { setSuccessMsg(false); navigation.navigate('HomeTab'); }}>
          <Text style={[s.continueBtnT, { color: colors.primary }]}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  if (cartItems.length === 0) return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.hdr}><Text style={[s.hdrT, { color: colors.text }]}>My Cart</Text></View>
      <View style={s.empty}>
        <Text style={{ fontSize: 64 }}>🛒</Text>
        <Text style={[s.emptyT, { color: colors.text }]}>Your cart is empty</Text>
        <TouchableOpacity style={s.browseBtn} onPress={() => navigation.navigate('HomeTab')}>
          <Text style={s.browseBtnT}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={[s.cartBanner, { backgroundColor: isDark ? '#1E293B' : '#E8F5E9', borderColor: isDark ? '#334155' : '#C8E6C9' }]}>
        <Text style={[s.cartBannerT, { color: isDark ? '#4CAF50' : '#1B5E20' }]}>🔒 Secure Presentation API Hooked</Text>
        <Text style={[s.cartBannerSub, { color: isDark ? '#94A3B8' : '#2E7D32' }]}>Instant localhost routing active. Demo items ship automatically.</Text>
      </View>
      <View style={s.hdr}>
        <Text style={[s.hdrT, { color: colors.text }]}>My Cart ({cartItems.length})</Text>
        <TouchableOpacity onPress={() => {
          if (Platform.OS === 'web') {
            if (window.confirm('Remove all items?')) clearCart();
          } else {
            Alert.alert('Clear', 'Remove all items?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: clearCart }]);
          }
        }}>
          <Text style={s.clearT}>Clear All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={cartItems}
        keyExtractor={(i) => i._id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Image source={{ uri: item.image || 'https://via.placeholder.com/80' }} style={[s.img, { backgroundColor: colors.border }]} resizeMode="cover" />
            <View style={s.info}>
              <Text style={[s.iName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
              <Text style={[s.iPrice, { color: colors.primary }]}>EGP {Number(item.price).toFixed(2)}</Text>
              <View style={s.qtyRow}>
                <TouchableOpacity style={s.qBtn} onPress={() => decreaseQty(item._id)}><Ionicons name="remove" size={16} color={colors.primary} /></TouchableOpacity>
                <Text style={[s.qNum, { color: colors.text }]}>{item.quantity}</Text>
                <TouchableOpacity style={s.qBtn} onPress={() => increaseQty(item._id)}><Ionicons name="add" size={16} color={colors.primary} /></TouchableOpacity>
                <Text style={[s.sub, { color: colors.textSecondary }]}> = EGP {(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            </View>
            <TouchableOpacity style={[s.del, { backgroundColor: isDark ? '#451a1e' : '#FFEBEE' }]} onPress={() => removeFromCart(item._id)}>
              <Ionicons name="trash-outline" size={20} color="#EF5350" />
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={
          <View style={[s.addrBox, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Text style={[s.addrLabel, { color: colors.text }]}><Ionicons name="location-outline" size={15} /> Delivery Address</Text>
            <TextInput style={[s.addrInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} placeholder="Enter your full address..." placeholderTextColor={colors.textSecondary} value={address} onChangeText={setAddress} multiline numberOfLines={2} autoCorrect={false} />
          </View>
        }
      />
      <View style={[s.summary, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
        <View style={s.sRow}><Text style={[s.sLabel, { color: colors.textSecondary }]}>Subtotal</Text><Text style={[s.sVal, { color: colors.text }]}>EGP {totalPrice.toFixed(2)}</Text></View>
        <View style={s.sRow}><Text style={[s.sLabel, { color: colors.textSecondary }]}>Delivery</Text><Text style={[s.sVal, { color: '#4CAF50' }]}>Free</Text></View>
        <View style={[s.sRow, s.totalRow, { borderTopColor: colors.border }]}><Text style={[s.totalLabel, { color: colors.text }]}>Total</Text><Text style={[s.total, { color: colors.primary }]}>EGP {totalPrice.toFixed(2)}</Text></View>
        <TouchableOpacity style={[s.orderBtn, placing && s.orderOff]} onPress={placeOrder} disabled={placing}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" />
          <Text style={s.orderT}>{placing ? 'Placing Order...' : 'Place Order'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  hdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 14 },
  hdrT: { fontSize: 23, fontWeight: '900', color: '#1A1A2E', letterSpacing: -0.3 },
  clearT: { fontSize: 14, color: '#EF5350', fontWeight: '800' },
  list: { paddingHorizontal: 16, paddingBottom: 10 },
  card: { 
    flexDirection: 'row', 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    padding: 14, 
    marginBottom: 14, 
    alignItems: 'center', 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  img: { width: 75, height: 75, borderRadius: 14, backgroundColor: '#F0F2F5' },
  info: { flex: 1, marginHorizontal: 14 },
  iName: { fontSize: 14.5, fontWeight: '800', color: '#1A1A2E', marginBottom: 5 },
  iPrice: { fontSize: 15, fontWeight: '900', color: '#FF6B00', marginBottom: 8 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qBtn: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#FF6B00', alignItems: 'center', justifyContent: 'center' },
  qNum: { fontSize: 15.5, fontWeight: '900', color: '#1A1A2E', minWidth: 22, textAlign: 'center' },
  sub: { fontSize: 12.5, color: '#888', fontWeight: '600' },
  del: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFF0F2', alignItems: 'center', justifyContent: 'center' },
  addrBox: { 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    padding: 18, 
    marginTop: 6, 
    marginBottom: 18, 
    marginHorizontal: 16, 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  addrLabel: { fontSize: 14.5, fontWeight: '800', color: '#1A1A2E', marginBottom: 10 },
  addrInput: { borderWidth: 1.5, borderColor: '#EBF0F5', borderRadius: 14, padding: 12, fontSize: 14.5, color: '#1A1A2E', backgroundColor: '#FCFDFE', minHeight: 65, textAlignVertical: 'top', fontWeight: '600' },
  summary: { 
    backgroundColor: '#FFF', 
    padding: 24, 
    paddingBottom: 34, 
    borderTopLeftRadius: 30, 
    borderTopRightRadius: 30, 
    elevation: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.02)'
  },
  sRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sLabel: { fontSize: 14.5, color: '#888', fontWeight: '600' },
  sVal: { fontSize: 14.5, fontWeight: '800', color: '#1A1A2E' },
  totalRow: { borderTopWidth: 1.5, borderTopColor: '#F0F2F5', paddingTop: 14, marginTop: 6 },
  totalLabel: { fontSize: 17, fontWeight: '900', color: '#1A1A2E' },
  total: { fontSize: 21, fontWeight: '900', color: '#FF6B00' },
  orderBtn: { 
    backgroundColor: '#FF6B00', 
    borderRadius: 16, 
    paddingVertical: 18, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    marginTop: 16,
    elevation: 5,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10
  },
  orderOff: { backgroundColor: '#FFC8A3', shadowOpacity: 0 },
  orderT: { color: '#FFF', fontSize: 16.5, fontWeight: '900', letterSpacing: 0.3 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyT: { fontSize: 21, fontWeight: '900', color: '#1A1A2E', marginTop: 18, marginBottom: 32, letterSpacing: -0.2 },
  browseBtn: { backgroundColor: '#FF6B00', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 36, elevation: 4, shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.2, shadowRadius: 6 },
  browseBtnT: { color: '#FFF', fontSize: 15.5, fontWeight: '900' },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  successCircle: { 
    width: 110, 
    height: 110, 
    borderRadius: 55, 
    backgroundColor: '#4CAF50', 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginBottom: 28, 
    elevation: 8,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12
  },
  successTitle: { fontSize: 26, fontWeight: '900', marginBottom: 14, textAlign: 'center', color: '#1A1A2E', letterSpacing: -0.3 },
  successSub: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 36, lineHeight: 23, fontWeight: '600' },
  successBtn: { 
    backgroundColor: '#FF6B00', 
    borderRadius: 16, 
    paddingVertical: 18, 
    width: '100%', 
    alignItems: 'center', 
    marginBottom: 14, 
    elevation: 4,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8
  },
  successBtnT: { color: '#FFF', fontSize: 16.5, fontWeight: '900' },
  continueBtn: { paddingVertical: 14, width: '100%', alignItems: 'center' },
  continueBtnT: { fontSize: 15.5, fontWeight: '800', color: '#888' },
  cartBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    elevation: 2,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6
  },
  cartBannerT: { fontSize: 14.5, fontWeight: '900', marginBottom: 3 },
  cartBannerSub: { fontSize: 12, fontWeight: '600' }
});
