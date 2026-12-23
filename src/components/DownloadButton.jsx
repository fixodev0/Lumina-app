import React, { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../firebase';
import { download, getDownloads } from '../services/download';
import { Tap, head } from './ui';

export default function DownloadButton({ song }) {
  const [state, setState] = useState('');
  useEffect(() => {
    setState('');
    getDownloads().then((list) => list.some((s) => s.id === song.id) && setState('Downloaded')).catch(() => {});
  }, [song.id]);
  if (!song.downloadUrl) return null;

  const start = async () => {
    if (!auth.currentUser) return Alert.alert('Sign in required', 'Sign in from Settings to download.');
    if (state) return;
    setState('0%');
    try {
      await download(song, (n) => setState(`${n}%`));
      setState('Downloaded');
    } catch {
      setState('');
      Alert.alert('Download failed', 'Check your connection and storage space.');
    }
  };
  return (
    <Tap onPress={start} style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', paddingTop: 16 }}>
      <Ionicons name={state === 'Downloaded' ? 'checkmark-circle' : 'download-outline'} size={22} color="#fff" />
      <Text style={head}>{state || 'Download'}</Text>
    </Tap>
  );
}
