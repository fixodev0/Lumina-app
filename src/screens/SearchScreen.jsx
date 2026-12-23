import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, View } from 'react-native';
import { search, searchFree } from '../services/api';
import SongRow from '../components/SongRow';
import { head, body, glass } from '../components/ui';

async function smart(term) {
  const tries = [term, `${term} song`];
  if (/[^\u0000-\u024F]/.test(term)) tries.push(`${term} sinhala`);
  const found = new Map();
  for (const t of tries) {
    if (found.size >= 5) break;
    try { (await search(t)).forEach(s => found.set(s.id, s)); } catch {}
  }
  return [...found.values()].slice(0, 30);
}

export default function SearchScreen({ onPlay, activeId }) {
  const [term, setTerm] = useState(''), [list, setList] = useState([]), [busy, setBusy] = useState(false), [free, setFree] = useState(false);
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
      <Text onPress={() => setFree(!free)} style={[body, { color: '#5eead4', marginBottom: 10 }]}>{free ? 'Showing downloadable songs (Audius). Tap for all songs.' : 'Show only downloadable songs'}</Text>
      {busy && <ActivityIndicator color="#2dd4bf" />}
      {!busy && !list.length && <Text style={body}>{term.trim() ? 'No songs found. Try another title or artist.' : 'Type a song or artist name.'}</Text>}
      <FlatList data={list} keyExtractor={s => s.id}
        renderItem={({ item, index }) => <SongRow item={item} active={item.id === activeId} onPress={() => onPlay(list, index)} />} />
    </View>
  );
}
