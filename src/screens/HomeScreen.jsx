import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, RefreshControl, ScrollView, Text, View } from 'react-native';
import { search } from '../services/api';
import { Tap, Logo, head, body } from '../components/ui';

const SECTIONS = [
  ['New Releases', 'latest releases 2026'], ['Sinhala Hits', 'sinhala hits'], ['Tamil Hits', 'tamil hits'],
  ['Bollywood', 'bollywood hits'], ['English Hits', 'top english hits'], ['Trending Now', 'trending songs'],
];

function Shelf({ title, list, onPlay, activeId }) {
  return (
    <View style={{ marginTop: 22 }}>
      <Text style={[head, { fontSize: 18, marginBottom: 10 }]}>{title}</Text>
      <FlatList horizontal data={list.slice(0, 12)} keyExtractor={s => s.id} showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <Tap onPress={() => onPlay(list, index)} style={{ width: 132, marginRight: 14 }}>
            <Image source={{ uri: item.cover }} style={{ width: 132, height: 132, borderRadius: 20 }} />
            <Text numberOfLines={1} style={[head, { fontSize: 14, marginTop: 6, color: item.id === activeId ? '#2dd4bf' : '#fff' }]}>{item.title}</Text>
            <Text numberOfLines={1} style={body}>{item.isPreview ? 'Preview: ' : ''}{item.artist}</Text>
          </Tap>)} />
    </View>
  );
}

export default function HomeScreen({ onPlay, activeId, recent }) {
  const [data, setData] = useState({}), [busy, setBusy] = useState(true);
  const load = useCallback(async fresh => {
    setBusy(true);
    await Promise.all(SECTIONS.map(([title, term]) => search(term, fresh)
      .then(list => setData(d => ({ ...d, [title]: list }))).catch(() => {})));
    setBusy(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 56 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => load(true)} tintColor="#fff" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Logo /><Text style={[head, { fontSize: 28, color: '#5eead4' }]}>Lumina</Text></View>
      {!!recent.length && <Shelf title="Recently Played" list={recent} onPlay={onPlay} activeId={activeId} />}
      {SECTIONS.map(([title]) => data[title] && <Shelf key={title} title={title} list={data[title]} onPlay={onPlay} activeId={activeId} />)}
      {busy && <ActivityIndicator color="#2dd4bf" style={{ marginTop: 24 }} />}
      {!busy && !Object.keys(data).length && <Text style={[body, { marginTop: 24 }]}>No music source responded. Pull down to retry.</Text>}
    </ScrollView>
  );
}
