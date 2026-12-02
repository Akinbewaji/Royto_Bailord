import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

export const AuthScreen: React.FC = () => {
  const { loginWithEmail, registerWithEmail, loginWithGoogle, isGoogleLoading, googleError, clearGoogleError } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      Alert.alert('Missing name', 'Please enter your full name.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email.trim(), password);
      } else {
        await registerWithEmail(name.trim(), email.trim(), password);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [mode, name, email, password, loginWithEmail, registerWithEmail]);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.brandMark}>R</Text>
          <Text style={styles.brandName}>Royto Stores</Text>
          <Text style={styles.tagline}>Premium lifestyle, delivered.</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          {/* Tab switcher */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, mode === 'login' && styles.tabActive]}
              onPress={() => setMode('login')}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, mode === 'signup' && styles.tabActive]}
              onPress={() => setMode('signup')}
            >
              <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>Join</Text>
            </TouchableOpacity>
          </View>

          {/* Fields */}
          {mode === 'signup' && (
            <View style={styles.field}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#555"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="#555"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder={mode === 'signup' ? 'Min. 6 characters' : 'Your password'}
              placeholderTextColor="#555"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
            {loading ? (
              <ActivityIndicator color="#0A0A0F" />
            ) : (
              <Text style={styles.btnText}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.hint}>
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <Text style={styles.hintLink} onPress={() => setMode(mode === 'login' ? 'signup' : 'login')}>
              {mode === 'login' ? 'Join now' : 'Sign in'}
            </Text>
          </Text>

          {/* Google sign-in */}
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={async () => {
              clearGoogleError();
              await loginWithGoogle();
            }}
            disabled={isGoogleLoading}
            activeOpacity={0.85}
          >
            {isGoogleLoading ? (
              <ActivityIndicator color="#0A0A0B" />
            ) : (
              <>
                <Ionicons name="logo-google" size={20} color="#0A0A0B" />
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </>
            )}
          </TouchableOpacity>

          {googleError ? (<Text style={styles.googleError}>{googleError}</Text>) : null}
        </View>

        <Text style={styles.footer}>
          Use the same account as the Royto website.{'\n'}Your cart syncs across all devices.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0A0F' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 36 },
  brandMark: {
    width: 64, height: 64, borderRadius: 20, backgroundColor: '#C9A96E',
    textAlign: 'center', lineHeight: 64, fontSize: 28, fontWeight: '800',
    color: '#0A0A0F', marginBottom: 12, overflow: 'hidden',
  },
  brandName: { fontSize: 26, fontWeight: '800', color: '#F5F0E8', letterSpacing: 1 },
  tagline: { fontSize: 13, color: '#888', marginTop: 4 },
  card: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 24,
    borderWidth: 1, borderColor: '#1E1E2A',
  },
  tabs: { flexDirection: 'row', marginBottom: 24, gap: 8 },
  tab: {
    flex: 1, paddingVertical: 10, borderRadius: 12,
    alignItems: 'center', backgroundColor: '#1A1A24',
  },
  tabActive: { backgroundColor: '#C9A96E' },
  tabText: { color: '#888', fontWeight: '600', fontSize: 14 },
  tabTextActive: { color: '#0A0A0F' },
  field: { marginBottom: 16 },
  label: { color: '#AAA', fontSize: 12, fontWeight: '600', marginBottom: 6, letterSpacing: 0.5 },
  input: {
    backgroundColor: '#1A1A24', borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, color: '#F5F0E8', fontSize: 15, borderWidth: 1, borderColor: '#2A2A36',
  },
  btn: {
    backgroundColor: '#C9A96E', borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', marginTop: 8,
  },
  btnText: { color: '#0A0A0F', fontWeight: '800', fontSize: 16 },
  hint: { textAlign: 'center', color: '#666', marginTop: 16, fontSize: 13 },
  hintLink: { color: '#C9A96E', fontWeight: '600' },
  googleBtn: {
    backgroundColor: '#F5F0E8', borderRadius: 14, paddingVertical: 14,
    alignItems: 'center', marginTop: 16, flexDirection: 'row', justifyContent: 'center', gap: 8,
  },
  googleBtnText: { color: '#0A0A0B', fontWeight: '800', fontSize: 16 },
  googleError: { color: '#E53E3E', fontSize: 12, textAlign: 'center', marginTop: 8 },
  footer: { textAlign: 'center', color: '#444', fontSize: 12, marginTop: 32, lineHeight: 18 },
});
