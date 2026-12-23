import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tap, body, glass } from './ui';

export default function ActionButton({ icon, label, color = '#fff', onPress }) {
  return (
    <Tap label={label} onPress={onPress} style={{ alignItems: 'center', width: 92 }}>
      <View style={[glass, { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={[body, { fontSize: 11, marginTop: 4 }]}>{label}</Text>
    </Tap>
  );
}
