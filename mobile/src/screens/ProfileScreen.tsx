import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, Image,
  StyleSheet, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { API } from '../api/client';

interface ProfileScreenProps {
  navigation: any;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user?.email) return;
    setLoading(true);
    API.getOrdersByEmail(user.email)
      .then(d => setOrders(d.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user?.email]);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
        <Text style={styles.emptyIcon}>👤</Text>
        <Text style={styles.emptyTitle}>Not signed in</Text>
        <Text style={styles.emptySubtitle}>Sign in to see your orders and profile</Text>
        <TouchableOpacity style={styles.signInBtn} onPress={() => navigation.navigate('Auth')}>
          <Text style={styles.signInBtnText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            {user.picture ? (
              <Image source={{ uri: user.picture }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>{initials}</Text>
            )}
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.syncBadge}>
            <Text style={styles.syncBadgeText}>🔄 Synced with Royto web app</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              ${orders.reduce((s: number, o: any) => s + (parseFloat(o.total) || 0), 0).toFixed(0)}
            </Text>
            <Text style={styles.statLabel}>Spent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {orders.filter((o: any) => o.status === 'delivered').length}
            </Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
        </View>

        {/* Order history */}
        <Text style={styles.sectionTitle}>ORDER HISTORY</Text>

        {loading ? (
          <ActivityIndicator color="#C9A96E" style={{ marginTop: 40 }} />
        ) : orders.length === 0 ? (
          <View style={styles.emptyOrders}>
            <Text style={styles.emptyOrdersText}>No orders yet</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ShopTab')}>
              <Text style={styles.shopLink}>Start shopping →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order: any) => (
            <View key={order.id || order.order_number} style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Text style={styles.orderNumber}>{order.orderNumber || order.order_number}</Text>
                <View style={[styles.statusBadge, { backgroundColor: order.status === 'delivered' ? '#14532D' : '#1A1505' }]}>
                  <Text style={[styles.statusText, { color: order.status === 'delivered' ? '#4ADE80' : '#C9A96E' }]}>
                    {order.status?.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.orderDate}>
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : ''}
              </Text>
              <View style={styles.orderItems}>
                {(order.items || []).slice(0, 2).map((item: any, i: number) => (
                  <Text key={i} style={styles.orderItem} numberOfLines={1}>
                    · {item.title} × {item.quantity}
                  </Text>
                ))}
                {order.items?.length > 2 && (
                  <Text style={styles.orderItem}>· +{order.items.length - 2} more items</Text>
                )}
              </View>
              <View style={styles.orderFooter}>
                <Text style={styles.orderTotal}>${parseFloat(order.total).toFixed(2)}</Text>
                <Text style={styles.orderItems2}>{order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}</Text>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  center: { flex: 1, backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 20 },
  emptyTitle: { color: '#F5F0E8', fontSize: 20, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { color: '#666', fontSize: 14, textAlign: 'center', marginBottom: 28 },
  signInBtn: { backgroundColor: '#C9A96E', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 14 },
  signInBtnText: { color: '#0A0A0F', fontWeight: '800', fontSize: 16 },
  header: { alignItems: 'center', paddingTop: 64, paddingBottom: 32, paddingHorizontal: 24 },
  avatar: {
    width: 88, height: 88, borderRadius: 44, backgroundColor: '#C9A96E',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
    borderWidth: 3, borderColor: '#1E1E2A', overflow: 'hidden',
  },
  avatarImg: { width: 88, height: 88 },
  avatarText: { fontSize: 30, fontWeight: '800', color: '#0A0A0F' },
  name: { color: '#F5F0E8', fontSize: 22, fontWeight: '800', marginBottom: 4 },
  email: { color: '#888', fontSize: 14, marginBottom: 12 },
  syncBadge: { backgroundColor: '#13131A', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 1, borderColor: '#1E1E2A' },
  syncBadgeText: { color: '#C9A96E', fontSize: 12, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', backgroundColor: '#13131A', marginHorizontal: 16, borderRadius: 16,
    padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#1E1E2A',
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: '#C9A96E', fontSize: 22, fontWeight: '900' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: '#1E1E2A', marginVertical: 4 },
  sectionTitle: {
    color: '#555', fontSize: 11, fontWeight: '700', letterSpacing: 1.5,
    paddingHorizontal: 20, marginBottom: 12,
  },
  emptyOrders: { alignItems: 'center', paddingVertical: 40 },
  emptyOrdersText: { color: '#555', fontSize: 15 },
  shopLink: { color: '#C9A96E', fontWeight: '600', marginTop: 8, fontSize: 14 },
  orderCard: {
    backgroundColor: '#13131A', marginHorizontal: 16, borderRadius: 16,
    padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#1E1E2A',
  },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderNumber: { color: '#F5F0E8', fontWeight: '700', fontSize: 14 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  orderDate: { color: '#555', fontSize: 12, marginBottom: 8 },
  orderItems: { marginBottom: 10 },
  orderItem: { color: '#888', fontSize: 13, marginBottom: 2 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#1E1E2A' },
  orderTotal: { color: '#C9A96E', fontWeight: '800', fontSize: 16 },
  orderItems2: { color: '#666', fontSize: 13 },
  logoutBtn: {
    position: 'absolute', bottom: 32, left: 24, right: 24,
    backgroundColor: '#1A0505', borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#E53E3E',
  },
  logoutText: { color: '#E53E3E', fontWeight: '700', fontSize: 16 },
});
