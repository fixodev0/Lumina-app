import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/ui';

export const LogoMark = ({ size = 112 }) => <Logo size={size} />;

export default function SplashScreen() {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, friction: 6, useNativeDriver: true }).start();
  }, [a]);

  return (
    <LinearGradient colors={['#07060F', '#1A0F33']} style={s.fill}>
      <Animated.View style={{ opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <LogoMark />
      </Animated.View>
      <Text style={s.title}>Lumina</Text>
      <Text style={s.sub}>Feel Every Beat</Text>
      <View style={s.foot}><Text style={s.sub}>Developed by Fixo Dev</Text></View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 40, fontWeight: '800', marginTop: 24 },
  sub: { color: '#B9B3D6', marginTop: 6 },
  foot: { position: 'absolute', bottom: 48 },
});
