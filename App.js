import React, { useEffect, useState } from 'react';
import { View, Text, Image, Modal, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import TrackPlayer, { useActiveTrack, useIsPlaying } from 'react-native-track-player';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppShell from './src/navigation/AppShell';
import LibraryScreen from './src/screens/LibraryScreen';
import SearchScreen from './src/screens/SearchScreen';
import HomeScreen from './src/screens/HomeScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import { playFrom } from './src/services/musicEngine';
import { Equalizer } from './src/components/anim';
import { Aura, Logo, Tap, head, body } from './src/components/ui';

export default function App() {
  const [fonts] = useFonts({ Poppins_600SemiBold, Inter_400Regular });
  const track = useActiveTrack(), { playing } = useIsPlaying(), [open, setOpen] = useState(false);
  const [recent, setRecent] = useState([]);
  useEffect(() => { AsyncStorage.getItem('recent').then(v => v && setRecent(JSON.parse(v))).catch(() => {}); }, []);
  const play = (list, i) => playFrom(list, i).then(async () => {
    setOpen(true);
    const old = JSON.parse(await AsyncStorage.getItem('recent') || '[]');
    const next = [list[i], ...old.filter(s => s.id !== list[i].id)].slice(0, 6);
    await AsyncStorage.setItem('recent', JSON.stringify(next));
    setRecent(next);
  }).catch(() => Alert.alert('Playback failed', 'Try another song.'));
  if (!fonts) return <View style={{ flex: 1, backgroundColor: '#160a2b', alignItems: 'center', justifyContent: 'center' }}><Logo size={120} /></View>;
  return (<View style={{ flex: 1, backgroundColor: '#160a2b' }}>
    <StatusBar style="light" /><Aura />
    <AppShell
      screens={{ Home: <HomeScreen onPlay={play} activeId={track?.id} recent={recent} />, Search: <SearchScreen onPlay={play} activeId={track?.id} />, Library: <LibraryScreen onPlay={play} activeId={track?.id} /> }}
      mini={track && <Tap label="Open player" onPress={() => setOpen(true)} style={{ margin: 8, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 22, backgroundColor: '#2a1450', borderTopWidth: 1, borderColor: '#2dd4bf' }}>
      <Image source={{ uri: track.artwork }} style={{ width: 46, height: 46, borderRadius: 12 }} />
      <View style={{ flex: 1 }}><Text numberOfLines={1} style={[head, { fontSize: 14 }]}>{track.title}</Text><Text numberOfLines={1} style={body}>{track.artist}</Text></View>
      <Equalizer playing={!!playing} />
      <Tap label="Play or pause" onPress={() => playing ? TrackPlayer.pause() : TrackPlayer.play()} style={{ padding: 8 }}><Ionicons name={playing ? 'pause' : 'play'} size={26} color="#fff" /></Tap>
    </Tap>} />
    <Modal visible={open && !!track} animationType="slide" onRequestClose={() => setOpen(false)}>
      {track && <PlayerScreen track={track} playing={playing} onClose={() => setOpen(false)} />}
    </Modal></View>);
}
