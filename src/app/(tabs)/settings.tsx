
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemeMode, useAppTheme } from '@/Context/ThemeContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { mode, colors, setTheme } = useAppTheme();

  const isDark = mode === 'dark';

  const surface = isDark ? '#18243B' : colors.glassCard;
  const surfaceBorder = isDark
    ? 'rgba(155, 173, 220, 0.18)'
    : colors.glassBorder;

  async function clearScanHistory() {
    Alert.alert(
      'Clear Scan History',
      'Are you sure you want to delete all your saved scan records?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear History',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('safescan_history');
              Alert.alert(
                'History Cleared',
                'Your saved scan history has been deleted.'
              );
            } catch (error) {
              Alert.alert(
                'Error',
                'Could not clear your scan history. Please try again.'
              );
            }
          },
        },
      ]
    );
  }

  function showPrivacyInfo() {
    Alert.alert(
      'Your Privacy',
      'SafeScan does not automatically read your SMS inbox. Only SMS messages you manually submit are sent to the backend for analysis. Extracted links are checked using Google Safe Browsing.'
    );
  }

  function showDataSharingInfo() {
    Alert.alert(
      'Data Sharing',
      'When you submit an SMS, its text is sent to the SafeScan backend for analysis. Links extracted from messages, and links submitted in the Link Checker, are checked using Google Safe Browsing. Do not submit private or sensitive information.'
    );
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 22,
      paddingTop: 65,
      paddingBottom: 22,
    },
    eyebrow: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: 'bold',
      letterSpacing: 2,
    },
    heading: {
      color: colors.text,
      fontSize: 30,
      fontWeight: 'bold',
      marginTop: 8,
    },
    subtitle: {
      color: colors.secondaryText,
      fontSize: 14,
      lineHeight: 21,
      marginTop: 8,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: 'bold',
      marginHorizontal: 22,
      marginTop: 20,
      marginBottom: 12,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: surface,
      marginHorizontal: 20,
      marginBottom: 12,
      padding: 16,
      borderRadius: 17,
      borderWidth: 1,
      borderColor: surfaceBorder,
    },
    cardContent: {
      flex: 1,
    },
    cardTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: 'bold',
      marginBottom: 6,
    },
    description: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 19,
    },
    icon: {
      fontSize: 23,
      marginRight: 13,
    },
    arrow: {
      color: colors.primary,
      fontSize: 27,
      marginLeft: 8,
    },
    version: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: 'bold',
      marginTop: 10,
    },
    warningBox: {
      backgroundColor: colors.warningBackground,
      marginHorizontal: 20,
      marginTop: 10,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: surfaceBorder,
    },
    warningTitle: {
      color: colors.warningText,
      fontSize: 14,
      fontWeight: 'bold',
      marginBottom: 6,
    },
    warningText: {
      color: colors.warningText,
      fontSize: 12,
      lineHeight: 19,
    },
    footer: {
      textAlign: 'center',
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 25,
      marginBottom: 35,
    },
    themeOption: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: surfaceBorder,
      backgroundColor: colors.inputBackground,
    },
    selectedTheme: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    themeOptionText: {
      color: colors.secondaryText,
      fontSize: 12,
      fontWeight: '600',
      marginTop: 6,
    },
    selectedThemeText: {
      color: colors.primary,
      fontWeight: 'bold',
    },
  });

  const themeOptions: {
    label: string;
    icon: string;
    value: ThemeMode;
  }[] = [
    { label: 'Light', icon: '☀️', value: 'light' },
    { label: 'Dark', icon: '🌙', value: 'dark' },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 20 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SAFESCAN</Text>
        <Text style={styles.heading}>Settings</Text>
        <Text style={styles.subtitle}>
          Manage your privacy and learn about your digital safety.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Appearance</Text>

      <View style={styles.card}>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Choose Theme</Text>
          <Text style={styles.description}>
            Select how SafeScan should look on your device.
          </Text>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            {themeOptions.map(option => {
              const selected = mode === option.value;

              return (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.themeOption,
                    selected && styles.selectedTheme,
                  ]}
                  onPress={() => setTheme(option.value)}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 20 }}>{option.icon}</Text>
                  <Text
                    style={[
                      styles.themeOptionText,
                      selected && styles.selectedThemeText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Privacy & Security</Text>

      <TouchableOpacity
        style={styles.card}
        onPress={showPrivacyInfo}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>🔒</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Your Privacy</Text>
          <Text style={styles.description}>
            Tap to learn how SafeScan handles your information.
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push('/privacy-policy')}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>📄</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Privacy Policy</Text>
          <Text style={styles.description}>
            Read the complete SafeScan privacy policy.
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        onPress={showDataSharingInfo}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>📤</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Data Sharing</Text>
          <Text style={styles.description}>
            Learn what information is sent for scan analysis.
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.icon}>🛡️</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Security Checks</Text>
          <Text style={styles.description}>
            Links are checked against Google Safe Browsing.
            No known threats does not guarantee a link is safe.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Manage Your Data</Text>

      <TouchableOpacity
        style={styles.card}
        onPress={clearScanHistory}
        activeOpacity={0.7}
      >
        <Text style={styles.icon}>🗑️</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Clear Scan History</Text>
          <Text style={styles.description}>
            Delete all saved SMS and Link scan records from this device.
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>About SafeScan</Text>

      <View style={styles.card}>
        <Text style={styles.icon}>📱</Text>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Application</Text>
          <Text style={styles.description}>
            SafeScan is a digital safety companion designed to help
            identify suspicious SMS messages and potentially harmful links.
          </Text>
          <Text style={styles.version}>Version 1.0</Text>
        </View>
      </View>

      <View style={styles.warningBox}>
        <Text style={styles.warningTitle}>Important Reminder</Text>
        <Text style={styles.warningText}>
          Always stay alert. No automated security checker can detect
          every scam or guarantee complete protection.
        </Text>
      </View>

      <Text style={styles.footer}>
        SafeScan — Your Digital Safety Companion
      </Text>
    </ScrollView>
  );
}
