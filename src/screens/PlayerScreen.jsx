import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import TrackPlayer, { useProgress, RepeatMode } from 'react-native-track-player';
import { lyrics } from '../services/api';
import { shuffleUpcoming } from '../services/musicEngine';
import Slider from '@react-native-community/slider';
import DownloadButton from '../components/DownloadButton';
import AddToPlaylist from '../components/AddToPlaylist';
import { Tap, head, body, glass } from '../components/ui';

const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const modes = [RepeatMode.Off, RepeatMode.Queue, RepeatMode.Track];

export default function PlayerScreen({ track, playing, onClose }) {
  const { width } = useWindowDimensions(), size = width - 56;
  const { position, duration } = useProgress(250);
  const [words, setWords] = useState(null), [show, setShow] = useState(false), [rate, setRate] = useState(1), [repeat, setRepeat] = useState(0);
  const scroll = useRef(), ys = useRef([]);
  useEffect(() => { let on = true; setWords(null); setRate(1); ys.current = [];
    lyrics(track).then(w => on && setWords(w)); return () => { on = false; }; }, [track.id]);
  useEffect(() => { TrackPlayer.getRepeatMode().then(m => setRepeat(modes.indexOf(m))); }, []);
  const active = words?.synced ? words.lines.findLastIndex(l => l.t <= position) : -1;
  useEffect(() => { if (show) scroll.current?.scrollTo({ y: Math.max(0, (ys.current[active] || 0) - size / 3), animated: true }); }, [active, show]);
  const Btn = ({ icon, onPress, color = '#fff', s = 28, label }) => <Tap label={label} onPress={onPress} style={{ padding: 10 }}><Ionicons name={icon} size={s} color={color} /></Tap>;

  return (<View style={{ flex: 1, backgroundColor: '#160a2b' }}>
    <Image source={{ uri: track.artwork }} blurRadius={40} style={[StyleSheet.absoluteFill, { opacity: 0.45 }]} />
    <ScrollView contentContainerStyle={{ padding: 28, paddingTop: 48 }}>
      <Btn label="Close player" icon="chevron-down" onPress={onClose} />
      <View style={{ width: size, height: size, borderRadius: 24, marginTop: 8, backgroundColor: '#1e0b36', shadowColor: '#7c3aed', shadowOpacity: 0.9, shadowRadius: 28, elevation: 24 }}>
        {show ? (<ScrollView ref={scroll} nestedScrollEnabled style={{ padding: 20 }}>
          {!words ? <Text style={body}>Loading lyrics</Text> : !words.lines.length ? <Text style={body}>Lyrics not available for this song.</Text> :
            words.lines.map((l, i) => <Text key={i} onLayout={e => { ys.current[i] = e.nativeEvent.layout.y; }} onPress={() => l.t != null && TrackPlayer.seekTo(l.t)}
              style={[head, { fontSize: i === active ? 23 : 18, lineHeight: 34, opacity: !words.synced || i === active ? 1 : 0.4 }]}>{l.text}</Text>)}
          <View style={{ height: 40 }} /></ScrollView>)
          : <Tap label="Show lyrics" onPress={() => setShow(true)}><Image source={{ uri: track.artwork }} style={{ width: size, height: size, borderRadius: 24 }} /></Tap>}
      </View>
      <Tap onPress={() => setShow(!show)} style={{ alignSelf: 'flex-end', paddingVertical: 14 }}><Text style={[body, { color: '#5eead4' }]}>{show ? 'Show artwork' : 'Show lyrics'}</Text></Tap>
      <Text numberOfLines={1} style={[head, { fontSize: 24 }]}>{track.title}</Text>
      <Text numberOfLines={1} style={body}>{track.artist}{track.isPreview ? ' (30s preview)' : ''}</Text>
      <Tap label="Seek" style={{ marginTop: 14 }}>
        <View style={{ height: 28, justifyContent: 'center' }} onStartShouldSetResponder={() => true}
          onResponderRelease={e => duration && TrackPlayer.seekTo(Math.max(0, Math.min(1, (e.nativeEvent.pageX - 28) / size)) * duration)}>
          <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: '#ffffff22' }}>
            <LinearGradient colors={['#2dd4bf', '#ec4899']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 6, borderRadius: 3, width: `${duration ? position / duration * 100 : 0}%` }} />
          </View></View></Tap>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={body}>{time(position)}</Text><Text style={body}>{time(duration)}</Text></View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 14 }}>
        <Btn label="Shuffle upcoming" icon="shuffle" s={22} onPress={shuffleUpcoming} />
        <Btn label="Previous" icon="play-skip-back" onPress={() => TrackPlayer.skipToPrevious().catch(() => {})} />
        <Tap label="Play or pause" onPress={() => playing ? TrackPlayer.pause() : TrackPlayer.play()}>
          <LinearGradient colors={['#2dd4bf', '#7c3aed']} style={{ width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={playing ? 'pause' : 'play'} size={34} color="#fff" /></LinearGradient></Tap>
        <Btn label="Next" icon="play-skip-forward" onPress={() => TrackPlayer.skipToNext().catch(() => {})} />
        <Btn label="Repeat" icon={repeat === 2 ? 'sync-circle' : 'repeat'} s={22} color={repeat ? '#2dd4bf' : '#fff'}
          onPress={() => { const n = (repeat + 1) % 3; setRepeat(n); TrackPlayer.setRepeatMode(modes[n]); }} />
      </View>
      <View style={[glass, { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 18, padding: 6 }]}>
        {[0.5, 0.75, 1, 1.25, 1.5, 2].map(r => <Tap key={r} onPress={() => { setRate(r); TrackPlayer.setRate(r); }} style={{ padding: 8, borderRadius: 12, backgroundColor: r === rate ? '#7c3aed' : 'transparent' }}>
          <Text style={[body, { color: '#fff', fontSize: 12 }]}>{r}x</Text></Tap>)}
      </View>
      <Text style={[head, { textAlign: 'center', marginTop: 12 }]}>{rate.toFixed(2)}x</Text>
      <Slider minimumValue={0.5} maximumValue={2} step={0.05} value={rate} minimumTrackTintColor="#2dd4bf" maximumTrackTintColor="#ffffff33" thumbTintColor="#fff"
        onSlidingComplete={r => { setRate(r); TrackPlayer.setRate(r); }} />
      <DownloadButton key={track.id} song={track} />
      <AddToPlaylist song={track} />
    </ScrollView></View>);
}
