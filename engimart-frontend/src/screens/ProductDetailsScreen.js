import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, TextInput, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getProductByIdAPI, addReviewAPI } from '../api/api';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth }     from '../context/AuthContext';
import LoadingSpinner   from '../components/LoadingSpinner';
import { useTheme }     from '../context/ThemeContext';

export default function ProductDetailsScreen({ route, navigation }) {
  const { productId } = route.params;
  const { addToCart }               = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { user }                    = useAuth();
  const { colors, isDark }          = useTheme();

  const [product,   setProduct]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [qty,       setQty]       = useState(1);
  const [rating,    setRating]    = useState(5);
  const [comment,   setComment]   = useState('');
  const [showForm,  setShowForm]  = useState(false);
  const [submitting,setSubmitting]= useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getProductByIdAPI(productId);
      setProduct(data);
    } catch {
      Alert.alert('Error', 'Could not load product');
      navigation.goBack();
    } finally { setLoading(false); }
  };

  const submitReview = async () => {
    if (!comment.trim()) {
      if (Platform.OS === 'web') window.alert('Please write a comment');
      else Alert.alert('Error', 'Please write a comment');
      return;
    }
    setSubmitting(true);
    try {
      await addReviewAPI(productId, { rating, comment: comment.trim() });
      if (Platform.OS === 'web') window.alert('Success: Review submitted!');
      else Alert.alert('Success', 'Review submitted!');
      setComment(''); setRating(5); setShowForm(false);
      load();
    } catch (err) {
      if (Platform.OS === 'web') window.alert('Error: ' + (err.message || 'Could not submit review'));
      else Alert.alert('Error', err.message || 'Could not submit review');
    } finally { setSubmitting(false); }
  };

  if (loading) return <LoadingSpinner message="Loading product..." />;
  if (!product) return null;

  const liked        = isWishlisted(product._id);
  const stockColor   = product.stock === 0 ? '#EF5350' : product.stock < 5 ? '#FF9800' : '#4CAF50';
  const userReviewed = product.reviews?.some((r) => {
    const rid = r.user?._id ? String(r.user._id) : String(r.user);
    return rid === String(user?._id);
  });

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <TouchableOpacity style={[s.back, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </TouchableOpacity>
      <TouchableOpacity style={[s.wish, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]} onPress={() => toggleWishlist(product)}>
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? '#EF5350' : colors.text} />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: product.image || 'https://via.placeholder.com/400x300?text=Tool' }} style={[s.img, { backgroundColor: colors.border }]} resizeMode="cover" />

        <View style={s.body}>
          <View style={[s.catBadge, { backgroundColor: isDark ? colors.border : '#FFF3E0' }]}><Text style={s.catT}>{product.category?.icon} {product.category?.name}</Text></View>
          <Text style={[s.name, { color: colors.text }]}>{product.name}</Text>
          {product.brand ? <Text style={[s.brand, { color: colors.textSecondary }]}>by {product.brand}</Text> : null}

          <View style={s.stars}>
            {[1,2,3,4,5].map((i) => <Ionicons key={i} name={i <= Math.round(product.rating) ? 'star' : 'star-outline'} size={16} color="#FFB800" />)}
            <Text style={[s.ratingT, { color: colors.textSecondary }]}> {Number(product.rating).toFixed(1)} ({product.numReviews} reviews)</Text>
          </View>

          <View style={s.priceRow}>
            <Text style={[s.price, { color: colors.primary }]}>EGP {Number(product.price).toFixed(2)}</Text>
            <View style={[s.stockBadge, { backgroundColor: stockColor + '20' }]}>
              <View style={[s.dot, { backgroundColor: stockColor }]} />
              <Text style={[s.stockT, { color: stockColor }]}>{product.stock === 0 ? 'Out of Stock' : product.stock + ' in stock'}</Text>
            </View>
          </View>

          {product.description ? <><Text style={[s.secTitle, { color: colors.text }]}>Description</Text><Text style={[s.desc, { color: colors.textSecondary }]}>{product.description}</Text></> : null}

          <View style={s.vendorRow}><Ionicons name="storefront-outline" size={16} color={colors.textSecondary} /><Text style={[s.vendorT, { color: colors.textSecondary }]}> Sold by {product.vendor?.name || 'ToolZone Vendor'}</Text></View>

          {product.stock > 0 && (
            <View style={s.qtyRow}>
              <Text style={[s.qtyLabel, { color: colors.text }]}>Quantity</Text>
              <View style={[s.qtyCtrl, { borderColor: colors.primary }]}>
                <TouchableOpacity style={s.qBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}><Ionicons name="remove" size={18} color={colors.primary} /></TouchableOpacity>
                <Text style={[s.qNum, { color: colors.text }]}>{qty}</Text>
                <TouchableOpacity style={s.qBtn} onPress={() => setQty((q) => Math.min(product.stock, q + 1))}><Ionicons name="add" size={18} color={colors.primary} /></TouchableOpacity>
              </View>
            </View>
          )}

          {/* Reviews */}
          <View style={s.revSection}>
            <View style={s.revHeader}>
              <Text style={[s.secTitle, { color: colors.text }]}>Reviews ({product.reviews?.length || 0})</Text>
              {!userReviewed && (
                <TouchableOpacity style={[s.addRevBtn, { backgroundColor: isDark ? colors.border : '#FFF3E0' }]} onPress={() => setShowForm(!showForm)}>
                  <Ionicons name={showForm ? 'close-circle-outline' : 'add-circle-outline'} size={16} color={colors.primary} />
                  <Text style={[s.addRevT, { color: colors.primary }]}>{showForm ? 'Cancel' : 'Add Review'}</Text>
                </TouchableOpacity>
              )}
            </View>

            {showForm && (
              <View style={[s.form, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
                <Text style={[s.formLabel, { color: colors.text }]}>Rating</Text>
                <View style={s.starRow}>
                  {[1,2,3,4,5].map((i) => (
                    <TouchableOpacity key={i} onPress={() => setRating(i)}>
                      <Ionicons name={i <= rating ? 'star' : 'star-outline'} size={32} color="#FFB800" style={{ marginRight: 4 }} />
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={[s.formLabel, { color: colors.text }]}>Comment</Text>
                <TextInput style={[s.revInput, { backgroundColor: colors.inputBg, borderColor: colors.inputBorder, color: colors.text }]} value={comment} onChangeText={setComment} placeholder="Write your review..." placeholderTextColor={colors.textSecondary} multiline numberOfLines={3} textAlignVertical="top" autoCorrect={false} />
                <TouchableOpacity style={[s.submitBtn, submitting && s.submitOff]} onPress={submitReview} disabled={submitting}>
                  <Text style={s.submitT}>{submitting ? 'Submitting...' : 'Submit Review'}</Text>
                </TouchableOpacity>
              </View>
            )}

            {(!product.reviews || product.reviews.length === 0) && !showForm && (
              <Text style={[s.noRev, { color: colors.textSecondary }]}>No reviews yet — be the first!</Text>
            )}

            {product.reviews?.map((r, i) => (
              <View key={i} style={[s.revCard, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
                <View style={s.revTop}>
                  <View style={s.avatar}><Text style={s.avatarT}>{r.name?.charAt(0).toUpperCase()}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.revName, { color: colors.text }]}>{r.name}</Text>
                    <View style={{ flexDirection: 'row', marginTop: 2 }}>
                      {[1,2,3,4,5].map((i) => <Ionicons key={i} name={i <= r.rating ? 'star' : 'star-outline'} size={12} color="#FFB800" />)}
                    </View>
                  </View>
                  <Text style={[s.revDate, { color: colors.textSecondary }]}>{new Date(r.createdAt).toLocaleDateString('en-EG', { day: 'numeric', month: 'short' })}</Text>
                </View>
                <Text style={[s.revComment, { color: colors.textSecondary }]}>{r.comment}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[s.bar, { backgroundColor: colors.card, shadowColor: isDark ? '#000' : undefined }]}>
        <View><Text style={[s.totalLabel, { color: colors.textSecondary }]}>Total</Text><Text style={[s.total, { color: colors.text }]}>EGP {(product.price * qty).toFixed(2)}</Text></View>
        <TouchableOpacity style={[s.addBtn, { backgroundColor: colors.primary }, product.stock === 0 && [s.addOff, { backgroundColor: colors.border }]]} onPress={() => { 
          for (let i = 0; i < qty; i++) addToCart(product); 
          if (Platform.OS === 'web') window.alert(`Added! ${qty}x ${product.name} added to your cart.`);
          else Alert.alert('Added!', qty + 'x ' + product.name); 
        }} disabled={product.stock === 0}>
          <Ionicons name="cart-outline" size={20} color="#FFF" />
          <Text style={s.addT}>{product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  back: { position: 'absolute', top: 48, left: 16, zIndex: 10, width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  wish: { position: 'absolute', top: 48, right: 16, zIndex: 10, width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  img: { width: '100%', height: 300, backgroundColor: '#EEE' },
  body: { padding: 20 },
  catBadge: { alignSelf: 'flex-start', backgroundColor: '#FFF3E0', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 10 },
  catT: { fontSize: 12, color: '#FF6B00', fontWeight: '600' },
  name: { fontSize: 22, fontWeight: '800', color: '#1A1A2E', marginBottom: 4 },
  brand: { fontSize: 14, color: '#888', marginBottom: 10 },
  stars: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  ratingT: { fontSize: 13, color: '#888', marginLeft: 4 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  price: { fontSize: 28, fontWeight: '900', color: '#FF6B00' },
  stockBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  stockT: { fontSize: 12, fontWeight: '700' },
  secTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  desc: { fontSize: 14, color: '#555', lineHeight: 22, marginBottom: 16 },
  vendorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  vendorT: { fontSize: 13, color: '#888' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  qtyLabel: { fontSize: 16, fontWeight: '700', color: '#1A1A2E' },
  qtyCtrl: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#FF6B00', borderRadius: 14 },
  qBtn: { paddingHorizontal: 14, paddingVertical: 8 },
  qNum: { fontSize: 16, fontWeight: '800', color: '#1A1A2E', paddingHorizontal: 14 },
  revSection: { marginTop: 10 },
  revHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  addRevBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF3E0', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  addRevT: { fontSize: 13, color: '#FF6B00', fontWeight: '600' },
  form: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2 },
  formLabel: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 8 },
  starRow: { flexDirection: 'row', marginBottom: 14 },
  revInput: { borderWidth: 1.5, borderColor: '#E8E8E8', borderRadius: 12, padding: 12, fontSize: 14, color: '#1A1A2E', backgroundColor: '#FAFAFA', minHeight: 80, marginBottom: 12 },
  submitBtn: { backgroundColor: '#FF6B00', borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  submitOff: { backgroundColor: '#FFB07A' },
  submitT: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  noRev: { fontSize: 13, color: '#AAA', textAlign: 'center', paddingVertical: 20 },
  revCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 2 },
  revTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FF6B00', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarT: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  revName: { fontSize: 14, fontWeight: '700', color: '#1A1A2E' },
  revDate: { fontSize: 11, color: '#AAA' },
  revComment: { fontSize: 13, color: '#555', lineHeight: 20 },
  bar: { flexDirection: 'row', padding: 16, paddingBottom: 28, backgroundColor: '#FFF', alignItems: 'center', gap: 12, elevation: 8 },
  totalLabel: { fontSize: 12, color: '#888' },
  total: { fontSize: 20, fontWeight: '900', color: '#1A1A2E' },
  addBtn: { flex: 1, backgroundColor: '#FF6B00', borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addOff: { backgroundColor: '#CCC' },
  addT: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
