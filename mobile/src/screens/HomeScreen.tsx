import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  StyleSheet, Image, ActivityIndicator, RefreshControl, StatusBar, Alert,
} from 'react-native';
import { API, Product } from '../api/client';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const CATEGORIES = ['All', 'Tech & Audio', 'Accessories', 'Bags & Travel', 'Home & Living', 'Apparel'];

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user, isAuthenticated } = useAuth();
  const { itemsCount, addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const loadProducts = useCallback(async (cat?: string, q?: string) => {
    try {
      const data = await API.getProducts(cat || category, q ?? search);
      setProducts(data.products || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, search]);

  useEffect(() => {
    loadProducts();
  }, [category]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => loadProducts(category, search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const requireAuth = (action: string) => {
    Alert.alert(
      'Sign in required',
      `Please sign in with your Royto account to ${action}.`,
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Sign In', onPress: () => navigation.getParent()?.navigate('ProfileTab') },
      ]
    );
  };

  const handleAddToCart = (item: Product) => {
    if (!isAuthenticated) {
      requireAuth('add items to your cart');
      return;
    }
    addToCart({
      productId: item.id,
      title: item.title,
      price: item.price,
      imageUrl: item.imageUrl,
      selectedColor: item.colors?.[0],
    });
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetail', { product: item })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.cardImage} resizeMode="cover" />
      {item.badge && <View style={styles.badge}><Text style={styles.badgeText}>{item.badge}</Text></View>}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardSub} numberOfLines={1}>{item.subtitle}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.price}>${item.price}</Text>
          {item.originalPrice && (
            <Text style={styles.originalPrice}>${item.originalPrice}</Text>
          )}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => handleAddToCart(item)}
          >
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.ratingRow}>
          <Text style={styles.star}>★</Text>
          <Text style={styles.ratingText}>{item.rating} · {item.reviewsCount} reviews</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.storeName}>Royto Stores</Text>
          <Text style={styles.greeting}>
            {user ? `Hello, ${user.name.split(' ')[0]} 👋` : 'Premium lifestyle goods'}
          </Text>
        </View>
        <TouchableOpacity style={styles.cartBtn} onPress={() => navigation.getParent()?.navigate('CartTab')}>
          <Text style={styles.cartIcon}>🛍</Text>
          {itemsCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{itemsCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#555"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: '#888', fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catList}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        keyExtractor={c => c}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catPill, category === item && styles.catPillActive]}
            onPress={() => setCategory(item)}
          >
            <Text style={[styles.catText, category === item && styles.catTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Products */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#C9A96E" size="large" />
        </View>
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={p => p.id}
          renderItem={renderProduct}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#C9A96E" />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: '#555', fontSize: 15 }}>No products found</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 12,
  },
  storeName: { fontSize: 22, fontWeight: '800', color: '#F5F0E8', letterSpacing: 0.5 },
  greeting: { fontSize: 13, color: '#888', marginTop: 2 },
  cartBtn: { position: 'relative', width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  cartIcon: { fontSize: 24 },
  cartBadge: {
    position: 'absolute', top: 0, right: 0, backgroundColor: '#C9A96E',
    borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center',
  },
  cartBadgeText: { fontSize: 11, fontWeight: '800', color: '#0A0A0F' },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#13131A',
    marginHorizontal: 16, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
    marginBottom: 12, borderWidth: 1, borderColor: '#1E1E2A', gap: 8,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, color: '#F5F0E8', fontSize: 14 },
  catList: { marginBottom: 8, flexGrow: 0 },
  catPill: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 24,
    backgroundColor: '#13131A', borderWidth: 1, borderColor: '#1E1E2A',
  },
  catPillActive: { backgroundColor: '#C9A96E', borderColor: '#C9A96E' },
  catText: { color: '#888', fontSize: 13, fontWeight: '600' },
  catTextActive: { color: '#0A0A0F' },
  grid: { paddingHorizontal: 16, paddingBottom: 100 },
  card: {
    flex: 1, backgroundColor: '#13131A', borderRadius: 16, overflow: 'hidden',
    marginBottom: 12, borderWidth: 1, borderColor: '#1E1E2A',
  },
  cardImage: { width: '100%', height: 160 },
  badge: {
    position: 'absolute', top: 8, left: 8, backgroundColor: '#C9A96E',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  badgeText: { color: '#0A0A0F', fontSize: 10, fontWeight: '700' },
  cardBody: { padding: 12 },
  cardTitle: { color: '#F5F0E8', fontWeight: '700', fontSize: 13, marginBottom: 2 },
  cardSub: { color: '#666', fontSize: 11, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  price: { color: '#C9A96E', fontWeight: '800', fontSize: 15, flex: 1 },
  originalPrice: { color: '#555', fontSize: 12, textDecorationLine: 'line-through' },
  addBtn: {
    width: 30, height: 30, borderRadius: 10, backgroundColor: '#C9A96E',
    justifyContent: 'center', alignItems: 'center',
  },
  addBtnText: { color: '#0A0A0F', fontWeight: '900', fontSize: 20, lineHeight: 24 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  star: { fontSize: 11, color: '#C9A96E' },
  ratingText: { fontSize: 11, color: '#666' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
});
