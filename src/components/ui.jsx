import React, { useEffect } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, LinearGradient, Stop, Circle, Rect, Path } from 'react-native-svg';

export const Tap = ({ style, onPress, children, label }) => (
  <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={() => { Haptics.impactAsync(); onPress?.(); }}
    style={({ pressed }) => [style, pressed && { transform: [{ scale: 0.96 }] }]}>{children}</Pressable>);

function Blob({ color, x, y, ms }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withRepeat(withTiming(1, { duration: ms }), -1, true); }, []);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: v.value * 70 }, { translateY: v.value * -50 }] }));
  return (<Animated.View style={[{ position: 'absolute', left: x, top: y }, move]}>
    <Svg width={420} height={420}><Defs><RadialGradient id={color}><Stop offset="0" stopColor={color} stopOpacity="0.38" /><Stop offset="1" stopColor={color} stopOpacity="0" /></RadialGradient></Defs>
      <Circle cx="210" cy="210" r="210" fill={`url(#${color})`} /></Svg></Animated.View>);
}
export const Aura = () => (<View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
  <Blob color="#2dd4bf" x={-200} y={-120} ms={11000} /><Blob color="#7c3aed" x={80} y={180} ms={14000} /><Blob color="#ec4899" x={-140} y={520} ms={17000} /></View>);

export const Logo = ({ size = 40 }) => (<Svg width={size} height={size} viewBox="0 0 100 100">
  <Defs><LinearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#2dd4bf" /><Stop offset="0.55" stopColor="#7c3aed" /><Stop offset="1" stopColor="#1e0b36" /></LinearGradient></Defs>
  <Rect width="100" height="100" rx="28" fill="url(#lg)" />
  <Rect x="10" y="10" width="80" height="80" rx="22" fill="none" stroke="#fff" strokeOpacity="0.16" />
  <Path d="M32 24V74H58" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  <Path d="M66 60V28Q72 36 79 39" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
  <Circle cx="60" cy="60" r="7" fill="#fff" /></Svg>);

export const glass = { backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', borderTopColor: 'rgba(255,255,255,0.28)' };
export const head = { fontFamily: 'Poppins_600SemiBold', color: '#fff', letterSpacing: -0.6 };
export const body = { fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.62)', lineHeight: 20 };
