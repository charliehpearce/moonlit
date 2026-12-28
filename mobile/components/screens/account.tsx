import { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInLeft,
  FadeInRight,
  FadeOut,
} from 'react-native-reanimated';
import { useMotion } from '../../hooks/useMotion';
import { getLocales } from 'expo-localization';
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import CallingCode from '../CallingCode';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  onAuthStateChanged,
  signInWithPhoneNumber,
  signOut,
  type ConfirmationResult,
  type User,
} from '@react-native-firebase/auth';
import { Action, Label, colors, fonts } from '@storybook-app/shared-ui';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Moon } from 'lucide-react-native';
import WelcomeScene from '../WelcomeScene';
import AccountStatus from '../AccountStatus';
import { callingCode, formatPhoneInput, phoneNumber, splitInternational } from '../../lib/phone';
import { auth } from '../../lib/firebase';

const easeOut = Easing.out(Easing.cubic);
const forward = FadeInRight.duration(290).delay(80).easing(easeOut);
const backward = FadeInLeft.duration(260).delay(80).easing(easeOut);
const leave = FadeOut.duration(130);
const revealScene = FadeIn.duration(420);
const hideScene = FadeOut.duration(300);
const revealLabel = FadeIn.duration(190);

const messages: Record<string, string> = {
  'auth/invalid-phone-number': 'Enter your phone number with its country code.',
  'auth/invalid-verification-code': 'That code didn’t match. Please try again.',
  'auth/invalid-verification-id': 'Request a new code and try again.',
  'auth/code-expired': 'That code expired. Request a new one.',
  'auth/session-expired': 'That code expired. Request a new one.',
  'auth/operation-not-allowed': __DEV__
    ? 'Check that Firebase Phone is enabled and the SMS region policy allows this country.'
    : 'SMS sign-in is unavailable for this number.',
  'auth/billing-not-enabled': 'SMS sign-in is currently unavailable.',
  'auth/quota-exceeded': 'Text messages are unavailable right now. Please try later.',
  'auth/network-request-failed': 'Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
};

export default function Account() {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [prefix, setPrefix] = useState<string>(() => callingCode(getLocales()[0].regionCode));
  const [phone, setPhone] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [digits, setDigits] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { reduced } = useMotion();
  const [started, setStarted] = useState(false);
  const [returning, setReturning] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function submit(resend = false) {
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      if (user) {
        await signOut(auth);
      } else if (confirmation && !resend) {
        if (digits.length !== 6) return setError('Enter the six-digit code.');
        await confirmation.confirm(digits);
      } else {
        const number = phoneNumber(prefix, phone);
        if (!number) return setError('Check your country code and phone number.');
        if (cooldown && number === sentTo) {
          return setError(`Please wait ${cooldown}s before requesting another code.`);
        }
        const result = await signInWithPhoneNumber(auth, number);
        if (!resend) Keyboard.dismiss();
        setSentTo(number);
        setConfirmation(result);
        setDigits('');
        setCooldown(60);
      }
    } catch (cause) {
      const code =
        cause instanceof Error && 'code' in cause && typeof cause.code === 'string'
          ? cause.code
          : 'unknown';
      console.warn('Authentication failed', code);
      setError(messages[code] ?? 'Unable to continue. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <AccountStatus key={user.uid} user={user}>
        {!!error && (
          <Text accessibilityRole="alert" className="text-danger">
            {error}
          </Text>
        )}
        <Action
          label={busy ? 'Please wait…' : 'Sign out'}
          onPress={() => submit()}
          disabled={busy}
        />
      </AccountStatus>
    );
  }

  function back() {
    Keyboard.dismiss();
    setReturning(true);
    if (confirmation) {
      setConfirmation(null);
      setDigits('');
      setFocused(false);
    } else setStarted(false);
    setError('');
  }
  const step = !started ? 'welcome' : confirmation ? 'code' : 'phone';
  const enter = returning && !confirmation ? backward : forward;
  const titleSize = Math.min(width * 0.104, 44);
  const button = !started
    ? 'Get started'
    : busy
      ? 'Please wait…'
      : confirmation
        ? 'Continue'
        : 'Send code';
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.paper }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      {!started && (
        <Animated.View
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          entering={reduced ? undefined : revealScene}
          exiting={reduced ? undefined : hideScene}
        >
          <WelcomeScene />
        </Animated.View>
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 10,
          paddingBottom: insets.bottom + (height < 700 ? 16 : 40),
          paddingHorizontal: Math.max(insets.left + 16, width * 0.06),
          maxWidth: 600,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <Animated.View
          key={step}
          style={{ flexGrow: 1 }}
          entering={reduced ? undefined : enter}
          exiting={reduced ? undefined : leave}
        >
          {!started ? (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  marginLeft: 12,
                  marginTop: 10,
                }}
              >
                <Moon fill={colors.cream} color={colors.cream} size={22} />
                <Label face="book" size={24}>
                  moonlit
                </Label>
              </View>
              <View style={{ flex: 1, minHeight: 65 }} />
              <Label
                face="book"
                size={titleSize * 1.12}
                style={{
                  lineHeight: titleSize * 1.2,
                  marginLeft: 10,
                  marginBottom: Math.min(height * 0.06, 56),
                }}
              >
                {'Welcome to\nMoonlit.'}
              </Label>
            </>
          ) : (
            <>
              <Pressable
                onPress={back}
                disabled={busy}
                accessibilityLabel={confirmation ? 'Change number' : 'Back'}
                accessibilityRole="button"
                style={{ width: 44, height: 44, justifyContent: 'center', marginLeft: -8 }}
              >
                <ChevronLeft size={29} strokeWidth={1.6} color={colors.cream} />
              </Pressable>
              <Label
                face="book"
                size={titleSize}
                style={{ marginTop: 30, lineHeight: titleSize * 1.1 }}
              >
                {confirmation ? 'Enter your code' : 'Your phone\nnumber'}
              </Label>
              <Label size={17} color={colors.pale} style={{ marginTop: 16, marginBottom: 36 }}>
                {confirmation
                  ? `We sent a code to ${parsePhoneNumberFromString(sentTo)?.formatInternational() ?? sentTo}.`
                  : 'We’ll text you a verification code.'}
              </Label>
              {confirmation ? (
                <>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    {Array.from({ length: 6 }, (_, i) => (
                      <View
                        key={i}
                        accessible={false}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={{
                          flex: 1,
                          alignItems: 'center',
                          borderBottomWidth: 2,
                          borderColor: focused && digits.length === i ? colors.cream : colors.muted,
                          paddingVertical: 6,
                        }}
                      >
                        <Label size={28}>
                          {digits[i] || (focused && digits.length === i ? '│' : ' ')}
                        </Label>
                      </View>
                    ))}
                    <TextInput
                      testID="code"
                      accessibilityLabel="Verification code"
                      keyboardType="number-pad"
                      keyboardAppearance="dark"
                      autoComplete="one-time-code"
                      value={digits}
                      onChangeText={(text) => {
                        setDigits(text.replace(/\D/g, '').slice(0, 6));
                        setError('');
                      }}
                      editable={!busy}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      caretHidden
                      selection={{ start: digits.length, end: digits.length }}
                      style={[StyleSheet.absoluteFill, { color: colors.clear, fontSize: 24 }]}
                    />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy || cooldown > 0}
                    style={{ paddingVertical: 16, alignSelf: 'flex-start', marginTop: 22 }}
                    onPress={() => submit(true)}
                  >
                    <Label
                      color={cooldown ? colors.muted : colors.cream}
                      size={15}
                      style={{ textDecorationLine: 'underline' }}
                    >
                      {cooldown ? `Resend in ${cooldown}s` : 'Resend code'}
                    </Label>
                  </Pressable>
                </>
              ) : (
                <View style={styles.field}>
                  <CallingCode
                    value={prefix}
                    disabled={busy}
                    onSelect={(code) => {
                      setPrefix(code);
                      setError('');
                    }}
                  />
                  <View style={{ width: 1, height: 29, backgroundColor: colors.line }} />
                  <TextInput
                    testID="phone"
                    accessibilityLabel="Phone number"
                    style={styles.input}
                    placeholder="Mobile number"
                    placeholderTextColor={colors.muted}
                    keyboardType="phone-pad"
                    keyboardAppearance="dark"
                    autoComplete="tel"
                    value={formatPhoneInput(prefix, phone)}
                    onChangeText={(text) => {
                      const full = splitInternational(text);
                      if (full) setPrefix(full.prefix);
                      setPhone(full?.phone ?? text);
                      setError('');
                    }}
                    editable={!busy}
                  />
                </View>
              )}
              {!!error && (
                <Label accessibilityRole="alert" color={colors.danger} style={{ marginTop: 14 }}>
                  {error}
                </Label>
              )}
              <View style={{ flex: 1, minHeight: 22 }} />
              {!confirmation && (
                <Label color={colors.muted} size={14} style={{ marginBottom: 26, lineHeight: 20 }}>
                  By continuing, you agree to a verification text and to Google storing your number
                  to prevent abuse. Message and data rates may apply.
                </Label>
              )}
            </>
          )}
        </Animated.View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={button}
          disabled={busy}
          onPress={() => {
            if (started) return submit();
            setReturning(false);
            setStarted(true);
          }}
          style={({ pressed }) => ({ opacity: pressed || busy ? 0.78 : 1 })}
        >
          <LinearGradient
            colors={[colors.button, '#C9C1B0']}
            style={{
              borderRadius: 14,
              minHeight: 56,
              padding: 12,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Animated.View key={step} entering={reduced ? undefined : revealLabel}>
              <Label face="bold" size={20} color={colors.night}>
                {button}
              </Label>
            </Animated.View>
          </LinearGradient>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#677183',
    borderRadius: 14,
    minHeight: 56,
  },
  input: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 18,
    color: colors.cream,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
});
