import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { getApiBaseUrl, getShopName, logOut, setApiBaseUrl } from '../storage/settings';
import { getCurrentVolume, listVolumes, startVolume, testConnection } from '../api/client';
import type { Volume } from '../types/receipt';
import { colors, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString();
}

export default function SettingsScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [shopName, setShopNameDisplay] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [savingConnection, setSavingConnection] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [currentVolume, setCurrentVolume] = useState<Volume | null>(null);
  const [volumeHistory, setVolumeHistory] = useState<Volume[]>([]);
  const [loadingVolumes, setLoadingVolumes] = useState(true);

  const [newStartingNumber, setNewStartingNumber] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [startingVolume, setStartingVolume] = useState(false);

  const loadAccount = useCallback(async () => {
    setShopNameDisplay((await getShopName()) ?? '');
    setBaseUrl(await getApiBaseUrl());
  }, []);

  const loadVolumes = useCallback(async () => {
    setLoadingVolumes(true);
    try {
      const [current, history] = await Promise.all([getCurrentVolume(), listVolumes()]);
      setCurrentVolume(current);
      setVolumeHistory(history);
    } catch {
      // silently keep previous state; user can pull to refresh via screen focus
    } finally {
      setLoadingVolumes(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAccount();
      loadVolumes();
    }, [loadAccount, loadVolumes]),
  );

  const handleLogOut = () => {
    Alert.alert(t('settings.logOutConfirmTitle'), t('settings.logOutConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('settings.logOut'),
        style: 'destructive',
        onPress: async () => {
          await logOut();
          navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const handleSaveConnection = async () => {
    const trimmedUrl = baseUrl.trim();
    if (!trimmedUrl) {
      Alert.alert(t('login.missingInfoTitle'), t('settings.missingServerAddress'));
      return;
    }

    setSavingConnection(true);
    try {
      const reachable = await testConnection(trimmedUrl);
      await setApiBaseUrl(trimmedUrl);
      Alert.alert(t('common.done'), reachable ? t('settings.connectionSaved') : t('settings.connectionSavedUnreachable'));
    } finally {
      setSavingConnection(false);
    }
  };

  const handleStartNewChapter = async () => {
    const value = Number(newStartingNumber.trim());
    if (!newStartingNumber.trim() || Number.isNaN(value) || value < 0) {
      Alert.alert(t('newReceipt.invalidNumberTitle'), t('newReceipt.invalidNumberMessage'));
      return;
    }

    const warning = currentVolume ? t('settings.closeWarning', { label: currentVolume.label }) : '';

    Alert.alert(
      t('settings.startNewChapterConfirmTitle'),
      t('settings.startNewChapterConfirmMessage', { warning, number: String(value).padStart(5, '0') }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.start'),
          onPress: async () => {
            setStartingVolume(true);
            try {
              await startVolume({ startingNumber: value, label: newLabel.trim() || null });
              setNewStartingNumber('');
              setNewLabel('');
              await loadVolumes();
              Alert.alert(t('common.done'), t('settings.newVolumeStarted', { number: String(value).padStart(5, '0') }));
            } catch {
              Alert.alert(t('common.error'), t('settings.couldNotStartNewVolume'));
            } finally {
              setStartingVolume(false);
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionTitle}>{t('settings.account')}</Text>
      <View style={styles.accountCard}>
        <Text style={styles.accountShopName}>{shopName || t('settings.yourShop')}</Text>
      </View>
      <TouchableOpacity style={[styles.button, styles.logOutButton]} onPress={handleLogOut}>
        <Text style={styles.logOutButtonText}>{t('settings.logOut')}</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>{t('settings.currentVolume')}</Text>
      {loadingVolumes ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: spacing.md }} />
      ) : currentVolume ? (
        <View style={styles.currentVolumeCard}>
          <Text style={styles.currentVolumeLabel}>{currentVolume.label}</Text>
          <Text style={styles.currentVolumeDetail}>
            {t('settings.startedAt', {
              number: String(currentVolume.startingNumber).padStart(5, '0'),
              date: formatDate(currentVolume.createdAt),
            })}
          </Text>
          <Text style={styles.currentVolumeDetail}>
            {t('settings.nextReceipt', { number: String(currentVolume.nextNumber).padStart(5, '0') })}
          </Text>
        </View>
      ) : (
        <Text style={styles.subtitle}>{t('settings.noVolumeYet')}</Text>
      )}

      <Text style={[styles.sectionTitle, { marginTop: spacing.lg }]}>{t('settings.startNewChapter')}</Text>
      <Text style={styles.subtitle}>{t('settings.startNewChapterSubtitle')}</Text>
      <Text style={styles.label}>{t('newReceipt.startingNumber')}</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        placeholder={t('newReceipt.startingNumberPlaceholder')}
        placeholderTextColor={colors.textMuted}
        value={newStartingNumber}
        onChangeText={setNewStartingNumber}
      />
      <Text style={styles.label}>{t('newReceipt.volumeNameOptional')}</Text>
      <TextInput
        style={styles.input}
        placeholder={t('newReceipt.volumeNamePlaceholder')}
        placeholderTextColor={colors.textMuted}
        value={newLabel}
        onChangeText={setNewLabel}
      />
      <TouchableOpacity
        style={[styles.button, styles.accentButton]}
        onPress={handleStartNewChapter}
        disabled={startingVolume}
      >
        {startingVolume ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('settings.startNewChapter')}</Text>}
      </TouchableOpacity>

      {volumeHistory.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>{t('settings.volumeHistory')}</Text>
          {volumeHistory.map((v) => (
            <View key={v.id} style={styles.historyRow}>
              <View style={[styles.historyDot, v.isActive && styles.historyDotActive]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.historyLabel}>{v.label}</Text>
                <Text style={styles.historyDetail}>
                  {t('settings.started', { number: String(v.startingNumber).padStart(5, '0'), date: formatDate(v.createdAt) })}
                  {v.closedAt ? t('settings.closed', { date: formatDate(v.closedAt) }) : t('settings.active')}
                </Text>
              </View>
            </View>
          ))}
        </>
      )}

      <TouchableOpacity
        style={styles.advancedToggle}
        onPress={() => setShowAdvanced((s) => !s)}
      >
        <Text style={styles.advancedToggleText}>
          {showAdvanced ? t('settings.hideAdvanced') : t('settings.showAdvanced')}
        </Text>
      </TouchableOpacity>
      {showAdvanced && (
        <View style={{ marginTop: spacing.sm }}>
          <Text style={styles.label}>{t('settings.serverAddress')}</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={baseUrl}
            onChangeText={setBaseUrl}
          />
          <TouchableOpacity style={styles.button} onPress={handleSaveConnection} disabled={savingConnection}>
            {savingConnection ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('common.save')}</Text>}
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  accentButton: {
    backgroundColor: colors.accent,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  accountCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
  },
  accountShopName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  logOutButton: {
    backgroundColor: colors.danger,
  },
  logOutButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  currentVolumeCard: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: 12,
    padding: spacing.md,
  },
  currentVolumeLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  currentVolumeDetail: {
    fontSize: 13,
    color: colors.textMuted,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs,
  },
  historyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    marginTop: 5,
    marginRight: spacing.sm,
  },
  historyDotActive: {
    backgroundColor: colors.success,
  },
  historyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  historyDetail: {
    fontSize: 12,
    color: colors.textMuted,
  },
  advancedToggle: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
  advancedToggleText: {
    color: colors.textMuted,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
});
