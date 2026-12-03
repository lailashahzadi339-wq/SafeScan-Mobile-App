
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppTheme } from '@/Context/ThemeContext';

type ScanRecord = {
  id: string;
  type: string;
  status: string;
  date: string;
};

export default function HomeScreen() {
  const router = useRouter();
  const { colors, resolvedTheme } = useAppTheme();

  const isDark = resolvedTheme === 'dark';

  const pageBackground = colors.background;
  const surface = colors.glassCard;
  const surfaceBorder = colors.glassBorder;
  const accent = colors.primary;
  const softAccent = colors.primaryLight;
  const mainText = colors.text;
  const mutedText = colors.secondaryText;

  const [totalScans, setTotalScans] = useState(0);
  const [dangerousScans, setDangerousScans] = useState(0);
  const [suspiciousScans, setSuspiciousScans] = useState(0);
  const [safeScans, setSafeScans] = useState(0);
  const [recentScans, setRecentScans] = useState<ScanRecord[]>([]);

  const styles = StyleSheet.create({
    scrollView: {
      flex: 1,
      backgroundColor: pageBackground,
    },
    container: {
      paddingHorizontal: 22,
      paddingTop: 55,
      paddingBottom: 28,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      marginBottom: 30,
    },
    logo: {
      width: 45,
      height: 45,
      borderRadius: 15,
      backgroundColor: accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoText: {
      color: '#FFFFFF',
      fontSize: 24,
      fontWeight: '800',
    },
    appName: {
      fontSize: 23,
      fontWeight: '800',
      color: mainText,
      letterSpacing: 0.3,
    },
    hero: {
      marginBottom: 29,
    },
    eyebrow: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.6,
      color: accent,
      marginBottom: 12,
    },
    title: {
      fontSize: 30,
      lineHeight: 38,
      fontWeight: '800',
      color: mainText,
      marginBottom: 10,
    },
    subtitle: {
      fontSize: 14,
      lineHeight: 22,
      color: mutedText,
    },
    dashboardHeader: {
      marginBottom: 13,
    },
    sectionTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: mainText,
      marginBottom: 5,
    },
    dashboardSubtitle: {
      fontSize: 12,
      color: mutedText,
    },
    totalCard: {
      backgroundColor: accent,
      borderRadius: 20,
      padding: 20,
      marginBottom: 13,
      borderWidth: 1,
      borderColor: surfaceBorder,
      shadowColor: accent,
      shadowOpacity: isDark ? 0.15 : 0.25,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 5 },
      elevation: 4,
    },
    totalLabel: {
      color: '#FFFFFF',
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.5,
    },
    totalNumber: {
      color: '#FFFFFF',
      fontSize: 37,
      fontWeight: '800',
      marginTop: 6,
    },
    totalDescription: {
      color: '#FFFFFF',
      fontSize: 12,
      marginTop: 3,
      opacity: 0.9,
    },
    statsRow: {
      flexDirection: 'row',
      gap: 9,
      marginBottom: 27,
    },
    statCard: {
      flex: 1,
      backgroundColor: surface,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1,
      borderColor: surfaceBorder,
    },
    statDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginBottom: 9,
    },
    statNumber: {
      fontSize: 22,
      fontWeight: '800',
      color: mainText,
    },
    statLabel: {
      fontSize: 10,
      color: mutedText,
      marginTop: 4,
    },
    recentSection: {
      marginBottom: 26,
    },
    recentHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 13,
    },
    viewAll: {
      color: accent,
      fontSize: 12,
      fontWeight: '800',
    },
    emptyRecent: {
      color: mutedText,
      backgroundColor: surface,
      padding: 17,
      borderRadius: 16,
      fontSize: 12,
      borderWidth: 1,
      borderColor: surfaceBorder,
    },
    recentItem: {
      backgroundColor: surface,
      borderRadius: 15,
      padding: 15,
      marginBottom: 9,
      borderWidth: 1,
      borderColor: surfaceBorder,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    recentInfo: {
      flex: 1,
    },
    recentType: {
      color: mainText,
      fontSize: 14,
      fontWeight: '700',
    },
    recentDate: {
      color: mutedText,
      fontSize: 11,
      marginTop: 4,
    },
    recentStatus: {
      fontSize: 11,
      fontWeight: '800',
      marginLeft: 8,
      textAlign: 'right',
    },
    dangerStatus: {
      color: colors.danger,
    },
    suspiciousStatus: {
      color: colors.warningText,
    },
    safeStatus: {
      color: colors.success,
    },
    card: {
      backgroundColor: surface,
      borderRadius: 20,
      padding: 19,
      marginTop: 14,
      marginBottom: 3,
      borderWidth: 1,
      borderColor: surfaceBorder,
      shadowColor: isDark ? '#000000' : colors.glow,
      shadowOpacity: isDark ? 0.16 : 0.12,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
    iconCircle: {
      width: 46,
      height: 46,
      borderRadius: 15,
      backgroundColor: softAccent,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    cardTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: mainText,
      marginBottom: 6,
    },
    cardDescription: {
      fontSize: 13,
      lineHeight: 20,
      color: mutedText,
      marginBottom: 16,
    },
    primaryButton: {
      backgroundColor: accent,
      paddingVertical: 15,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: accent,
      shadowOpacity: isDark ? 0.12 : 0.22,
      shadowRadius: 8,
      elevation: 2,
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 14,
    },
    tip: {
      backgroundColor: softAccent,
      padding: 17,
      borderRadius: 17,
      marginTop: 19,
      borderWidth: 1,
      borderColor: surfaceBorder,
    },
    tipTitle: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.3,
      color: accent,
      marginBottom: 8,
    },
    tipText: {
      fontSize: 12,
      lineHeight: 19,
      color: mainText,
    },
    footer: {
      fontSize: 9,
      fontWeight: '700',
      letterSpacing: 1.2,
      textAlign: 'center',
      color: mutedText,
      marginTop: 24,
      paddingTop: 12,
    },
  });

  const loadDashboard = useCallback(async () => {
    try {
      const savedHistory = await AsyncStorage.getItem('safescan_history');

      const records: ScanRecord[] = savedHistory
        ? JSON.parse(savedHistory)
        : [];

      setTotalScans(records.length);
      setRecentScans(records.slice(0, 3));

      setDangerousScans(
        records.filter(item => item.status === 'dangerous').length
      );

      setSuspiciousScans(
        records.filter(item => item.status === 'suspicious').length
      );

      setSafeScans(
        records.filter(
          item =>
            item.status === 'no_obvious_threats' ||
            item.status === 'no_known_threats'
        ).length
      );
    } catch (error) {
      console.log('Dashboard loading error:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>S</Text>
        </View>
        <Text style={styles.appName}>SafeScan</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>YOUR DIGITAL SAFETY COMPANION</Text>
        <Text style={styles.title}>
          Stay one step ahead of{'\n'}online scams.
        </Text>
        <Text style={styles.subtitle}>
          Check suspicious messages and links before you trust them.
        </Text>
      </View>

      <View style={styles.dashboardHeader}>
        <Text style={styles.sectionTitle}>Your Dashboard</Text>
        <Text style={styles.dashboardSubtitle}>
          Your security activity at a glance
        </Text>
      </View>

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>TOTAL SCANS</Text>
        <Text style={styles.totalNumber}>{totalScans}</Text>
        <Text style={styles.totalDescription}>
          Scans performed using SafeScan
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={[styles.statDot, { backgroundColor: colors.danger }]} />
          <Text style={styles.statNumber}>{dangerousScans}</Text>
          <Text style={styles.statLabel}>Dangerous</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statDot, { backgroundColor: '#D49A43' }]} />
          <Text style={styles.statNumber}>{suspiciousScans}</Text>
          <Text style={styles.statLabel}>Suspicious</Text>
        </View>

        <View style={styles.statCard}>
          <View style={[styles.statDot, { backgroundColor: colors.success }]} />
          <Text style={styles.statNumber}>{safeScans}</Text>
          <Text style={styles.statLabel}>No Known Threats</Text>
        </View>
      </View>

      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Scan Activity</Text>

          <Pressable onPress={() => router.push('/(tabs)/history')}>
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>

        {recentScans.length === 0 ? (
          <Text style={styles.emptyRecent}>
            No scans yet. Your recent activity will appear here.
          </Text>
        ) : (
          recentScans.map(item => (
            <Pressable
              key={item.id}
              style={styles.recentItem}
              onPress={() =>
                router.push({
                  pathname: '/scan-details',
                  params: {
                    type: item.type,
                    status: item.status,
                    date: item.date,
                  },
                })
              }
            >
              <View style={styles.recentInfo}>
                <Text style={styles.recentType}>
                  {item.type} Scan
                </Text>

                <Text style={styles.recentDate}>
                  {new Date(item.date).toLocaleDateString()}
                </Text>
              </View>

              <Text
                style={[
                  styles.recentStatus,
                  item.status === 'dangerous' && styles.dangerStatus,
                  item.status === 'suspicious' && styles.suspiciousStatus,
                  (item.status === 'no_obvious_threats' ||
                    item.status === 'no_known_threats') &&
                    styles.safeStatus,
                ]}
              >
                {item.status === 'dangerous'
                  ? 'Dangerous'
                  : item.status === 'suspicious'
                    ? 'Suspicious'
                    : item.status === 'no_obvious_threats' ||
                        item.status === 'no_known_threats'
                      ? 'No Known Threats'
                      : 'Unknown'}
              </Text>
            </Pressable>
          ))
        )}
      </View>

      <Text style={styles.sectionTitle}>Start a Security Scan</Text>

      {/* SMS SCANNER */}
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={24}
            color={accent}
          />
        </View>

        <Text style={styles.cardTitle}>Check a suspicious SMS</Text>

        <Text style={styles.cardDescription}>
          Look for phishing signs in a message you received.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/sms-checker')}
        >
          <Text style={styles.primaryButtonText}>Check SMS</Text>
        </Pressable>
      </View>

      {/* LINK SCANNER */}
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="link-outline"
            size={24}
            color={accent}
          />
        </View>

        <Text style={styles.cardTitle}>Check a suspicious link</Text>

        <Text style={styles.cardDescription}>
          Inspect a URL before opening it in your browser.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/link-checker')}
        >
          <Text style={styles.primaryButtonText}>Check Link</Text>
        </Pressable>
      </View>

      {/* QR CODE SCANNER */}
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="qr-code-outline"
            size={24}
            color={accent}
          />
        </View>

        <Text style={styles.cardTitle}>Scan a QR Code</Text>

        <Text style={styles.cardDescription}>
          Scan QR codes and check their contents before trusting them.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/qr-scanner')}
        >
          <Text style={styles.primaryButtonText}>Scan QR Code</Text>
        </Pressable>
      </View>

      <View style={styles.tip}>
        <Text style={styles.tipTitle}>SECURITY TIP</Text>
        <Text style={styles.tipText}>
          Never share your password or OTP through a suspicious message.
        </Text>
      </View>

      <Text style={styles.footer}>
        SAFE SCAN  •  THINK BEFORE YOU CLICK
      </Text>
    </ScrollView>
  );
}
