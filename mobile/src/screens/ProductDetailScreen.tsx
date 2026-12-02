import React, { useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { Product } from '../api/client';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type ShopStackParamList = {
  Home: undefined;
  ProductDetail: { product: Product };
};
type ProductDetailScreenProps = NativeStackScreenProps<ShopStackParamList, 'ProductDetail'>;

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({ route, navigation }) => {
  const { product } = route.params;
  const { addToCart, items } = useCart();
  const { isAuthenticated } = useAuth();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]);
  const [quantity, setQuantity] = useState(1);

  const inCart = items.find(i => i.productId === product.id && i.selectedColor === selectedColor);

  const handleAdd = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Sign in required',
        'Please sign in with your Royto account to add items to your cart.',
        [
          { text: 'Not now', style: 'cancel' },
          { text: 'Sign In', onPress: () => navigation.getParent()?.navigate('ProfileTab') },
        ]
      );
      return;
    }
    addToCart({
      productId: product.id,
      title: product.title,
      price: product.price,
      imageUrl: product.imageUrl,
      selectedColor,
    }, quantity);
    Alert.alert('Added to Cart', `${product.title} has been added to your cart.`, [
      { text: 'Keep Shopping', style: 'cancel' },
      { text: 'View Cart', onPress: () => navigation.getParent()?.navigate('CartTab') },
    ]);
  };

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      {/* Back button */}
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero image */}
        <View style={styles.imageWrap}>
          <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="cover" />
          {product.badge && (
            <View style={styles.badge}><Text style={styles.badgeText}>{product.badge}</Text></View>
          )}
          {discount > 0 && (
            <View style={styles.discountBadge}><Text style={styles.discountText}>-{discount}%</Text></View>
          )}
        </View>

        <View style={styles.body}>
          {/* Category */}
          <Text style={styles.category}>{product.category}</Text>

          {/* Title */}
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.subtitle}>{product.subtitle}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            {[1,2,3,4,5].map(s => (
              <Text key={s} style={[styles.star, { color: s <= Math.round(product.rating) ? '#C9A96E' : '#2A2A36' }]}>★</Text>
            ))}
            <Text style={styles.ratingLabel}>{product.rating} ({product.reviewsCount} reviews)</Text>
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.price}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>${product.originalPrice}</Text>
            )}
          </View>

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>COLOR: <Text style={styles.selectedColorLabel}>{selectedColor}</Text></Text>
              <View style={styles.colorRow}>
                {product.colors.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorPill, selectedColor === c && styles.colorPillActive]}
                    onPress={() => setSelectedColor(c)}
                  >
                    <Text style={[styles.colorText, selectedColor === c && styles.colorTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>DESCRIPTION</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>FEATURES</Text>
              {product.features.map((f, i) => (
                <View key={i} style={styles.featureRow}>
                  <Text style={styles.featureDot}>◆</Text>
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Quantity */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>QUANTITY</Text>
            <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => Math.max(1, q - 1))}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qty}>{quantity}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => q + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            style={[styles.addBtn, !product.inStock && styles.addBtnDisabled]}
            onPress={handleAdd}
            disabled={!product.inStock}
            activeOpacity={0.85}
          >
            <Text style={styles.addBtnText}>
              {inCart ? `Update Cart (${inCart.quantity + quantity})` : `Add to Cart · $${(product.price * quantity).toFixed(2)}`}
            </Text>
          </TouchableOpacity>

          {!product.inStock && (
            <Text style={styles.outOfStock}>Currently out of stock</Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  back: { position: 'absolute', top: 52, left: 16, zIndex: 10, backgroundColor: 'rgba(10,10,15,0.8)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 },
  backText: { color: '#C9A96E', fontWeight: '700', fontSize: 14 },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 320 },
  badge: { position: 'absolute', top: 16, left: 16, backgroundColor: '#C9A96E', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#0A0A0F', fontSize: 12, fontWeight: '700' },
  discountBadge: { position: 'absolute', top: 16, right: 16, backgroundColor: '#E53E3E', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  discountText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  body: { padding: 24, paddingBottom: 60 },
  category: { color: '#C9A96E', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8, textTransform: 'uppercase' },
  title: { color: '#F5F0E8', fontSize: 22, fontWeight: '800', marginBottom: 6, lineHeight: 30 },
  subtitle: { color: '#888', fontSize: 14, marginBottom: 12, lineHeight: 20 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 2 },
  star: { fontSize: 16 },
  ratingLabel: { color: '#888', fontSize: 13, marginLeft: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 24 },
  price: { color: '#C9A96E', fontSize: 28, fontWeight: '900' },
  originalPrice: { color: '#555', fontSize: 18, textDecorationLine: 'line-through' },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10, textTransform: 'uppercase' },
  selectedColorLabel: { color: '#C9A96E' },
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorPill: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#13131A', borderWidth: 1, borderColor: '#2A2A36' },
  colorPillActive: { borderColor: '#C9A96E', backgroundColor: '#1A1505' },
  colorText: { color: '#888', fontSize: 13, fontWeight: '600' },
  colorTextActive: { color: '#C9A96E' },
  description: { color: '#AAA', fontSize: 14, lineHeight: 22 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  featureDot: { color: '#C9A96E', fontSize: 8, marginTop: 5 },
  featureText: { color: '#AAA', fontSize: 14, flex: 1, lineHeight: 20 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#13131A', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#2A2A36' },
  qtyBtnText: { color: '#F5F0E8', fontSize: 20, fontWeight: '700' },
  qty: { color: '#F5F0E8', fontSize: 20, fontWeight: '800', minWidth: 30, textAlign: 'center' },
  addBtn: { backgroundColor: '#C9A96E', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 8 },
  addBtnDisabled: { backgroundColor: '#2A2A36' },
  addBtnText: { color: '#0A0A0F', fontWeight: '800', fontSize: 16 },
  outOfStock: { textAlign: 'center', color: '#E53E3E', marginTop: 12, fontSize: 13 },
});
