import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, RefreshControl, ScrollView, Text, View } from 'react-native';
import { searchMany } from '../services/api';
import { FadeIn, Skeleton } from '../components/anim';
import { Tap, Logo, head, body } from '../components/ui';

// Artist names + new-song queries give far better Sinhala results than "sinhala hits".
const SECTIONS = [
  ['New Releases', ['latest releases 2026', 'new songs 2026']],
  ['Sinhala New', ['sinhala new songs 2026', 'sinhala songs 2026', 'sinhala new song']],
  ['Sinhala Hits', ['Yohani', 'Bathiya and Santhush', 'Umaria Sinhawansa', 'Kasun Kalhara', 'Sanuka Wickramasinghe', 'Dinesh Gamage', 'Windy Goonatillake']],
  ['Sinhala Rap', ['Nasa', 'Praba', 'Maliya', 'Costa', 'Smokio', 'Big Doggy', 'Dilo']],
  ['Tamil Hits', ['tamil hits 2026', 'kollywood hits']],
  ['Bollywood', ['bollywood hits 2026', 'hindi songs 2026']],
  ['English Hits', ['top english hits 2026', 'billboard hits']],
  ['Trending Now', ['trending songs']],
];

// Rap keeps only songs by the named artist. No section shows papare.
const keep = title => (s, term) => !/papare/i.test(`${s.title} ${s.album || ''}`)
  && (title !== 'Sinhala Rap' || new RegExp(`\\b${term}\\b`, 'i').test(s.artist));

// Shown only when no online source returns anything.
const DEMO = [1, 2, 3].map(n => ({
  id: `demo-${n}`, source: 'demo', title: `Demo Song ${n}`, artist: 'SoundHelix',
  cover: 'https://picsum.photos/seed/lumina/300', duration: 0,
  streamUrl: `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`
}));

function Shelf({ title, list, onPlay, activeId }) {
  return (
    <View style={{ marginTop: 22 }}>
      <Text style={[head, { fontSize: 18, marginBottom: 10 }]}>{title}</Text>
      <FlatList horizontal data={list.slice(0, 12)} keyExtractor={s => s.id} showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <FadeIn index={index}>
            <Tap onPress={() => onPlay(list, index)} style={{ width: 132, marginRight: 14 }}>
              <Image source={{ uri: item.cover }} style={{ width: 132, height: 132, borderRadius: 20 }} />
              <Text numberOfLines={1} style={[head, { fontSize: 14, marginTop: 6, color: item.id === activeId ? '#2dd4bf' : '#fff' }]}>{item.title}</Text>
              <Text numberOfLines={1} style={body}>{item.isPreview ? 'Preview: ' : ''}{item.source === 'youtube' ? '▶ ' : ''}{item.artist}</Text>
            </Tap>
          </FadeIn>)}
      />
    </View>
  );
}

export default function HomeScreen({ onPlay, activeId, recent }) {
  const [data, setData] = useState({}), [busy, setBusy] = useState(true);
  const load = useCallback(async fresh => {
    setBusy(true);
    await Promise.all(SECTIONS.map(([title, terms]) => searchMany(terms, fresh, keep(title))
      .then(list => setData(d => ({ ...d, [title]: list }))).catch(() => {})));
    setBusy(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 56 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={() => load(true)} tintColor="#fff" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Logo /><Text style={[head, { fontSize: 28, color: '#5eead4' }]}>Lumina</Text>
      </View>
      {!!recent.length && <Shelf title="Recently Played" list={recent} onPlay={onPlay} activeId={activeId} />}
      {SECTIONS.map(([title]) => data[title] && <Shelf key={title} title={title} list={data[title]} onPlay={onPlay} activeId={activeId} />)}
      {busy && <Skeleton />}
      {!busy && !Object.keys(data).length && <Text style={[body, { marginTop: 24 }]}>No music source responded. Pull down to retry.</Text>}
      {!busy && !Object.keys(data).length && <Shelf title="Demo Songs" list={DEMO} onPlay={onPlay} activeId={activeId} />}
    </ScrollView>
  );
}
