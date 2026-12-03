import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LogoMark from '../LogoMark';
import { colors, fonts, spacing, useThemePalette } from '../theme';
import { Button } from '../ui';

/**
 * The first choice on a device with no vault yet -- no app here is
 * privileged as "the first device" the way the extension used to be by
 * accident of build order. Every client offers the same two entry points;
 * see MULTI-TENANCY.md's "symmetric client enrollment."
 */
export default function GetStartedScreen(props: {
  onJoin: () => void;
  onCreate: () => void;
  onCreateLocal: () => void;
  onRestore: () => void;
}) {
  const palette = useThemePalette();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <LogoMark variant="primary" size={42} color={palette.ink} stateColor={palette.sage} />
          <Text style={[styles.wordmark, { color: palette.ink }]}>Vaultiq</Text>
        </View>
        <View style={styles.intro}>
          <Text style={[styles.title, { color: palette.ink }]}>Your vault, your way</Text>
          <Text style={[styles.body, { color: palette.ink }]}>Keep your private information close. Join an existing vault or create your own.</Text>
        </View>
      </View>
      <View style={styles.footer}>
        <Button title="Join with invite" onPress={props.onJoin} />
        <Button title="Create a vault" variant="outline" onPress={props.onCreate} />
        <Button title="Create a local vault" variant="text" onPress={props.onCreateLocal} />
        <Button title="Restore a backup" variant="text" onPress={props.onRestore} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 4,
  },
  wordmark: {
    fontFamily: fonts.semiCondensedBold,
    fontSize: 20,
    color: colors.ink,
  },
  intro: {
    gap: spacing.sm + 4,
  },
  title: {
    fontFamily: fonts.condensedSemiBold,
    fontSize: 38,
    lineHeight: 42,
    color: colors.ink,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 22,
    color: colors.ink,
    maxWidth: 320,
  },
  footer: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
});
