import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getOrderByIdAPI, cancelOrderAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useTheme } from '../context/ThemeContext';

const STEPS = ['pending','confirmed','processing','shipped','delivered'];
const STATUS = {
  pending:    { color: '#FF9800', bg: '#FFF3E0', icon: 'time-outline',                  label: 'Pending' },
  confirmed:  { color: '#2196F3', bg: '#E3F2FD', icon: 'checkmark-circle-outline',      label: 'Confirmed' },
  processing: { color: '#9C27B0', bg: '#F3E5F5', icon: 'construct-outline',             label: 'Processing' },
  shipped:    { color: '#00BCD4', bg: '#E0F7FA', icon: 'car-outline',                   label: 'Shipped' },
  delivered:  { color: '#4CAF50', bg: '#E8F5E9', icon: 'checkmark-done-circle-outline', label: 'Delivered' },
  cancelled:  { color: '#EF5350', bg: '#FFEBEE', icon: 'close-circle-outline',          label: 'Cancelled' },
};

export default function OrderDetailScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const { colors, isDark }    = useTheme();

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { const { data } = await getOrderByIdAPI(orderId); setOrder(data); }
    catch { Alert.alert('Error', 'Could not load order'); navigation.goBack(); }
    finally { setLoading(false); }
  };

  const cancel = () => {
    const executeCancel = async () => {
      try { 
        await cancelOrderAPI(orderId); 
        load(); 
        if (Platform.OS === 'web') window.alert('Cancelled: Order cancelled successfully.');
        else Alert.alert('Cancelled', 'Order cancelled.'); 
      }
      catch (err) { 
        if (Platform.OS === 'web') window.alert('Error: ' + (err.message || 'Cannot cancel'));
        else Alert.alert('Error', err.message || 'Cannot cancel'); 
      }
    };

    if (Platform.OS === 'web') {
      executeCancel();
    } else {
      Alert.alert('Cancel Order', 'Are you sure?', [
        { text: 'No', style: 'cancel' },
        { text: 'Yes, Cancel', style: 'destructive', onPress: executeCancel },
      ]);
    }
  };

  if (loading) return <LoadingSpinner message="Loading order..." />;
  if (!order) return null;

  const cfg = STATUS[order.status] || STATUS.pending;
  const step = STEPS.indexOf(order.status);
  const canCancel = ['pending','confirmed'].includes(order.status);
  const fmt = (d) => new Date(d).toLocaleDateString('en-EG', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.hdr}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={[s.back, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}><Ionicons name="arrow-back" size={22} color={colors.text} /></TouchableOpacity>
        <Text style={[s.hdrT, { color: colors.text }]}>Order Details</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.container}>
        <View style={[s.hero, { backgroundColor: isDark ? colors.card : cfg.bg, borderWidth: isDark ? 1 : 0, borderColor: cfg.color + '40' }]}>
          <View style={[s.heroIcon, { backgroundColor: cfg.color + '22' }]}><Ionicons name={cfg.icon} size={36} color={cfg.color} /></View>
          <Text style={[s.heroStatus, { color: cfg.color }]}>{cfg.label}</Text>
          <Text style={[s.heroId, { color: colors.textSecondary }]}>#{order._id.slice(-10).toUpperCase()}</Text>
          <Text style={[s.heroDate, { color: colors.textSecondary }]}>{fmt(order.createdAt)}</Text>
        </View>

        {order.status !== 'cancelled' && (
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Text style={[s.cardTitle, { color: colors.text }]}>Order Progress</Text>
            {STEPS.map((step_, i) => {
              const done = i <= step;
              const active = i === step;
              return (
                <View key={step_} style={s.stepRow}>
                  <View style={s.stepLeft}>
                    <View style={[s.dot, { backgroundColor: colors.border }, done && s.dotDone, active && { backgroundColor: colors.primary }]}>
                      {done && <Ionicons name="checkmark" size={12} color="#FFF" />}
                    </View>
                    {i < STEPS.length - 1 && <View style={[s.line, { backgroundColor: colors.border }, done && i < step && s.lineDone]} />}
                  </View>
                  <View style={s.stepInfo}>
                    <Text style={[s.stepLabel, { color: colors.textSecondary }, done && { color: colors.text }]}>{STATUS[step_].label}</Text>
                    {active && <Text style={[s.stepActive, { color: colors.primary }]}>Current status</Text>}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
          <Text style={[s.cardTitle, { color: colors.text }]}>Items ({order.items.length})</Text>
          {order.items.map((item, i) => (
            <View key={i} style={[s.itemRow, i < order.items.length - 1 && [s.itemBorder, { borderBottomColor: colors.border }]]}>
              <View style={[s.itemIcon, { backgroundColor: isDark ? '#452a1e' : '#FFF3E0' }]}><Ionicons name="cube-outline" size={22} color={colors.primary} /></View>
              <View style={{ flex: 1 }}>
                <Text style={[s.itemName, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
                <Text style={[s.itemSub, { color: colors.textSecondary }]}>EGP {Number(item.price).toFixed(2)} x {item.quantity}</Text>
              </View>
              <Text style={[s.itemTotal, { color: colors.primary }]}>EGP {(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
          <Text style={[s.cardTitle, { color: colors.text }]}>Payment</Text>
          <View style={s.sRow}><Text style={[s.sLabel, { color: colors.textSecondary }]}>Subtotal</Text><Text style={[s.sVal, { color: colors.text }]}>EGP {Number(order.totalPrice).toFixed(2)}</Text></View>
          <View style={s.sRow}><Text style={[s.sLabel, { color: colors.textSecondary }]}>Delivery</Text><Text style={[s.sVal, { color: '#4CAF50' }]}>Free</Text></View>
          <View style={s.sRow}><Text style={[s.sLabel, { color: colors.textSecondary }]}>Method</Text><Text style={[s.sVal, { color: colors.text }]}>{order.paymentMethod === 'cash' ? 'Cash on Delivery' : order.paymentMethod}</Text></View>
          <View style={[s.sRow, s.totalRow, { borderTopColor: colors.border }]}><Text style={[s.totalLabel, { color: colors.text }]}>Total</Text><Text style={[s.total, { color: colors.primary }]}>EGP {Number(order.totalPrice).toFixed(2)}</Text></View>
        </View>

        {order.shippingAddress ? (
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <Text style={[s.cardTitle, { color: colors.text }]}>Delivery Address</Text>
            <View style={s.addrRow}><Ionicons name="location" size={20} color={colors.primary} /><Text style={[s.addr, { color: colors.textSecondary }]}>{order.shippingAddress}</Text></View>
          </View>
        ) : null}

        {canCancel && <TouchableOpacity style={[s.cancelBtn, { backgroundColor: isDark ? '#451a1e' : '#FFEBEE' }]} onPress={cancel}><Ionicons name="close-circle-outline" size={18} color="#EF5350" /><Text style={s.cancelT}>Cancel Order</Text></TouchableOpacity>}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 2 },
  hdrT: { fontSize: 18, fontWeight: '800', color: '#1A1A2E' },
  container: { paddingHorizontal: 16, paddingBottom: 40 },
  hero: { borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 14 },
  heroIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroStatus: { fontSize: 22, fontWeight: '900', marginBottom: 6 },
  heroId: { fontSize: 14, fontWeight: '700', color: '#444', marginBottom: 4 },
  heroDate: { fontSize: 12, color: '#888' },
  card: { backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 14, elevation: 3 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#1A1A2E', marginBottom: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 44 },
  stepLeft: { alignItems: 'center', width: 28, marginRight: 12 },
  dot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#E0E0E0', alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: '#4CAF50' },
  dotActive: { backgroundColor: '#FF6B00' },
  line: { width: 2, flex: 1, backgroundColor: '#E0E0E0', minHeight: 20, marginVertical: 2 },
  lineDone: { backgroundColor: '#4CAF50' },
  stepInfo: { flex: 1, paddingTop: 2, paddingBottom: 10 },
  stepLabel: { fontSize: 14, fontWeight: '600', color: '#AAA' },
  stepLabelDone: { color: '#1A1A2E' },
  stepActive: { fontSize: 11, color: '#FF6B00', fontWeight: '600', marginTop: 2 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  itemIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF3E0', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  itemName: { fontSize: 13, fontWeight: '700', color: '#1A1A2E', marginBottom: 3 },
  itemSub: { fontSize: 12, color: '#888' },
  itemTotal: { fontSize: 14, fontWeight: '800', color: '#FF6B00' },
  sRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  sLabel: { fontSize: 14, color: '#888' },
  sVal: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: '#1A1A2E' },
  total: { fontSize: 18, fontWeight: '900', color: '#FF6B00' },
  addrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  addr: { flex: 1, fontSize: 14, color: '#555', lineHeight: 20 },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFEBEE', borderRadius: 14, paddingVertical: 14, marginBottom: 12 },
  cancelT: { fontSize: 15, fontWeight: '800', color: '#EF5350' },
});
