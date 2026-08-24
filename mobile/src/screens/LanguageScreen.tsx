import { Alert, I18nManager, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import i18n, { LANGUAGES, isRTLLanguage, type LanguageCode } from '../i18n';
import { setLanguage } from '../storage/settings';
import { colors, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Language'>;

// Shown in every supported language at once, since we don't yet know which
// one the person reading it understands.
const PROMPTS: Record<LanguageCode, string> = {
  en: 'Choose your language',
  fa: 'زبان خود را انتخاب کنید',
  ar: 'اختر لغتك',
  nl: 'Kies je taal',
  fr: 'Choisissez votre langue',
};

// Short universal code shown in each option's badge — avoids leaning on
// country flags, which don't map cleanly onto languages spoken across many
// countries (Arabic, Farsi, French).
const CODES: Record<LanguageCode, string> = {
  en: 'EN',
  fa: 'FA',
  ar: 'AR',
  nl: 'NL',
  fr: 'FR',
};

const BADGE_COLORS: Record<LanguageCode, string> = {
  en: '#6C5CE7',
  fa: '#E0951A',
  ar: '#2ECC71',
  nl: '#F5A623',
  fr: '#3B82F6',
};

export default function LanguageScreen({ navigation }: Props) {
  const handleSelect = async (code: LanguageCode) => {
    const wasRTL = Boolean(I18nManager.isRTL);
    const willBeRTL = isRTLLanguage(code);

    await setLanguage(code);
    await i18n.changeLanguage(code);

    if (wasRTL !== willBeRTL) {
      I18nManager.allowRTL(willBeRTL);
      I18nManager.forceRTL(willBeRTL);
      Alert.alert(
        i18n.t('common.ok'),
        i18n.t('language.restartRequired'),
        [{ text: i18n.t('common.ok'), onPress: () => navigation.reset({ index: 0, routes: [{ name: 'Login' }] }) }],
      );
      return;
    }

    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.emblem}>
          <Text style={styles.emblemGlyph}>✂️</Text>
        </View>
        <Text style={styles.brand}>Tailor Shop</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.promptCard}>
          {Object.entries(PROMPTS).map(([code, prompt], index) => (
            <Text
              key={code}
              style={[styles.prompt, index === 0 && styles.promptFirst]}
            >
              {prompt}
            </Text>
          ))}
        </View>

        <View style={styles.optionList}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={styles.option}
              activeOpacity={0.7}
              onPress={() => handleSelect(lang.code)}
            >
              <View style={[styles.badge, { backgroundColor: BADGE_COLORS[lang.code] }]}>
                <Text style={styles.badgeText}>{CODES[lang.code]}</Text>
              </View>
              <Text style={styles.optionText}>{lang.nativeName}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingTop: spacing.xl + spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  emblem: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  emblemGlyph: {
    fontSize: 30,
  },
  brand: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  promptCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginTop: -spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  prompt: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  promptFirst: {
    borderTopWidth: 0,
    color: colors.text,
    fontWeight: '600',
  },
  optionList: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  optionText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
    marginLeft: spacing.sm,
  },
});
