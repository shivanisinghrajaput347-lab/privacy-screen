import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  Platform,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePrivacySettings } from '../hooks/usePrivacySettings';

const { width, height } = Dimensions.get('window');
const STRIPE_COUNT = 80;

export default function PrivacyDisplayScreen() {
  const navigation = useNavigation();
  const { settings, updateSetting } = usePrivacySettings();
  const [intensity, setIntensity] = useState(settings.intensity);
  const [angle, setAngle] = useState(settings.viewingAngle);
  const [sliderActive, setSliderActive] = useState<'intensity' | 'angle' | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scanAnim = useRef(new Animated.Value(-height * 0.3)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    startScan();
  }, []);

  const startScan = () => {
    scanAnim.setValue(-height * 0.3);
    Animated.loop(
      Animated.timing(scanAnim, {
        toValue: height * 1.1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  };

  // Intensity: 0-100 maps to stripe opacity
  const stripeOpacity = (0.3 + (intensity / 100) * 0.65);

  // Create pan responder for intensity slider
  const intensityPan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setSliderActive('intensity'),
      onPanResponderMove: (_, gestureState) => {
        const sliderWidth = width - 80;
        const newVal = Math.max(0, Math.min(100, ((gestureState.moveX - 40) / sliderWidth) * 100));
        setIntensity(Math.round(newVal));
      },
      onPanResponderRelease: (_, gestureState) => {
        setSliderActive(null);
        const sliderWidth = width - 80;
        const newVal = Math.max(0, Math.min(100, ((gestureState.moveX - 40) / sliderWidth) * 100));
        updateSetting('intensity', Math.round(newVal));
      },
    })
  ).current;

  const anglePan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setSliderActive('angle'),
      onPanResponderMove: (_, gestureState) => {
        const sliderWidth = width - 80;
        // angle range: 10–90
        const newVal = Math.max(10, Math.min(90, 10 + ((gestureState.moveX - 40) / sliderWidth) * 80));
        setAngle(Math.round(newVal));
      },
      onPanResponderRelease: (_, gestureState) => {
        setSliderActive(null);
        const sliderWidth = width - 80;
        const newVal = Math.max(10, Math.min(90, 10 + ((gestureState.moveX - 40) / sliderWidth) * 80));
        updateSetting('viewingAngle', Math.round(newVal));
      },
    })
  ).current;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar hidden />

      {/* Privacy stripe overlay */}
      <View style={styles.stripeLayer} pointerEvents="none">
        {Array.from({ length: STRIPE_COUNT }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.stripe,
              {
                top: `${(i / STRIPE_COUNT) * 100}%`,
                height: `${100 / STRIPE_COUNT}%`,
                opacity: i % 2 === 0 ? stripeOpacity : 0,
              },
            ]}
          />
        ))}
      </View>

      {/* Side viewing angle indicators */}
      <View style={styles.angleIndicatorLeft} pointerEvents="none">
        <View style={[styles.angleFan, { opacity: 0.15 + (1 - angle / 90) * 0.3 }]} />
      </View>
      <View style={styles.angleIndicatorRight} pointerEvents="none">
        <View style={[styles.angleFan, styles.angleFanRight, { opacity: 0.15 + (1 - angle / 90) * 0.3 }]} />
      </View>

      {/* Scan line */}
      <Animated.View
        style={[styles.scanLine, { transform: [{ translateY: scanAnim }] }]}
        pointerEvents="none"
      />

      {/* Sample content behind privacy filter */}
      <View style={styles.sampleContent} pointerEvents="none">
        <Text style={styles.sampleTitle}>Private Messages</Text>
        <View style={styles.msgBubble}>
          <Text style={styles.msgText}>Hey, your account balance is $12,450</Text>
        </View>
        <View style={[styles.msgBubble, styles.msgBubbleRight]}>
          <Text style={styles.msgText}>Meeting at 3PM — confidential briefing</Text>
        </View>
        <View style={styles.msgBubble}>
          <Text style={styles.msgText}>Password reset code: 847291</Text>
        </View>
      </View>

      {/* Controls overlay */}
      <View style={styles.controlsOverlay}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Privacy View</Text>
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeText}>ACTIVE</Text>
          </View>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          {/* Intensity */}
          <View style={styles.sliderBlock}>
            <View style={styles.sliderLabelRow}>
              <Text style={styles.sliderLabel}>Screen Intensity</Text>
              <Text style={styles.sliderValue}>{intensity}%</Text>
            </View>
            <View style={styles.sliderTrack} {...intensityPan.panHandlers}>
              <View style={[styles.sliderFill, { width: `${intensity}%` }]} />
              <View style={[styles.sliderThumb, { left: `${intensity}%` }]} />
            </View>
          </View>

          {/* Angle */}
          <View style={styles.sliderBlock}>
            <View style={styles.sliderLabelRow}>
              <Text style={styles.sliderLabel}>Viewing Angle</Text>
              <Text style={styles.sliderValue}>±{angle}°</Text>
            </View>
            <View style={styles.sliderTrack} {...anglePan.panHandlers}>
              <View style={[styles.sliderFill, { width: `${((angle - 10) / 80) * 100}%` }]} />
              <View style={[styles.sliderThumb, { left: `${((angle - 10) / 80) * 100}%` }]} />
            </View>
          </View>

          {/* Tip */}
          <Text style={styles.tip}>
            👁 Persons viewing from the side cannot see your screen
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050510' },
  stripeLayer: { ...StyleSheet.absoluteFillObject, zIndex: 2 },
  stripe: { position: 'absolute', left: 0, right: 0, backgroundColor: '#000000' },
  scanLine: {
    position: 'absolute', left: 0, right: 0, height: 2,
    backgroundColor: 'rgba(79,195,247,0.4)', zIndex: 5,
    shadowColor: '#4fc3f7', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1, shadowRadius: 8,
  },
  angleIndicatorLeft: {
    position: 'absolute', left: 0, top: 0, bottom: 0, width: 30, zIndex: 3,
  },
  angleIndicatorRight: {
    position: 'absolute', right: 0, top: 0, bottom: 0, width: 30, zIndex: 3,
  },
  angleFan: {
    flex: 1, backgroundColor: '#4fc3f7',
    borderTopRightRadius: 999, borderBottomRightRadius: 999,
  },
  angleFanRight: {
    borderTopRightRadius: 0, borderBottomRightRadius: 0,
    borderTopLeftRadius: 999, borderBottomLeftRadius: 999,
  },
  sampleContent: {
    position: 'absolute', top: '25%', left: 24, right: 24, zIndex: 1,
  },
  sampleTitle: {
    fontSize: 11, color: 'rgba(150,180,200,0.5)', letterSpacing: 3,
    textTransform: 'uppercase', marginBottom: 16,
  },
  msgBubble: {
    backgroundColor: 'rgba(20,40,60,0.6)', borderRadius: 16, padding: 14,
    marginBottom: 10, maxWidth: '80%',
    borderWidth: 1, borderColor: 'rgba(79,195,247,0.1)',
  },
  msgBubbleRight: { alignSelf: 'flex-end' },
  msgText: { color: 'rgba(180,210,230,0.7)', fontSize: 14 },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject, zIndex: 10,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 54 : 24, paddingBottom: 16,
    backgroundColor: 'rgba(5,5,16,0.8)',
    borderBottomWidth: 1, borderBottomColor: 'rgba(79,195,247,0.1)',
  },
  backBtn: { padding: 8 },
  backText: { color: '#4fc3f7', fontSize: 15 },
  screenTitle: { color: '#ffffff', fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4fc3f7' },
  activeText: { color: '#4fc3f7', fontSize: 10, letterSpacing: 2 },
  bottomControls: {
    backgroundColor: 'rgba(5,5,16,0.9)', padding: 24,
    borderTopWidth: 1, borderTopColor: 'rgba(79,195,247,0.1)',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  sliderBlock: { marginBottom: 20 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  sliderLabel: { color: '#aabbcc', fontSize: 13 },
  sliderValue: { color: '#4fc3f7', fontSize: 13, fontWeight: '600' },
  sliderTrack: {
    height: 4, backgroundColor: '#1a1a2e', borderRadius: 2,
    position: 'relative', justifyContent: 'center',
  },
  sliderFill: { position: 'absolute', left: 0, height: 4, backgroundColor: '#4fc3f7', borderRadius: 2 },
  sliderThumb: {
    position: 'absolute', width: 18, height: 18, borderRadius: 9,
    backgroundColor: '#4fc3f7', top: -7, marginLeft: -9,
    shadowColor: '#4fc3f7', shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8, shadowRadius: 6,
  },
  tip: { color: '#445566', fontSize: 12, textAlign: 'center', marginTop: 4 },
});
