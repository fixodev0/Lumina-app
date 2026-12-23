import React from 'react';
import { Image, Text, View } from 'react-native';
import { Tap, head, body } from './ui';

export default function SongRow({ item, active, onPress }) {
  return (
    <Tap onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 9 }}>
      <Image source={{ uri: item.cover }} style={{ width: 56, height: 56, borderRadius: 14 }} />
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={[head, { fontSize: 15, color: active ? '#2dd4bf' : '#fff' }]}>{item.title}</Text>
        <Text numberOfLines={1} style={body}>{item.artist}{item.isPreview ? ' (30s preview)' : ''}</Text>
      </View>
    </Tap>
  );
}
