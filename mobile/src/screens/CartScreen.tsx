import React from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity,
  StyleSheet, StatusBar, Alert,
} from 'react-native';
import { useCart } from '../contexts/CartContext';
import { CartItem } from '../api/client';

interface CartScreenProps {
  navigation: any;
}

export const CartScreen: React.FC<CartScreenProps> = ({ navigation }) => {
  const { items, removeFromCart, updateQuantity, clearCart, subtotal, itemsCount } = useCart();

  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const shipping = subtotal === 0 ? 0 : subtotal >= 150 ? 0 : 15;
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const handleCheckout = () => {
    Alert.alert(
      'Proceed to Checkout',
      'Please complete your checkout on the Royto Stores website.\n\nYour cart is already synced — just open the site and continue.',
      [{ text: 'OK' }]
    );
  };

  const renderItem = ({ item }: { item: CartItem }) => (
    <View style={styles.item}>
      <Image source={{ uri: item.imageUrl }} style={styles.img} resizeMode="cover" />
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
        {item.selectedColor && (
          <Text style={styles.itemColor}>{item.selectedColor}</Text>
        )}
        <Text style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => updateQuantity(item.productId, item.quantity - 1, item.selectedColor)}
          >
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qty}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => updateQuantity(item.productId, item.quantity + 1, item.selectedColor)}
          >
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.removeBtn}
            onPress={() => removeFromCart(item.productId, item.selectedColor)}
          >
            <Text style={styles.removeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
        <Text style={styles.emptyIcon}>🛍</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Add some items from the shop</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('ShopTab')}>
          <Text style={styles.shopBtnText}>Browse Products</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Cart</Text>
        <Text style={styles.headerCount}>{itemsCount} item{itemsCount !== 1 ? 's' : ''}</Text>
        <TouchableOpacity onPress={() => Alert.alert('Clear Cart?', 'Remove all items?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Clear', style: 'destructive', onPress: clearCart },
        ])}>
          <Text style={styles.clearBtn}>Clear</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={i => `${i.productId}_${i.selectedColor}`}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={[styles.summaryValue, shipping === 0 && { color: '#4ADE80' }]}>
            {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tax (8%)</Text>
          <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>

        {subtotal < 150 && (
          <Text style={styles.freeShippingHint}>
            Add ${(150 - subtotal).toFixed(2)} more for free shipping
          </Text>
        )}

        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} activeOpacity={0.85}>
          <Text style={styles.checkoutBtnText}>Checkout on Website →</Text>
        </TouchableOpacity>

        <Text style={styles.syncNote}>Cart syncs with the Royto website automatically</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  empty: { flex: 1, backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { color: '#F5F0E8', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: '#666', fontSize: 14, marginBottom: 28 },
  shopBtn: { backgroundColor: '#C9A96E', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 14 },
  shopBtnText: { color: '#0A0A0F', fontWeight: '800', fontSize: 15 },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20,
    paddingTop: 56, paddingBottom: 16, gap: 8,
  },
  headerTitle: { color: '#F5F0E8', fontSize: 20, fontWeight: '800', flex: 1 },
  headerCount: { color: '#888', fontSize: 14 },
  clearBtn: { color: '#E53E3E', fontSize: 14, fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  item: {
    flexDirection: 'row', backgroundColor: '#13131A', borderRadius: 16,
    padding: 12, marginBottom: 12, gap: 12, borderWidth: 1, borderColor: '#1E1E2A',
  },
  img: { width: 90, height: 90, borderRadius: 12 },
  itemInfo: { flex: 1 },
  itemTitle: { color: '#F5F0E8', fontWeight: '700', fontSize: 14, marginBottom: 4 },
  itemColor: { color: '#888', fontSize: 12, marginBottom: 4 },
  itemPrice: { color: '#C9A96E', fontWeight: '800', fontSize: 16, marginBottom: 8 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#1A1A24', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#2A2A36' },
  qtyBtnText: { color: '#F5F0E8', fontSize: 18, fontWeight: '700' },
  qty: { color: '#F5F0E8', fontSize: 16, fontWeight: '800', minWidth: 24, textAlign: 'center' },
  removeBtn: { marginLeft: 'auto', padding: 4 },
  removeBtnText: { color: '#E53E3E', fontSize: 14 },
  summary: {
    backgroundColor: '#13131A', paddingHorizontal: 20, paddingVertical: 20,
    borderTopWidth: 1, borderTopColor: '#1E1E2A',
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: '#888', fontSize: 14 },
  summaryValue: { color: '#F5F0E8', fontSize: 14, fontWeight: '600' },
  totalRow: { paddingTop: 12, marginTop: 4, borderTopWidth: 1, borderTopColor: '#1E1E2A', marginBottom: 12 },
  totalLabel: { color: '#F5F0E8', fontWeight: '800', fontSize: 17 },
  totalValue: { color: '#C9A96E', fontWeight: '900', fontSize: 22 },
  freeShippingHint: { color: '#888', fontSize: 12, textAlign: 'center', marginBottom: 12 },
  checkoutBtn: { backgroundColor: '#C9A96E', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 10 },
  checkoutBtnText: { color: '#0A0A0F', fontWeight: '800', fontSize: 16 },
  syncNote: { textAlign: 'center', color: '#444', fontSize: 12 },
});
