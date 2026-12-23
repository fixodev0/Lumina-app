import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { auth } from '../firebase';
import { download, getDownloads } from '../services/download';
import ActionButton from './ActionButton';

export default function DownloadButton({ song }) {
  const [state, setState] = useState('');
  useEffect(() => {
    setState('');
    getDownloads().then((list) => list.some((s) => s.id === song.id) && setState('Downloaded')).catch(() => {});
  }, [song.id]);

  const start = async () => {
    if (!song.downloadUrl) return Alert.alert('Download not available', 'Downloading is not allowed for this song.');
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
  return <ActionButton label={state || 'Download'} onPress={start}
    icon={state === 'Downloaded' ? 'checkmark-circle' : 'download-outline'} color={song.downloadUrl ? '#fff' : '#ffffff66'} />;
}
