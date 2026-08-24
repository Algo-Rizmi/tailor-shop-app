import { useEffect, useState } from 'react';
import { ActivityIndicator, I18nManager, TouchableOpacity, Text, View } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';

import i18n, { isRTLLanguage } from './src/i18n';
import LanguageScreen from './src/screens/LanguageScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignUpScreen from './src/screens/SignUpScreen';
import ReceiptListScreen from './src/screens/ReceiptListScreen';
import NewReceiptScreen from './src/screens/NewReceiptScreen';
import ReceiptDetailScreen from './src/screens/ReceiptDetailScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import type { RootStackParamList } from './src/types/navigation';
import { getLanguage, isLoggedIn } from './src/storage/settings';
import { setUnauthorizedHandler } from './src/api/client';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
  const { t } = useTranslation();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    (async () => {
      const savedLanguage = await getLanguage();
      if (savedLanguage) {
        await i18n.changeLanguage(savedLanguage);
        // Idempotent on normal boots — only actually changes anything (and
        // needs a restart) the moment a user switches to/from an RTL language,
        // which LanguageScreen already handles with its own prompt.
        const rtl = isRTLLanguage(savedLanguage);
        I18nManager.allowRTL(rtl);
        I18nManager.forceRTL(rtl);
      }

      const loggedIn = await isLoggedIn();
      setInitialRoute(!savedLanguage ? 'Language' : loggedIn ? 'ReceiptList' : 'Login');
    })();

    setUnauthorizedHandler(() => {
      if (navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
      }
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="auto" />
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerTintColor: colors.primary }}>
        <Stack.Screen name="Language" component={LanguageScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: t('login.title'), headerShown: false }} />
        <Stack.Screen name="SignUp" component={SignUpScreen} options={{ title: t('signUp.title') }} />
        <Stack.Screen
          name="ReceiptList"
          component={ReceiptListScreen}
          options={({ navigation }) => ({
            title: t('receiptList.title'),
            headerBackVisible: false,
            headerRight: () => (
              <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
                <Text style={{ color: colors.primary, fontSize: 15 }}>{t('receiptList.settings')}</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen name="NewReceipt" component={NewReceiptScreen} options={{ title: t('newReceipt.title') }} />
        <Stack.Screen name="ReceiptDetail" component={ReceiptDetailScreen} options={{ title: t('receiptList.title') }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: t('receiptList.settings') }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
