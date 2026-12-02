import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { CartProvider, useCart } from './src/contexts/CartContext';

import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { CartScreen } from './src/screens/CartScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { Product } from './src/api/client';

// ─── Stack Navigator (Shop tab) ────────────────────────────────────────────
type ShopStackParamList = {
  Home: undefined;
  ProductDetail: { product: Product };
};
const ShopStack = createNativeStackNavigator<ShopStackParamList>();
const ShopNavigator = () => (
  <ShopStack.Navigator screenOptions={{ headerShown: false }}>
    <ShopStack.Screen name="Home" component={HomeScreen} />
    <ShopStack.Screen name="ProductDetail" component={ProductDetailScreen} />
  </ShopStack.Navigator>
);

// ─── Tab Navigator ─────────────────────────────────────────────────────────
const Tab = createBottomTabNavigator();

const TabIcon = ({ icon, label, focused }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; focused: boolean }) => (
  <View style={{ alignItems: 'center', gap: 2 }}>
    <Ionicons name={icon} size={22} color={focused ? '#C9A96E' : '#555'} />
    <Text style={{ fontSize: 10, color: focused ? '#C9A96E' : '#555', fontWeight: focused ? '700' : '400' }}>
      {label}
    </Text>
  </View>
);

const CartTabIcon = ({ focused }: { focused: boolean }) => {
  const { itemsCount } = useCart();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View>
        <Ionicons name="cart-outline" size={22} color={focused ? '#C9A96E' : '#555'} />
        {itemsCount > 0 && (
          <View style={{
            position: 'absolute', top: -4, right: -8, backgroundColor: '#C9A96E',
            borderRadius: 9, width: 18, height: 18, justifyContent: 'center', alignItems: 'center',
          }}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: '#0A0A0F' }}>{itemsCount > 9 ? '9+' : itemsCount}</Text>
          </View>
        )}
      </View>
      <Text style={{ fontSize: 10, color: focused ? '#C9A96E' : '#555', fontWeight: focused ? '700' : '400' }}>Cart</Text>
    </View>
  );
};

const MainTabs = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0D0D14',
          borderTopColor: '#1E1E2A',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="ShopTab"
        component={ShopNavigator}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="storefront" label="Shop" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={isAuthenticated ? CartScreen : AuthScreen}
        options={{
          tabBarIcon: ({ focused }) => <CartTabIcon focused={focused} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={isAuthenticated ? ProfileScreen : AuthScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon="person-circle-outline" label="Profile" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

// ─── Root App ──────────────────────────────────────────────────────────────
export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="light" />
      <AuthProvider>
        <CartProvider>
          <NavigationContainer>
            <MainTabs />
          </NavigationContainer>
        </CartProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
});
