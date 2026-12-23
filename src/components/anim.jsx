import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

const useValue = (start = 0) => useRef(new Animated.Value(start)).current;
const loop = (v, duration, delay = 0) => Animated.loop(Animated.sequence([
  Animated.timing(v, { toValue: 1, duration, delay, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
  Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
]));

export function FadeIn({ index = 0, children }) {
  const v = useValue();
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 400, delay: Math.min(index, 6) * 70, useNativeDriver: true }).start(); }, []);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>{children}</Animated.View>;
}

export function Skeleton() {
  const v = useValue();
  useEffect(() => { const a = loop(v, 700); a.start(); return () => a.stop(); }, []);
  return (
    <Animated.View style={{ flexDirection: 'row', marginTop: 24, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.9] }) }}>
      {[0, 1, 2].map((i) => <View key={i} style={{ width: 132, height: 132, borderRadius: 20, marginRight: 14, backgroundColor: '#ffffff1f' }} />)}
    </Animated.View>
  );
}

export function Breathe({ on, children }) {
  const v = useValue();
  useEffect(() => {
    if (!on) { Animated.spring(v, { toValue: 0, useNativeDriver: true }).start(); return undefined; }
    const a = loop(v, 1600);
    a.start();
    return () => a.stop();
  }, [on]);
  return <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }}>{children}</Animated.View>;
}

function Bar({ playing, delay }) {
  const v = useValue();
  useEffect(() => {
    if (!playing) return undefined;
    const a = loop(v, 320, delay);
    a.start();
    return () => a.stop();
  }, [playing]);
  return <Animated.View style={{ width: 4, height: 20, borderRadius: 2, backgroundColor: '#2dd4bf', transform: [{ scaleY: v.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] }) }] }} />;
}

export const Equalizer = ({ playing }) => (
  <View style={{ flexDirection: 'row', gap: 3 }}>{[0, 140, 70].map((d) => <Bar key={d} delay={d} playing={playing} />)}</View>
);

export function Bounce({ on, children }) {
  const v = useValue(1);
  useEffect(() => {
    if (on) { v.setValue(0.7); Animated.spring(v, { toValue: 1, friction: 3, useNativeDriver: true }).start(); }
  }, [on]);
  return <Animated.View style={{ transform: [{ scale: v }] }}>{children}</Animated.View>;
}
