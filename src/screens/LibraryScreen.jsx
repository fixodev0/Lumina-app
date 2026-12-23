import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import * as lib from '../services/library';
import { getDownloads, onDownloadsChange, removeDownload } from '../services/download';
import SongRow from '../components/SongRow';
import { Tap, head, body, glass } from '../components/ui';

export default function LibraryScreen({ onPlay, activeId }) {
  const { user } = useAuth();
  const [lists, setLists] = useState([]), [openId, setOpenId] = useState(null), [name, setName] = useState(''), [error, setError] = useState('');
  const uid = user?.uid;
  const [saved, setSaved] = useState([]);
  const refresh = () => { getDownloads().then(setSaved).catch(() => {}); };
  useEffect(() => { refresh(); return onDownloadsChange(refresh); }, []);
  const fail = () => setError('Could not reach your library. Check your connection.');
  useEffect(() => {
    setLists([]); setOpenId(null); setError('');
    return uid ? lib.watchPlaylists(uid, setLists, fail) : undefined;
  }, [uid]);
  const current = lists.find((l) => l.id === openId);
  const run = (p) => { setError(''); p.catch(fail); };

  const icon = (n, label, onPress) => <Tap label={label} onPress={onPress} style={{ padding: 10 }}><Ionicons name={n} size={22} color="#fff" /></Tap>;
  const submit = () => {
    const n = name.trim();
    if (!n) return;
    setName('');
    run(current ? lib.renamePlaylist(uid, current.id, n) : lib.createPlaylist(uid, n));
  };
  const confirmDelete = () => Alert.alert('Delete playlist', `Delete "${current.name}"?`, [
    { text: 'Cancel' },
    { text: 'Delete', style: 'destructive', onPress: () => { setOpenId(null); run(lib.deletePlaylist(uid, current.id)); } },
  ]);
  const input = (placeholder) => (
    <View style={[glass, { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingLeft: 14, marginVertical: 12 }]}>
      <TextInput value={name} onChangeText={setName} onSubmitEditing={submit} placeholder={placeholder} placeholderTextColor="#aaa" style={[body, { flex: 1, color: '#fff' }]} />
      {icon('checkmark', placeholder, submit)}
    </View>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 56 }} keyboardShouldPersistTaps="handled">
      <Text style={[head, { fontSize: 28 }]}>{current ? current.name : 'Library'}</Text>
      {!!error && <Text style={[body, { color: '#fca5a5' }]}>{error}</Text>}
      {!user && <Text style={body}>Sign in from Settings to create playlists and like songs.</Text>}
      {user && !current && (
        <>
          {input('New playlist name')}
          {lists.map((l) => (
            <Tap key={l.id} onPress={() => { setName(''); setOpenId(l.id); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 }}>
              <Ionicons name={l.id === 'liked' ? 'heart' : 'musical-notes'} size={26} color="#2dd4bf" />
              <Text style={[head, { flex: 1 }]}>{l.name}</Text><Text style={body}>{l.songs.length} songs</Text>
            </Tap>))}
        </>)}
      {current && (
        <>
          <View style={{ flexDirection: 'row' }}>
            {icon('arrow-back', 'Back', () => { setName(''); setOpenId(null); })}
            {current.id !== 'liked' && icon('trash', 'Delete playlist', confirmDelete)}
          </View>
          {current.id !== 'liked' && input('Rename playlist')}
          {!current.songs.length && <Text style={body}>No songs yet. Use "Add to Playlist" in the player.</Text>}
          {current.songs.map((s, i) => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}><SongRow item={s} active={s.id === activeId} onPress={() => onPlay(current.songs, i)} /></View>
              {icon('close', 'Remove song', () => run(lib.removeSong(uid, current, s.id)))}
            </View>))}
        </>)}
      {user && !current && (
        <>
          <Text style={[head, { fontSize: 18, marginTop: 20 }]}>Downloads</Text>
          {!saved.length && <Text style={body}>No downloads yet.</Text>}
          {saved.map((s, i) => (
            <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}><SongRow item={s} active={s.id === activeId} onPress={() => onPlay(saved, i)} /></View>
              {icon('trash', 'Delete download', () => removeDownload(s.id).then(refresh))}
            </View>))}
        </>)}
    </ScrollView>
  );
}
