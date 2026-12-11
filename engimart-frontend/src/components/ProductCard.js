import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';

const ProductCard = ({ product, onPress, onAddToCart }) => {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { colors, isDark } = useTheme();
  const liked = isWishlisted(product._id);
  return (
    <TouchableOpacity style={[s.card, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]} onPress={onPress} activeOpacity={0.9}>
      <Image source={{ uri: product.image || 'https://via.placeholder.com/300x200?text=Tool' }} style={[s.img, { backgroundColor: colors.border }]} resizeMode="cover" />
      {product.stock === 0 && <View style={s.oos}><Text style={s.oosT}>Out of Stock</Text></View>}
      <TouchableOpacity style={[s.heart, { backgroundColor: isDark ? 'rgba(30,41,59,0.8)' : 'rgba(255,255,255,0.92)' }]} onPress={() => toggleWishlist(product)}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={18} color={liked ? '#EF5350' : colors.textSecondary} />
      </TouchableOpacity>
      <View style={s.info}>
        <Text style={[s.name, { color: colors.text }]} numberOfLines={2}>{product.name}</Text>
        {product.brand ? <Text style={[s.brand, { color: colors.textSecondary }]}>{product.brand}</Text> : null}
        <View style={s.row}>
          <Text style={s.price}>EGP {Number(product.price).toFixed(2)}</Text>
          <TouchableOpacity style={[s.addBtn, { backgroundColor: colors.primary }, product.stock === 0 && [s.addBtnOff, { backgroundColor: colors.border }]]} onPress={() => product.stock > 0 && onAddToCart && onAddToCart(product)} disabled={product.stock === 0}>
            <Ionicons name={product.stock > 0 ? 'add' : 'close'} size={18} color={product.stock > 0 ? '#FFF' : colors.textSecondary} />
          </TouchableOpacity>
        </View>
        <View style={s.stars}>
          <Ionicons name="star" size={11} color="#FFB800" />
          <Text style={[s.rating, { color: colors.textSecondary }]}>{Number(product.rating || 0).toFixed(1)} ({product.numReviews || 0})</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
const s = StyleSheet.create({
  card: { 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    marginBottom: 18, 
    elevation: 6, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    overflow: 'hidden', 
    width: '47%',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)'
  },
  img: { width: '100%', height: 145, backgroundColor: '#F8F9FA' },
  oos: { 
    position: 'absolute', 
    top: 10, 
    left: 10, 
    backgroundColor: '#EF5350', 
    borderRadius: 12, 
    paddingHorizontal: 10, 
    paddingVertical: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4
  },
  oosT: { color: '#FFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.3 },
  heart: { 
    position: 'absolute', 
    top: 10, 
    right: 10, 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    backgroundColor: 'rgba(255,255,255,0.95)', 
    alignItems: 'center', 
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6
  },
  info: { padding: 12, paddingTop: 10 },
  name: { fontSize: 13.5, fontWeight: '800', color: '#1A1A2E', marginBottom: 3, lineHeight: 19 },
  brand: { fontSize: 11, color: '#888', fontWeight: '600', marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  price: { fontSize: 15, fontWeight: '900', color: '#FF6B00' },
  addBtn: { 
    backgroundColor: '#FF6B00', 
    borderRadius: 12, 
    width: 34, 
    height: 34, 
    alignItems: 'center', 
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  addBtnOff: { backgroundColor: '#E0E0E0', shadowOpacity: 0 },
  stars: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  rating: { fontSize: 11.5, color: '#888', fontWeight: '600' },
});
export default ProductCard;
