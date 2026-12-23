import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import TrackPlayer from 'react-native-track-player';
import { head, body } from './ui';

function Line({ text, active, synced, onPress, onLayout }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(a, { toValue: active ? 1 : 0, friction: 7, useNativeDriver: true }).start(); }, [active]);
  return (
    <Animated.View onLayout={onLayout} style={{
      opacity: synced ? a.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1], extrapolate: 'clamp' }) : 1,
      transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
    }}>
      <Text onPress={onPress} style={[head, { fontSize: 25, lineHeight: 40, textAlign: 'center', paddingVertical: 10 },
        active && { textShadowColor: '#2dd4bf', textShadowRadius: 10 }]}>{text || '...'}</Text>
    </Animated.View>
  );
}

export default function LyricsView({ words, position, size }) {
  const [offset, setOffset] = useState(0);
  const scroll = useRef(), ys = useRef([]);
  useEffect(() => { setOffset(0); ys.current = []; }, [words]);
  let active = -1;
  if (words?.synced) words.lines.forEach((l, i) => { if (l.t <= position + offset + 0.2) active = i; });
  useEffect(() => { scroll.current?.scrollTo({ y: Math.max(0, (ys.current[active] || 0) - size / 3), animated: true }); }, [active]);

  if (!words || !words.lines.length) {
    return <Text style={[body, { padding: 20 }]}>{words ? 'Lyrics not available for this song.' : 'Loading lyrics'}</Text>;
  }
  const nudge = (label, d) => <Text onPress={() => setOffset((o) => o + d)} style={[head, { fontSize: 13, paddingVertical: 8, paddingHorizontal: 18 }]}>{label}</Text>;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} nestedScrollEnabled contentContainerStyle={{ padding: 20, paddingVertical: size / 3 }}>
        {words.lines.map((l, i) => (
          <Line key={i} text={l.text} synced={words.synced} active={i === active}
            onLayout={(e) => { ys.current[i] = e.nativeEvent.layout.y; }}
            onPress={() => l.t != null && TrackPlayer.seekTo(Math.max(0, l.t - offset))} />))}
      </ScrollView>
      {words.synced ? (
        <View style={{ flexDirection: 'row', alignSelf: 'center', alignItems: 'center', backgroundColor: '#ffffff14', borderRadius: 22, marginVertical: 8 }}>
          {nudge('Later', -0.5)}<Text style={body}>Sync {offset.toFixed(1)}s</Text>{nudge('Earlier', 0.5)}
        </View>
      ) : <Text style={[body, { textAlign: 'center', padding: 6 }]}>Synced timing is not available for this song.</Text>}
    </View>
  );
}
