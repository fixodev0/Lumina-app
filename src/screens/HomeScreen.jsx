import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { search } from '../services/api';
import { Tap, Logo, head, body, glass } from '../components/ui';

export default function HomeScreen({ onPlay, activeId }) {
  const [term, setTerm] = useState(''), [list, setList] = useState([]), [busy, setBusy] = useState(true), [error, setError] = useState('');
  const load = useCallback(async fresh => {
    setBusy(true); setError('');
    try { setList(await search(term.trim(), fresh)); } catch (e) { setList([]); setError(e.message); }
    setBusy(false);
  }, [term]);
  useEffect(() => { const t = setTimeout(load, 450); return () => clearTimeout(t); }, [load]);
  const [lead, ...rest] = term ? [null, ...list] : list;

  const header = (<View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Logo /><Text style={[head, { fontSize: 28, color: '#5eead4' }]}>Lumina</Text></View>
    <View style={[glass, { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingHorizontal: 14, marginVertical: 18 }]}>
      <Ionicons name="search" size={18} color="#2dd4bf" />
      <TextInput value={term} onChangeText={setTerm} placeholder="Songs or artists" placeholderTextColor="#aaa" style={[body, { flex: 1, padding: 12, color: '#fff' }]} />
    </View>
    {lead && <Tap onPress={() => onPlay(list, 0)} style={{ marginBottom: 24, marginRight: 36 }}>
      <Image source={{ uri: lead.cover }} style={{ width: '100%', aspectRatio: 1.2, borderRadius: 28 }} />
      <View style={{ position: 'absolute', right: -24, bottom: -12, left: 40, padding: 16, borderRadius: 20, backgroundColor: 'rgba(30,11,54,0.88)', borderTopWidth: 1, borderColor: '#ec4899' }}>
        <Text numberOfLines={1} style={[head, { fontSize: 18 }]}>{lead.title}</Text><Text numberOfLines={1} style={body}>{lead.artist}</Text>
      </View></Tap>}
    <Text style={[head, { fontSize: 18, marginVertical: 8 }]}>{term ? 'Results' : 'Picked for you'}</Text>
    {busy && <ActivityIndicator color="#2dd4bf" />}
    {!!error && <Tap onPress={() => load(true)} style={[glass, { padding: 16, borderRadius: 16 }]}><Text style={body}>{error} Tap to retry.</Text></Tap>}
    {!busy && !error && !list.length && <Text style={body}>No songs found. Try another title or artist.</Text>}
  </View>);

  return (<FlatList data={rest} keyExtractor={s => s.id} ListHeaderComponent={header}
    contentContainerStyle={{ padding: 20, paddingTop: 56, paddingBottom: 130 }}
    refreshControl={<RefreshControl refreshing={false} onRefresh={() => load(true)} tintColor="#fff" />}
    renderItem={({ item }) => (
      <Tap onPress={() => onPlay(list, list.indexOf(item))} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 }}>
        <Image source={{ uri: item.cover }} style={{ width: 56, height: 56, borderRadius: 14 }} />
        <View style={{ flex: 1 }}><Text numberOfLines={1} style={[head, { fontSize: 15, color: item.id === activeId ? '#2dd4bf' : '#fff' }]}>{item.title}</Text>
          <Text numberOfLines={1} style={body}>{item.artist}</Text></View>
        {item.isPreview && <Text style={[body, { fontSize: 10, color: '#f9a8d4' }]}>PREVIEW</Text>}
        {item.id === activeId && <Ionicons name="stats-chart" size={16} color="#2dd4bf" />}
      </Tap>)} />);
}
