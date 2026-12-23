import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { LogoMark } from './SplashScreen';

export default function LoginScreen() {
  const { signIn, signUp, reset, continueAsGuest } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (action, done = '') => {
    setBusy(true);
    setMessage('');
    try {
      await action();
      setMessage(done);
    } catch (e) {
      setMessage(e.code ? e.code.replace('auth/', '').replace(/-/g, ' ') : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const link = (label, onPress) => (
    <Pressable onPress={onPress} disabled={busy} style={s.link}>
      <Text style={s.linkText}>{label}</Text>
    </Pressable>
  );

  return (
    <LinearGradient colors={['#07060F', '#1A0F33']} style={s.fill}>
      <KeyboardAvoidingView behavior="padding" style={s.body}>
        <LogoMark size={80} />
        <TextInput style={s.input} placeholder="Email" placeholderTextColor="#8E88AD" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Password" placeholderTextColor="#8E88AD" secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable style={s.button} disabled={busy} onPress={() => run(() => signIn(email.trim(), password))}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>Sign In</Text>}
        </Pressable>
        {link('Sign Up', () => run(() => signUp(email.trim(), password)))}
        {link('Forgot Password', () => run(() => reset(email.trim()), 'Password reset email sent'))}
        {link('Continue as Guest', continueAsGuest)}
        <Text style={s.message}>{message}</Text>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  input: { alignSelf: 'stretch', color: '#fff', backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderRadius: 16, padding: 16, marginTop: 14 },
  button: { alignSelf: 'stretch', backgroundColor: '#8B5CF6', borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: '700' },
  link: { padding: 10 },
  linkText: { color: '#C4B5FD' },
  message: { color: '#FCA5A5', minHeight: 20 },
});
