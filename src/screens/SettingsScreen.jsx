import React, { useState } from 'react';
import { Alert, Modal, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { status } from '../services/api';
import { checkUpdate } from '../services/updater';
import { FollowAndFooter, SITE, open } from '../components/Social';
import { Tap, head, body, glass } from '../components/ui';

const PRIVACY = [
  ['Data Collection', 'If you sign up, Firebase Authentication processes your email and password. Playlists and liked songs you save are stored in Google Firebase (Firestore). Recently played songs stay on your device.'],
  ['Cookies', 'The app does not set advertising cookies. Online services it contacts may apply their own practices.'],
  ['Third-Party Services', 'Searches and playback use JioSaavn endpoints (including third-party mirrors), iTunes, Deezer, Audius and Jamendo. Lyrics use LRCLIB and Lyrics.ovh. These services can see your IP address and requests. Sign-in uses Google Firebase.'],
  ['Offline Downloads & Device Storage', 'Songs that artists allow you to download are kept in the app storage until you delete them. Recently played songs and your sign-in session are also stored on the device.'],
  ['User Rights', 'You can ask for your account and its data to be deleted. Clearing app storage removes local data.'],
  ["Children's Privacy", 'Lumina is not directed at children under 13.'],
  ['Contact', 'Reach Fixo Dev through the Telegram channel linked in Settings.'],
];

export default function SettingsScreen() {
  const nav = useNavigation();
  const { user, signOut } = useAuth();
  const [privacy, setPrivacy] = useState(false), [api, setApi] = useState('');

  const update = async () => {
    try {
      const u = await checkUpdate();
      if (u.available) Alert.alert('Update available', `Version ${u.latest}`, [{ text: 'Later' }, { text: 'Download', onPress: () => open(u.url || SITE) }]);
      else Alert.alert('Up to date', `You have version ${u.current}.`);
    } catch { Alert.alert('Could not check for updates', 'Try again later.'); }
  };
  const item = (icon, label, onPress) => (
    <Tap onPress={onPress} style={[glass, { flexDirection: 'row', gap: 14, padding: 16, borderRadius: 16, marginTop: 10 }]}>
      <Ionicons name={icon} size={20} color="#2dd4bf" /><Text style={[body, { color: '#fff' }]}>{label}</Text>
    </Tap>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 56 }}>
      <Text style={[head, { fontSize: 28 }]}>Settings</Text>
      <Text style={body}>{user ? user.email : 'Guest'}</Text>
      {item('information-circle', 'About & Features', () => nav.navigate('About'))}
      {item('share-social', 'Share Lumina', () => nav.navigate('Share'))}
      {item('shield-checkmark', 'Privacy Policy', () => setPrivacy(true))}
      {item('refresh', 'Check for Updates', update)}
      {item('pulse', 'API Status', () => setApi(`Provider: ${status.active || 'none yet'}\nLast error: ${status.error || 'none'}`))}
      {!!api && <Text style={[body, { marginTop: 8 }]}>{api}</Text>}
      {item('log-out', user ? 'Sign Out' : 'Sign In', signOut)}
      <FollowAndFooter />
      <Modal visible={privacy} animationType="slide" onRequestClose={() => setPrivacy(false)}>
        <ScrollView style={{ backgroundColor: '#160a2b' }} contentContainerStyle={{ padding: 24, paddingTop: 48 }}>
          <Text style={[head, { fontSize: 24 }]}>Privacy Policy</Text>
          {PRIVACY.map(([t, text]) => <View key={t} style={{ marginTop: 16 }}><Text style={head}>{t}</Text><Text style={body}>{text}</Text></View>)}
          {item('close', 'Close', () => setPrivacy(false))}
        </ScrollView>
      </Modal>
    </ScrollView>
  );
}
