import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, Switch,
  TouchableOpacity, Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePrivacySettings } from '../hooks/usePrivacySettings';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const Row = ({
  label, sub, value, onToggle, last = false,
}: {
  label: string; sub?: string; value: boolean; onToggle: (v: boolean) => void; last?: boolean;
}) => (
  <View style={[styles.row, last && styles.rowLast]}>
    <View style={styles.rowText}>
      <Text style={styles.rowLabel}>{label}</Text>
      {sub && <Text style={styles.rowSub}>{sub}</Text>}
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: '#1e1e2e', true: '#1a3a5c' }}
      thumbColor={value ? '#4fc3f7' : '#555577'}
    />
  </View>
);

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { settings, updateSetting, resetSettings } = usePrivacySettings();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <TouchableOpacity onPress={resetSettings} style={styles.resetBtn}>
          <Text style={styles.resetText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Section title="PRIVACY CORE">
          <Row
            label="Privacy Mode"
            sub="Activate directional screen filter"
            value={settings.privacyEnabled}
            onToggle={(v) => updateSetting('privacyEnabled', v)}
          />
          <Row
            label="Auto-Activate"
            sub="Enable on select apps automatically"
            value={settings.autoActivate}
            onToggle={(v) => updateSetting('autoActivate', v)}
          />
          <Row
            label="Quick Toggle"
            sub="Access from notification shade"
            value={settings.quickToggle}
            onToggle={(v) => updateSetting('quickToggle', v)}
            last
          />
        </Section>

        <Section title="NOTIFICATIONS">
          <Row
            label="Hide Notification Content"
            sub="Mask sensitive notification previews"
            value={settings.showNotificationContent}
            onToggle={(v) => updateSetting('showNotificationContent', v)}
          />
          <Row
            label="Blur Badge Labels"
            sub="Mask app notification labels"
            value={settings.blurBadges}
            onToggle={(v) => updateSetting('blurBadges', v)}
            last
          />
        </Section>

        <Section title="DISPLAY">
          <Row
            label="Reduce Blue Light"
            sub="Warm-tone filter with privacy mode"
            value={settings.reduceBlueLight}
            onToggle={(v) => updateSetting('reduceBlueLight', v)}
          />
          <Row
            label="Dark Mode Sync"
            sub="Match system dark mode"
            value={settings.darkModeSync}
            onToggle={(v) => updateSetting('darkModeSync', v)}
            last
          />
        </Section>

        <Section title="LOCK SCREEN">
          <Row
            label="Privacy on Lock Screen"
            sub="Activate privacy filter on lock"
            value={settings.privacyOnLock}
            onToggle={(v) => updateSetting('privacyOnLock', v)}
          />
          <Row
            label="Hide Lock Screen Content"
            sub="Blur widgets and notifications"
            value={settings.hideLockContent}
            onToggle={(v) => updateSetting('hideLockContent', v)}
            last
          />
        </Section>

        {/* Version info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>PrivDisplay v1.0.0</Text>
          <Text style={styles.footerSub}>Samsung Privacy Display Emulator</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#07070f' },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 54 : 24,
    paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#1a1a2e',
  },
  backBtn: { padding: 8 },
  backText: { color: '#4fc3f7', fontSize: 15 },
  title: { color: '#ffffff', fontSize: 17, fontWeight: '700', letterSpacing: 0.5 },
  resetBtn: { padding: 8 },
  resetText: { color: '#667788', fontSize: 14 },
  scroll: { padding: 20, paddingBottom: 48 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 10, color: '#445566', letterSpacing: 3, marginBottom: 10 },
  sectionCard: {
    backgroundColor: '#0d0d1a', borderRadius: 16,
    borderWidth: 1, borderColor: '#1a1a2e', overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center', padding: 16,
    borderBottomWidth: 1, borderBottomColor: '#1a1a2e',
  },
  rowLast: { borderBottomWidth: 0 },
  rowText: { flex: 1, marginRight: 12 },
  rowLabel: { color: '#ddeeff', fontSize: 14, marginBottom: 2 },
  rowSub: { color: '#445566', fontSize: 12 },
  footer: { alignItems: 'center', marginTop: 12 },
  footerText: { color: '#334455', fontSize: 13 },
  footerSub: { color: '#222233', fontSize: 11, marginTop: 4 },
});
