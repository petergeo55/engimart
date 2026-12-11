import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { getMyOrdersAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useTheme } from '../context/ThemeContext';

const STATUS = {
  pending:    { color: '#FF9800', bg: '#FFF3E0', icon: 'time-outline' },
  confirmed:  { color: '#2196F3', bg: '#E3F2FD', icon: 'checkmark-circle-outline' },
  processing: { color: '#9C27B0', bg: '#F3E5F5', icon: 'construct-outline' },
  shipped:    { color: '#00BCD4', bg: '#E0F7FA', icon: 'car-outline' },
  delivered:  { color: '#4CAF50', bg: '#E8F5E9', icon: 'checkmark-done-circle-outline' },
  cancelled:  { color: '#EF5350', bg: '#FFEBEE', icon: 'close-circle-outline' },
};

export default function OrdersScreen({ navigation }) {
  const [orders,     setOrders]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors, isDark }          = useTheme();

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const load = async () => {
    try { const { data } = await getMyOrdersAPI(); setOrders(data); }
    catch { Alert.alert('Error', 'Could not load orders'); }
    finally { setLoading(false); }
  };

  const onRefresh = useCallback(async () => { setRefreshing(true); await load(); setRefreshing(false); }, []);

  if (loading) return <LoadingSpinner message="Loading orders..." />;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.hdr}><Text style={[s.hdrT, { color: colors.text }]}>My Orders</Text><Text style={[s.count, { color: colors.textSecondary }]}>{orders.length} orders</Text></View>
      <FlatList
        data={orders}
        keyExtractor={(i) => i._id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B00']} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: 64 }}>📦</Text>
            <Text style={[s.emptyT, { color: colors.text }]}>No orders yet</Text>
            <TouchableOpacity style={s.shopBtn} onPress={() => navigation.navigate('HomeTab')}>
              <Text style={s.shopBtnT}>Shop Now</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const cfg = STATUS[item.status] || STATUS.pending;
          const date = new Date(item.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric' });
          return (
            <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
              <View style={s.cHdr}>
                <View>
                  <Text style={[s.orderId, { color: colors.text }]}>#{item._id.slice(-8).toUpperCase()}</Text>
                  <Text style={[s.date, { color: colors.textSecondary }]}>{date}</Text>
                </View>
                <View style={[s.badge, { backgroundColor: cfg.bg }]}>
                  <Ionicons name={cfg.icon} size={14} color={cfg.color} />
                  <Text style={[s.badgeT, { color: cfg.color }]}>{item.status.charAt(0).toUpperCase() + item.status.slice(1)}</Text>
                </View>
              </View>
              <View style={[s.items, { borderColor: colors.border }]}>
                {item.items.slice(0, 2).map((p, i) => (
                  <View key={i} style={s.itemRow}>
                    <Ionicons name="cube-outline" size={14} color={colors.textSecondary} />
                    <Text style={[s.itemT, { color: colors.textSecondary }]} numberOfLines={1}> {p.name} x{p.quantity}</Text>
                  </View>
                ))}
                {item.items.length > 2 && <Text style={[s.more, { color: colors.textSecondary }]}>+{item.items.length - 2} more</Text>}
              </View>
              <View style={s.cFoot}>
                <Text style={[s.total, { color: colors.primary }]}>EGP {Number(item.totalPrice).toFixed(2)}</Text>
                <TouchableOpacity style={[s.detBtn, { backgroundColor: isDark ? '#452a1e' : '#FFF3E0' }]} onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}>
                  <Text style={s.detBtnT}>Details</Text>
                  <Ionicons name="chevron-forward" size={14} color="#FF6B00" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  hdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  hdrT: { fontSize: 22, fontWeight: '800', color: '#1A1A2E' },
  count: { fontSize: 13, color: '#888', fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 30 },
  card: { backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 14, elevation: 3 },
  cHdr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  orderId: { fontSize: 15, fontWeight: '800', color: '#1A1A2E' },
  date: { fontSize: 12, color: '#888', marginTop: 2 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  badgeT: { fontSize: 12, fontWeight: '700' },
  items: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F5F5F5', paddingVertical: 10, marginBottom: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  itemT: { fontSize: 13, color: '#555', flex: 1 },
  more: { fontSize: 12, color: '#999', marginTop: 2 },
  cFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontSize: 18, fontWeight: '900', color: '#FF6B00' },
  detBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF3E0', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  detBtnT: { fontSize: 13, color: '#FF6B00', fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyT: { fontSize: 20, fontWeight: '800', color: '#1A1A2E', marginTop: 16, marginBottom: 28 },
  shopBtn: { backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 },
  shopBtnT: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
