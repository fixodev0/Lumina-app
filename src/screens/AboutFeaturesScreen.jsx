import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FollowAndFooter, SITE, open } from '../components/Social';
import { Tap, Logo, head, body, glass } from '../components/ui';
import { version } from '../../package.json';

const FEATURES = [
  ['infinite', 'Music Streaming'], ['play-circle', 'Background Playback'], ['text', 'Live Synced Lyrics'], ['speedometer', 'Playback Speed'],
  ['download', 'Offline Downloads'], ['list', 'Custom Playlists'], ['lock-closed', 'Secure Login'], ['sparkles', 'Glassmorphism UI'],
  ['phone-portrait', 'Lock Screen Controls'], ['search', 'Smart Search'], ['shuffle', 'Shuffle & Repeat'], ['refresh', 'Update Check'],
];
const STEPS = ['Sign in or continue as a guest.', 'Browse Home or open Search.', 'Tap a song to play it.', 'Tap the artwork to see lyrics.', 'Choose a playback speed in the player.', 'Share Lumina with friends.'];

export default function AboutFeaturesScreen({ navigation }) {
  const button = (label, onPress) => (
    <Tap onPress={onPress} style={{ backgroundColor: '#7c3aed', padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 12 }}>
      <Text style={head}>{label}</Text>
    </Tap>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <View style={{ alignItems: 'center' }}>
        <Logo size={96} /><Text style={[head, { fontSize: 32, color: '#5eead4' }]}>Lumina</Text>
        <Text style={body}>Feel Every Beat, v{version}</Text><Text style={body}>Developed by Fixo Dev</Text>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16 }}>
        {FEATURES.map(([icon, label]) => (
          <View key={label} style={[glass, { width: '48%', padding: 14, borderRadius: 18, marginBottom: 12 }]}>
            <Ionicons name={icon} size={24} color="#fff" /><Text style={[body, { color: '#fff', marginTop: 8 }]}>{label}</Text>
          </View>))}
      </View>
      <Text style={[head, { fontSize: 18 }]}>How to Use</Text>
      {STEPS.map((t, i) => <Text key={t} style={[body, { marginTop: 8 }]}>{i + 1}. {t}</Text>)}
      {button('Share App', () => navigation.navigate('Share'))}
      {button('Download App', () => open(SITE))}
      <FollowAndFooter />
    </ScrollView>
  );
}
