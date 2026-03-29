import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  Switch,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { usePrivacySettings } from '../hooks/usePrivacySettings';

const { width } = Dimensions.get('window');
type Nav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { settings, updateSetting } = usePrivacySettings();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();

    if (settings.privacyEnabled) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [settings.privacyEnabled]);

  return (
    <View style={styles.container}>
      {/* Background grid */}
      <View style={styles.grid} pointerEvents="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={i} style={[styles.gridLine, { top: `${(i + 1) * 8}%` }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.brand}>PRIV</Text>
            <Text style={styles.brandSub}>DISPLAY</Text>
            <View style={styles.headerDivider} />
            <Text style={styles.tagline}>Directional Privacy Screen</Text>
          </View>

          {/* Main Toggle Card */}
          <Animated.View style={[styles.mainCard, { transform: [{ scale: pulseAnim }] }]}>
            <View style={styles.cardGlow} />
            <View style={styles.cardInner}>
              <View style={styles.privacyIconWrap}>
                <View style={[styles.privacyIcon, settings.privacyEnabled && styles.privacyIconActive]}>
                  <Text style={styles.privacyIconText}>👁</Text>
                </View>
                <View style={[styles.slashLine, settings.privacyEnabled && styles.slashActive]} />
              </View>
              <Text style={styles.cardTitle}>Privacy Mode</Text>
              <Text style={styles.cardStatus}>
                {settings.privacyEnabled ? 'ACTIVE — Screen shielded' : 'INACTIVE — Screen visible'}
              </Text>
              <Switch
                value={settings.privacyEnabled}
                onValueChange={(v) => updateSetting('privacyEnabled', v)}
                trackColor={{ false: '#1e1e2e', true: '#1a3a5c' }}
                thumbColor={settings.privacyEnabled ? '#4fc3f7' : '#555577'}
                style={styles.mainSwitch}
              />
            </View>
          </Animated.View>

          {/* Quick Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>QUICK SETTINGS</Text>
            {[
              { key: 'autoActivate', label: 'Auto-Activate on Apps', icon: '⚡' },
              { key: 'showNotificationContent', label: 'Hide Notification Content', icon: '🔔' },
              { key: 'reduceBlueLight', label: 'Reduce Blue Light', icon: '🌙' },
            ].map((item) => (
              <View key={item.key} style={styles.settingRow}>
                <Text style={styles.settingIcon}>{item.icon}</Text>
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Switch
                  value={settings[item.key as keyof typeof settings] as boolean}
                  onValueChange={(v) => updateSetting(item.key as any, v)}
                  trackColor={{ false: '#1e1e2e', true: '#1a3a5c' }}
                  thumbColor={settings[item.key as keyof typeof settings] ? '#4fc3f7' : '#555577'}
                />
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => navigation.navigate('PrivacyDisplay')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnPrimaryText}>Launch Privacy View</Text>
              <Text style={styles.btnArrow}>→</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.8}
            >
              <Text style={styles.btnSecondaryText}>Advanced Settings</Text>
            </TouchableOpacity>
          </View>

          {/* Info bar */}
          <View style={styles.infoBar}>
            <Text style={styles.infoText}>Viewing angle: ±{settings.viewingAngle}°</Text>
            <View style={styles.infoDot} />
            <Text style={styles.infoText}>Intensity: {settings.intensity}%</Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070f' },
  scroll: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 40 },
  grid: { ...StyleSheet.absoluteFillObject },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(79,195,247,0.04)' },
  header: { marginBottom: 36 },
  brand: { fontSize: 48, fontWeight: '900', color: '#ffffff', letterSpacing: 12, lineHeight: 52 },
  brandSub: { fontSize: 14, fontWeight: '300', color: '#4fc3f7', letterSpacing: 14, marginTop: -4 },
  headerDivider: { width: 40, height: 2, backgroundColor: '#4fc3f7', marginVertical: 16 },
  tagline: { fontSize: 13, color: '#556677', letterSpacing: 2, textTransform: 'uppercase' },
  mainCard: {
    borderRadius: 20, marginBottom: 28, overflow: 'hidden',
    borderWidth: 1, borderColor: 'rgba(79,195,247,0.15)',
  },
  cardGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(79,195,247,0.04)',
  },
  cardInner: { padding: 28, alignItems: 'center' },
  privacyIconWrap: { position: 'relative', marginBottom: 16 },
  privacyIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#12121f', borderWidth: 2, borderColor: '#333355',
    alignItems: 'center', justifyContent: 'center',
  },
  privacyIconActive: { borderColor: '#4fc3f7', backgroundColor: '#0d1a2a' },
  privacyIconText: { fontSize: 28 },
  slashLine: {
    position: 'absolute', top: 35, left: -4, right: -4,
    height: 2, backgroundColor: '#333355',
    transform: [{ rotate: '-45deg' }],
  },
  slashActive: { backgroundColor: '#4fc3f7' },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#ffffff', letterSpacing: 1, marginBottom: 6 },
  cardStatus: { fontSize: 12, color: '#667788', letterSpacing: 1, marginBottom: 20 },
  mainSwitch: { transform: [{ scaleX: 1.3 }, { scaleY: 1.3 }] },
  section: { marginBottom: 24 },
  sectionLabel: { fontSize: 10, color: '#445566', letterSpacing: 3, marginBottom: 12 },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0d0d1a', borderRadius: 12, padding: 16,
    marginBottom: 8, borderWidth: 1, borderColor: '#1a1a2e',
  },
  settingIcon: { fontSize: 18, marginRight: 12 },
  settingLabel: { flex: 1, color: '#aabbcc', fontSize: 14 },
  actions: { gap: 12, marginBottom: 20 },
  btnPrimary: {
    backgroundColor: '#0d2137', borderRadius: 14, padding: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: '#4fc3f7',
  },
  btnPrimaryText: { color: '#4fc3f7', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  btnArrow: { color: '#4fc3f7', fontSize: 20 },
  btnSecondary: {
    backgroundColor: '#0d0d1a', borderRadius: 14, padding: 18,
    alignItems: 'center', borderWidth: 1, borderColor: '#1e1e35',
  },
  btnSecondaryText: { color: '#667788', fontSize: 15 },
  infoBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 12,
  },
  infoText: { fontSize: 12, color: '#445566' },
  infoDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#334455' },
});
