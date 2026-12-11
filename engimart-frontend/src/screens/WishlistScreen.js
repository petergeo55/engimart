import React from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist } from '../context/WishlistContext';
import { useCart }     from '../context/CartContext';
import { useTheme }    from '../context/ThemeContext';

export default function WishlistScreen({ navigation }) {
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <View style={s.hdr}><Text style={[s.hdrT, { color: colors.text }]}>My Wishlist</Text><Text style={[s.count, { color: colors.textSecondary }]}>{wishlistItems.length} items</Text></View>
      <FlatList
        data={wishlistItems}
        keyExtractor={(i) => i._id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={{ fontSize: 64 }}>🤍</Text>
            <Text style={[s.emptyT, { color: colors.text }]}>Wishlist is empty</Text>
            <Text style={[s.emptySub, { color: colors.textSecondary }]}>Press the heart icon on any product to save it</Text>
            <TouchableOpacity style={[s.browseBtn, { backgroundColor: colors.primary }]} onPress={() => navigation.navigate('HomeTab')}>
              <Text style={s.browseBtnT}>Browse Products</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
            <TouchableOpacity style={s.cardLeft} onPress={() => navigation.navigate('ProductDetails', { productId: item._id })} activeOpacity={0.85}>
              <Image source={{ uri: item.image || 'https://via.placeholder.com/80' }} style={[s.img, { backgroundColor: colors.border }]} resizeMode="cover" />
              <View style={s.info}>
                <Text style={[s.name, { color: colors.text }]} numberOfLines={2}>{item.name}</Text>
                {item.brand ? <Text style={[s.brand, { color: colors.textSecondary }]}>{item.brand}</Text> : null}
                <Text style={[s.price, { color: colors.primary }]}>EGP {Number(item.price).toFixed(2)}</Text>
              </View>
            </TouchableOpacity>
            <View style={s.actions}>
              <TouchableOpacity style={[s.heartBtn, { backgroundColor: isDark ? '#451a1e' : '#FFEBEE' }]} onPress={() => toggleWishlist(item)}>
                <Ionicons name="heart" size={20} color="#EF5350" />
              </TouchableOpacity>
              <TouchableOpacity style={[s.cartBtn, { backgroundColor: colors.primary }]} onPress={() => { addToCart(item); navigation.navigate('CartTab'); }}>
                <Ionicons name="cart-outline" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}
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
  card: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 16, padding: 12, marginBottom: 12, alignItems: 'center', elevation: 3 },
  cardLeft: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  img: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#F5F5F5' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 14, fontWeight: '700', color: '#1A1A2E', marginBottom: 3 },
  brand: { fontSize: 12, color: '#888', marginBottom: 4 },
  price: { fontSize: 15, fontWeight: '800', color: '#FF6B00' },
  actions: { alignItems: 'center', gap: 8, marginLeft: 8 },
  heartBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
  cartBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FF6B00', alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyT: { fontSize: 20, fontWeight: '800', color: '#1A1A2E', marginTop: 16, marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#888', textAlign: 'center', marginBottom: 28, paddingHorizontal: 30 },
  browseBtn: { backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 32 },
  browseBtnT: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
