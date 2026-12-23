import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, ScrollView, Text, TextInput, View } from 'react-native';
import { search, searchFree, searchArtists, artistSongs, youtubeSearch } from '../services/api';
import { Ionicons } from '@expo/vector-icons';
import SongRow from '../components/SongRow';
import { Tap, head, body, glass } from '../components/ui';

async function smart(term) {
  const tries = [term, `${term} song`];
  if (/[^\u0000-\u024F]/.test(term)) tries.push(`${term} sinhala`);
  if (/sinhala|lanka/i.test(term)) tries.push(`${term} cover`);

  const found = new Map();
  for (const t of tries) {
    // Run JioSaavn + YouTube in parallel
    const [saavnList, ytList] = await Promise.all([
      search(t).catch(() => []),
      youtubeSearch(t).catch(() => []),
    ]);
    [...saavnList, ...ytList].forEach(s => found.set(s.id, s));
    if (found.size >= 10) break;
  }
  return [...found.values()].slice(0, 30);
}

export default function SearchScreen({ onPlay, activeId }) {
  const [term, setTerm] = useState(''), [list, setList] = useState([]), [busy, setBusy] = useState(false), [free, setFree] = useState(false);
  const [artists, setArtists] = useState([]), [artist, setArtist] = useState(null), [songs, setSongs] = useState(null);
  useEffect(() => {
    let on = true;
    setArtists([]); setArtist(null);
    const t = term.trim() && setTimeout(() => searchArtists(term.trim()).then(r => on && setArtists(r)), 500);
    return () => { on = false; clearTimeout(t); };
  }, [term]);
  useEffect(() => {
    let on = true;
    setSongs(null);
    if (artist) artistSongs(artist).then(r => on && setSongs(r));
    return () => { on = false; };
  }, [artist]);
  const names = [...new Set(list.map(s => s.artist.split(',')[0].trim()))].filter(n => n.toLowerCase().includes(term.trim().toLowerCase()));
  const people = artists.length ? artists : names.slice(0, 8).map(name => ({ name }));
  const shown = artist ? songs || [] : list;
  useEffect(() => {
    let on = true;
    setList([]);
    setBusy(!!term.trim());
    const t = term.trim() && setTimeout(() => (free ? searchFree(term.trim()).catch(() => []) : smart(term.trim())).then(r => { if (on) { setList(r); setBusy(false); } }), 500);
    return () => { on = false; clearTimeout(t); };
  }, [term, free]);

  return (
    <View style={{ flex: 1, padding: 20, paddingTop: 56 }}>
      <Text style={[head, { fontSize: 28 }]}>Search</Text>
      <TextInput value={term} onChangeText={setTerm} placeholder="Songs or artists" placeholderTextColor="#aaa"
        style={[glass, body, { color: '#fff', borderRadius: 16, padding: 14, marginVertical: 14 }]} />
      <Text onPress={() => setFree(!free)} style={[body, { color: '#5eead4', marginBottom: 10 }]}>{free ? 'Showing downloadable songs. Tap for all songs.' : 'Show only downloadable songs'}</Text>
      {!artist && !!term.trim() && !!people.length && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, marginBottom: 10 }}>
          {people.map(a => (
            <Tap key={a.id || a.name} onPress={() => setArtist(a)} style={{ width: 84, alignItems: 'center', marginRight: 8 }}>
              <View style={[glass, { width: 68, height: 68, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
                {a.image ? <Image source={{ uri: a.image }} style={{ width: 68, height: 68 }} /> : <Ionicons name="person" size={28} color="#fff" />}
              </View>
              <Text numberOfLines={1} style={[body, { fontSize: 12 }]}>{a.name}</Text>
            </Tap>))}
        </ScrollView>)}
      {artist && <Text onPress={() => setArtist(null)} style={[head, { marginBottom: 8 }]}>{artist.name}  <Text style={body}>(tap to go back)</Text></Text>}
      {artist && !songs && <ActivityIndicator color="#2dd4bf" />}
      {busy && <ActivityIndicator color="#2dd4bf" />}
      {!busy && !list.length && <Text style={body}>{term.trim() ? 'No songs found. Try another title or artist.' : 'Type a song or artist name.'}</Text>}
      <FlatList data={shown} keyExtractor={s => s.id}
        renderItem={({ item, index }) => <SongRow item={item} active={item.id === activeId} onPress={() => onPlay(shown, index)} />} />
    </View>
  );
}
