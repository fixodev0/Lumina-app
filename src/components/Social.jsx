import React from 'react';
import { Linking, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tap, Logo, head, body } from './ui';

export const SITE = 'https://fixo-modz.github.io/lumina-web';
export const open = (url) => Linking.openURL(url).catch(() => {});

export function Circle({ icon, label, color, onPress }) {
  return (
    <Tap label={label} onPress={onPress} style={{ alignItems: 'center', width: 76, marginBottom: 14 }}>
      <View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
        {icon ? <Ionicons name={icon} size={26} color="#fff" /> : <Text style={[head, { fontSize: 22 }]}>X</Text>}
      </View>
      <Text style={[body, { fontSize: 11 }]}>{label}</Text>
    </Tap>
  );
}

export const row = { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' };

export function FollowAndFooter() {
  return (
    <View style={{ alignItems: 'center', marginTop: 24 }}>
      <Text style={[head, { fontSize: 18, marginBottom: 12 }]}>Follow Fixo Dev</Text>
      <View style={row}>
        <Circle icon="logo-whatsapp" label="WhatsApp" color="#25D366" onPress={() => open('https://whatsapp.com/channel/0029Vb8c75l1SWstC9vY7c37')} />
        <Circle icon="paper-plane" label="Telegram" color="#229ED9" onPress={() => open('https://t.me/DARK_DEV_OFC')} />
        <Circle icon="logo-youtube" label="YouTube" color="#FF0000" onPress={() => open('https://youtube.com/@fixo_modz?si=AupMIDRu-wKyswkf')} />
      </View>
      <Logo size={36} />
      <Text style={body}>Lumina: Feel Every Beat</Text>
      <Text style={body}>Developed by Fixo Dev</Text>
    </View>
  );
}
