import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import Icon from '../icons';
import LogoMark from '../LogoMark';
import { colors, fonts, spacing, useThemePalette } from '../theme';
import { Button, SecretField } from '../ui';

export default function UnlockScreen(props: {
  busy: boolean;
  error: string | null;
  biometricEnabled: boolean;
  deviceName: string | null;
  onSubmit: (password: string) => void;
  onBiometric: () => void;
}) {
  const [password, setPassword] = useState('');
  const palette = useThemePalette();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      {props.error !== null && (
        <View style={[styles.errorBanner, { backgroundColor: palette.surface, borderLeftColor: palette.rust }]}>
          <Icon name="alertTriangle" size={16} color={palette.rust} />
          <Text style={[styles.errorBannerText, { color: palette.rust }]}>Unable to unlock vault</Text>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <LogoMark variant="locked" size={44} color={palette.ink} stateColor={palette.sage} />
          <View style={styles.brandText}>
            <Text style={[styles.brandTitle, { color: palette.ink }]}>Vaultiq</Text>
          </View>
        </View>
        <View style={styles.intro}>
          <Text style={[styles.unlockTitle, { color: palette.ink }]}>Unlock your vault</Text>
          <Text style={[styles.brandSubtitle, { color: palette.ink }]} numberOfLines={1}>{props.deviceName ?? 'This device'}</Text>
        </View>
        <SecretField label="Master password" value={password} onChangeText={setPassword} />
        <Button title={props.busy ? 'Unlocking…' : 'Unlock vault'} disabled={props.busy} onPress={() => props.onSubmit(password)} />
        {props.biometricEnabled && (
          <Button title="Use fingerprint" variant="outline" disabled={props.busy} onPress={props.onBiometric} />
        )}
        <View style={[styles.infoBox, { backgroundColor: palette.surface, borderLeftColor: palette.sage }]}>
          <Icon name="info" size={17} color={palette.ink} />
          <Text style={[styles.infoBoxText, { color: palette.ink }]}>Zero-knowledge vault — no password recovery is possible.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
    marginBottom: spacing.lg,
  },
  brandText: {
    gap: 4,
  },
  intro: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  unlockTitle: {
    fontFamily: fonts.condensedSemiBold,
    fontSize: 34,
    lineHeight: 38,
    color: colors.ink,
  },
  brandTitle: {
    fontFamily: fonts.semiCondensedBold,
    fontSize: 20,
    color: colors.ink,
  },
  brandSubtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.ink,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.rust,
  },
  errorBannerText: {
    fontFamily: fonts.semiCondensedSemiBold,
    color: colors.rust,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 3,
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.sage,
    padding: 14,
    marginTop: spacing.sm,
  },
  infoBoxText: {
    flex: 1,
    fontFamily: fonts.body,
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
  },
});
