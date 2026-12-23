import React, { useState } from 'react';
import { ScrollView, Share, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Circle, SITE, open, row } from '../components/Social';
import { Tap, Logo, head, body, glass } from '../components/ui';

const TEXT = `Check out Lumina: Feel Every Beat! Download free: ${SITE} (Developed by Fixo Dev)`;
const t = encodeURIComponent(TEXT), u = encodeURIComponent(SITE);

export default function ShareScreen() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await Clipboard.setStringAsync(SITE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const options = [
    ['link', 'Copy Link', '#7c3aed', copy],
    ['logo-whatsapp', 'WhatsApp', '#25D366', () => open(`https://wa.me/?text=${t}`)],
    ['paper-plane', 'Telegram', '#229ED9', () => open(`https://t.me/share/url?url=${u}&text=${t}`)],
    ['chatbubble', 'SMS', '#0d9488', () => open(`sms:?body=${t}`)],
    ['mail', 'Email', '#ea580c', () => open(`mailto:?subject=Lumina&body=${t}`)],
    ['logo-facebook', 'Facebook', '#1877F2', () => open(`https://www.facebook.com/sharer/sharer.php?u=${u}`)],
    [null, 'X', '#334155', () => open(`https://twitter.com/intent/tweet?text=${t}`)],
    ['ellipsis-horizontal', 'More', '#db2777', () => Share.share({ message: TEXT })],
  ];
  return (
    <ScrollView contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
      <Logo size={96} />
      <View style={[glass, { alignSelf: 'stretch', padding: 18, borderRadius: 20, marginVertical: 20, alignItems: 'center' }]}>
        <Text style={body}>{SITE}</Text>
        <Tap onPress={() => open(SITE)} style={{ marginTop: 12, backgroundColor: '#7c3aed', padding: 12, borderRadius: 14 }}><Text style={head}>Download App</Text></Tap>
      </View>
      <View style={row}>{options.map(([icon, label, color, go]) => <Circle key={label} icon={icon} label={label} color={color} onPress={go} />)}</View>
      {copied && <Text style={[body, { color: '#5eead4' }]}>Link copied!</Text>}
    </ScrollView>
  );
}
