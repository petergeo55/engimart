import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth }     from '../context/AuthContext';
import { useCart }     from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme }    from '../context/ThemeContext';

import LoginScreen          from '../screens/LoginScreen';
import RegisterScreen       from '../screens/RegisterScreen';
import HomeScreen           from '../screens/HomeScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import CartScreen           from '../screens/CartScreen';
import OrdersScreen         from '../screens/OrdersScreen';
import OrderDetailScreen    from '../screens/OrderDetailScreen';
import ProfileScreen        from '../screens/ProfileScreen';
import AddProductScreen     from '../screens/AddProductScreen';
import WishlistScreen       from '../screens/WishlistScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();
const NO_HEADER = { headerShown: false };

const AuthStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Login"    component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const HomeStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Home"           component={HomeScreen} />
    <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
  </Stack.Navigator>
);

const WishlistStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Wishlist"       component={WishlistScreen} />
    <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
  </Stack.Navigator>
);

const CartStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Cart"        component={CartScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </Stack.Navigator>
);

const OrdersStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Orders"      component={OrdersScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={NO_HEADER}>
    <Stack.Screen name="Profile"        component={ProfileScreen} />
    <Stack.Screen name="AddProduct"     component={AddProductScreen} />
    <Stack.Screen name="Orders"         component={OrdersScreen} />
    <Stack.Screen name="OrderDetail"    component={OrderDetailScreen} />
  </Stack.Navigator>
);

const MainTabs = () => {
  const { totalItems }    = useCart();
  const { wishlistItems } = useWishlist();
  const { colors }        = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor:   colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.card, borderTopWidth: 0, height: 64, paddingBottom: 10, paddingTop: 8, elevation: 10 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ focused, color }) => {
          const map = { HomeTab: focused ? 'home' : 'home-outline', WishlistTab: focused ? 'heart' : 'heart-outline', CartTab: focused ? 'cart' : 'cart-outline', OrdersTab: focused ? 'receipt' : 'receipt-outline', ProfileTab: focused ? 'person' : 'person-outline' };
          return (
            <View>
              <Ionicons name={map[route.name] || 'ellipse-outline'} size={22} color={color} />
              {route.name === 'CartTab' && totalItems > 0 && (
                <View style={s.badge}><Text style={s.badgeT}>{totalItems > 99 ? '99+' : totalItems}</Text></View>
              )}
              {route.name === 'WishlistTab' && wishlistItems.length > 0 && (
                <View style={[s.badge, { backgroundColor: '#EF5350' }]}><Text style={s.badgeT}>{wishlistItems.length}</Text></View>
              )}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab"     component={HomeStack}     options={{ title: 'Home' }} />
      <Tab.Screen name="WishlistTab" component={WishlistStack} options={{ title: 'Wishlist' }} />
      <Tab.Screen name="CartTab"     component={CartStack}     options={{ title: 'Cart' }} />
      <Tab.Screen name="OrdersTab"   component={OrdersStack}   options={{ title: 'Orders' }} />
      <Tab.Screen name="ProfileTab"  component={ProfileStack}  options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  const { user, loading } = useAuth();
  const { colors } = useTheme();
  
  if (loading) {
    return (
      <View style={[s.splash, { backgroundColor: colors.primary }]}>
        <Text style={s.splashIcon}>🔧</Text>
        <Text style={s.splashName}>ToolZone</Text>
        <ActivityIndicator size="large" color="#FFF" style={{ marginTop: 24 }} />
      </View>
    );
  }
  return <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.background } }}>{user ? <MainTabs /> : <AuthStack />}</NavigationContainer>;
};

const s = StyleSheet.create({
  badge: { position: 'absolute', top: -6, right: -8, backgroundColor: '#FF6B00', borderRadius: 9, minWidth: 17, height: 17, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeT: { color: '#FFF', fontSize: 9, fontWeight: '900' },
  splash: { flex: 1, backgroundColor: '#FF6B00', alignItems: 'center', justifyContent: 'center' },
  splashIcon: { fontSize: 64, marginBottom: 8 },
  splashName: { fontSize: 36, fontWeight: '900', color: '#FFF', letterSpacing: 1 },
});

export default AppNavigator;
