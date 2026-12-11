import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoriesAPI, getProductsAPI } from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard  from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useTheme } from '../context/ThemeContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { addToCart, totalItems } = useCart();
  const [categories, setCategories] = useState([]);
  const [products,   setProducts]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search,     setSearch]     = useState('');
  const [activeCat,  setActiveCat]  = useState(null);
  const { colors, isDark, toggleTheme } = useTheme();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [c, p] = await Promise.all([getCategoriesAPI(), getProductsAPI({ limit: 20 })]);
      setCategories(c.data);
      setProducts(p.data.products);
    } catch (e) { console.log('Home fetch error:', e.message); }
    finally { setLoading(false); }
  };

  const fetchProducts = async (params) => {
    try {
      const r = await getProductsAPI({ ...params, limit: 30 });
      setProducts(r.data.products || []);
    } catch {}
  };

  const handleSearch = () => {
    if (!search.trim()) { setActiveCat(null); fetchAll(); return; }
    setActiveCat(null);
    fetchProducts({ search: search.trim() });
  };

  const handleCategory = async (cat) => {
    setActiveCat(cat);
    setSearch('');
    await fetchProducts({ category: cat._id });
  };

  const handleClear = () => { setSearch(''); setActiveCat(null); fetchAll(); };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setSearch(''); setActiveCat(null);
    await fetchAll();
    setRefreshing(false);
  }, []);

  if (loading && !refreshing) return <LoadingSpinner message="Loading products..." />;

  const Header = () => (
    <View>
      <View style={s.topBar}>
        <View>
          <Text style={[s.greeting, { color: colors.text }]}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={[s.greetSub, { color: colors.textSecondary }]}>Find your engineering tools</Text>
        </View>
        <View style={s.topBarRight}>
          <TouchableOpacity style={[s.themeBtn, { backgroundColor: colors.card }]} onPress={toggleTheme}>
            <Ionicons name={isDark ? 'sunny' : 'moon'} size={24} color={isDark ? '#F1C40F' : colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={[s.cartBtn, { backgroundColor: colors.card }]} onPress={() => navigation.navigate('CartTab')}>
            <Ionicons name="cart-outline" size={26} color={colors.text} />
            {totalItems > 0 && <View style={s.badge}><Text style={s.badgeT}>{totalItems}</Text></View>}
          </TouchableOpacity>
        </View>
      </View>

      <View style={[s.heroBanner, { backgroundColor: isDark ? '#1E293B' : '#FFF3E0', borderColor: isDark ? '#334155' : '#FFE0B2' }]}>
        <Text style={[s.heroTitle, { color: isDark ? '#FFF' : '#E65100' }]}>EngiMart Marketplace</Text>
        <Text style={[s.heroSub, { color: isDark ? '#94A3B8' : '#FB8C00' }]}>Fully integrated web and physical device connection. Seamless purchasing flow guaranteed.</Text>
      </View>

      <View style={s.searchRow}>
        <View style={[s.searchBox, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput style={[s.searchInput, { color: colors.text }]} placeholder="Search tools, brands..." placeholderTextColor={colors.textSecondary} value={search} onChangeText={setSearch} onSubmitEditing={handleSearch} returnKeyType="search" autoCorrect={false} />
          {search ? <TouchableOpacity onPress={handleClear}><Ionicons name="close-circle" size={18} color={colors.textSecondary} /></TouchableOpacity> : null}
        </View>
        <TouchableOpacity style={[s.searchBtn, { backgroundColor: colors.primary }]} onPress={handleSearch}>
          <Ionicons name="search" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>

      {!activeCat && !search && (
        <>
          <Text style={s.sectionTitle}>Categories</Text>
          <View style={s.catGrid}>
            {categories.map((cat, i) => (
              <CategoryCard key={cat._id} category={cat} index={i} onPress={() => handleCategory(cat)} />
            ))}
          </View>
        </>
      )}

      <View style={s.sectionRow}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          {activeCat ? activeCat.icon + ' ' + activeCat.name : search ? 'Results for "' + search + '"' : 'Featured Products'}
        </Text>
        {(activeCat || search) && <TouchableOpacity onPress={handleClear}><Text style={[s.seeAll, { color: colors.primary }]}>Show All</Text></TouchableOpacity>}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]}>
      <FlatList
        data={products}
        keyExtractor={(item) => item._id}
        numColumns={2}
        columnWrapperStyle={s.cols}
        ListHeaderComponent={<Header />}
        renderItem={({ item }) => (
          <ProductCard product={item} onPress={() => navigation.navigate('ProductDetails', { productId: item._id })} onAddToCart={addToCart} />
        )}
        ListEmptyComponent={<View style={s.empty}><Text style={{ fontSize: 48 }}>🔍</Text><Text style={[s.emptyT, { color: colors.textSecondary }]}>No products found</Text></View>}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B00']} />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F9FA' },
  list: { paddingHorizontal: 16, paddingBottom: 30 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 18, paddingBottom: 16 },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 21, fontWeight: '900', color: '#1A1A2E', letterSpacing: -0.3 },
  greetSub: { fontSize: 13.5, color: '#888', fontWeight: '600', marginTop: 3 },
  themeBtn: { 
    width: 48, 
    height: 48, 
    borderRadius: 16, 
    backgroundColor: '#FFF', 
    alignItems: 'center', 
    justifyContent: 'center', 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8
  },
  cartBtn: { 
    width: 48, 
    height: 48, 
    borderRadius: 16, 
    backgroundColor: '#FFF', 
    alignItems: 'center', 
    justifyContent: 'center', 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8
  },
  badge: { position: 'absolute', top: -5, right: -5, backgroundColor: '#FF6B00', borderRadius: 12, width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FFF' },
  badgeT: { color: '#FFF', fontSize: 10.5, fontWeight: '900' },
  searchRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  searchBox: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    borderRadius: 18, 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  searchInput: { flex: 1, fontSize: 14.5, color: '#1A1A2E', fontWeight: '600' },
  searchBtn: { 
    width: 50, 
    height: 50, 
    borderRadius: 18, 
    backgroundColor: '#FF6B00', 
    alignItems: 'center', 
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8
  },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 14 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, marginTop: 6 },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: '#1A1A2E', letterSpacing: -0.2 },
  seeAll: { fontSize: 13.5, color: '#FF6B00', fontWeight: '800' },
  cols: { justifyContent: 'space-between' },
  empty: { alignItems: 'center', marginTop: 50 },
  emptyT: { fontSize: 16.5, color: '#888', fontWeight: '600', marginTop: 14 },
  heroBanner: { 
    borderRadius: 22, 
    padding: 20, 
    marginBottom: 22, 
    borderWidth: 1.5, 
    elevation: 4,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10
  },
  heroBadge: { backgroundColor: '#FF6B00', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 10 },
  heroBadgeT: { color: '#FFF', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  heroTitle: { fontSize: 22, fontWeight: '900', marginBottom: 6, letterSpacing: -0.3 },
  heroSub: { fontSize: 13.5, fontWeight: '700', lineHeight: 19 },
});
