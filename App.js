import React, { useState } from 'react';
import { View, Text, Image, Modal, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import TrackPlayer, { useActiveTrack, useIsPlaying } from 'react-native-track-player';
import HomeScreen from './src/screens/HomeScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import { playFrom } from './src/services/musicEngine';
import { Aura, Logo, Tap, head, body } from './src/components/ui';

export default function App() {
  const [fonts] = useFonts({ Poppins_600SemiBold, Inter_400Regular });
  const track = useActiveTrack(), { playing } = useIsPlaying(), [open, setOpen] = useState(false);
  const play = (list, i) => playFrom(list, i).then(() => setOpen(true)).catch(() => Alert.alert('Playback failed', 'Try another song.'));
  if (!fonts) return <View style={{ flex: 1, backgroundColor: '#160a2b', alignItems: 'center', justifyContent: 'center' }}><Logo size={120} /></View>;
  return (<View style={{ flex: 1, backgroundColor: '#160a2b' }}>
    <StatusBar style="light" /><Aura />
    <HomeScreen onPlay={play} activeId={track?.id} />
    {track && <Tap label="Open player" onPress={() => setOpen(true)} style={{ position: 'absolute', left: 12, right: 12, bottom: 24, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 22, backgroundColor: '#2a1450', borderTopWidth: 1, borderColor: '#2dd4bf' }}>
      <Image source={{ uri: track.artwork }} style={{ width: 46, height: 46, borderRadius: 12 }} />
      <View style={{ flex: 1 }}><Text numberOfLines={1} style={[head, { fontSize: 14 }]}>{track.title}</Text><Text numberOfLines={1} style={body}>{track.artist}</Text></View>
      <Tap label="Play or pause" onPress={() => playing ? TrackPlayer.pause() : TrackPlayer.play()} style={{ padding: 8 }}><Ionicons name={playing ? 'pause' : 'play'} size={26} color="#fff" /></Tap>
    </Tap>}
    <Modal visible={open && !!track} animationType="slide" onRequestClose={() => setOpen(false)}>
      {track && <PlayerScreen track={track} playing={playing} onClose={() => setOpen(false)} />}
    </Modal></View>);
}
