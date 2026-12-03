
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppTheme } from '@/Context/ThemeContext';

type ForensicIndicator = {
  title: string;
  description: string;
  severity: string;
  points: number;
  source: string;
};

type ForensicsReport = {
  riskScore: number;
  riskLevel: string;
  indicators: ForensicIndicator[];
  recommendations: string[];
  explanation: string;
};

export default function LinkCheckerScreen() {
  const router = useRouter();
  const { colors, resolvedTheme } = useAppTheme();

  const isDark = resolvedTheme === 'dark';

  const [url, setUrl] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [forensics, setForensics] = useState<ForensicsReport | null>(null);

  async function saveScanToHistory(
    status: string,
    report: ForensicsReport | null
  ) {
    try {
      const savedHistory = await AsyncStorage.getItem('safescan_history');
      const history = savedHistory ? JSON.parse(savedHistory) : [];

      const newRecord = {
        id: Date.now().toString(),
        type: 'Link',
        status: status,
        date: new Date().toISOString(),
        forensics: report,
      };

      const updatedHistory = [newRecord, ...history].slice(0, 50);

      await AsyncStorage.setItem(
        'safescan_history',
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.warn('Could not save Link scan history:', error);
    }
  }

  async function handleAnalyze() {
    Keyboard.dismiss();
    setResult('');
    setForensics(null);

    const cleanedUrl = url.trim();

    if (cleanedUrl.length === 0) {
      Alert.alert('Link required', 'Please paste a URL first.');
      return;
    }

    if (cleanedUrl.length > 2048) {
      Alert.alert('Invalid link', 'The URL is too long.');
      return;
    }

    try {
      const parsedUrl = new URL(cleanedUrl);

      if (
        !['http:', 'https:'].includes(parsedUrl.protocol) ||
        !parsedUrl.hostname.includes('.') ||
        parsedUrl.hostname.startsWith('.') ||
        parsedUrl.hostname.endsWith('.')
      ) {
        throw new Error('Invalid URL');
      }
    } catch {
      Alert.alert(
        'Invalid link',
        'Please enter a valid HTTP or HTTPS URL.'
      );
      return;
    }

    setLoading(true);
    setResult('Checking link with SafeScan security service...');

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000);

    try {
      const response = await fetch(
        'https://safescan-backend.safescanproject.workers.dev/analyze-link',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: cleanedUrl,
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to analyze link.');
      }

      if (data.status === 'dangerous') {
        const threatNames = (data.threats || [])
          .flatMap((threat: { threatTypes?: string[] }) =>
            threat.threatTypes || []
          )
          .join(', ');

        setResult(
          `⚠️ DANGEROUS LINK DETECTED\n\n${data.message}\n\nThreat type: ${threatNames || 'Unknown threat'}\n\nDo not open this link.`
        );
      } else if (data.status === 'no_known_threats') {
        setResult(
          `✓ NO KNOWN THREATS DETECTED\n\n${data.message}\n\nAlways remain careful before opening links.`
        );
      } else {
        setResult('The security service returned an unexpected result.');
      }

      const forensicReport: ForensicsReport | null =
        data.forensics ?? null;

      if (forensicReport) {
        setForensics(forensicReport);
      }

      await saveScanToHistory(data.status, forensicReport);

    } catch (error: any) {
      const errorMessage = String(error?.message || '').toLowerCase();

      setForensics(null);

      if (
        error?.name === 'AbortError' ||
        errorMessage.includes('cancelled') ||
        errorMessage.includes('aborted') ||
        errorMessage.includes('timeout')
      ) {
        setResult(
          'Connection Error\n\nRequest timed out. SafeScan server is not responding. Please try again.'
        );
      } else if (
        errorMessage.includes('fetch failed') ||
        errorMessage.includes('network request failed') ||
        error instanceof TypeError
      ) {
        setResult(
          'Connection Error\n\nCould not connect to SafeScan server. Please check your Wi-Fi connection and try again.'
        );
      } else {
        setResult(
          'Unable to analyze this link. Please try again.'
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  const getRiskColor = (level: string) => {
    if (level === 'High') return '#EF4444';
    if (level === 'Medium') return '#E59A32';
    if (level === 'Low') return '#D4A43C';
    return colors.success;
  };

  const getSeverityColor = (severity: string) => {
    if (severity === 'critical' || severity === 'high') {
      return '#EF4444';
    }

    if (severity === 'medium') {
      return '#E59A32';
    }

    return colors.primary;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      paddingHorizontal: 22,
      paddingTop: 55,
      paddingBottom: 35,
    },
    back: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 28,
    },
    iconCircle: {
      width: 54,
      height: 54,
      borderRadius: 17,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 30,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 10,
    },
    subtitle: {
      fontSize: 15,
      lineHeight: 23,
      color: colors.secondaryText,
      marginBottom: 28,
    },
    label: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 10,
    },
    input: {
      minHeight: 58,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 15,
      fontSize: 15,
      color: colors.text,
    },
    counter: {
      textAlign: 'right',
      color: colors.secondaryText,
      fontSize: 12,
      marginTop: 8,
      marginBottom: 20,
    },
    analyzeButton: {
      backgroundColor: colors.primary,
      borderRadius: 13,
      paddingVertical: 16,
      alignItems: 'center',
    },
    disabledButton: {
      opacity: 0.6,
    },
    analyzeText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '700',
    },
    clearButton: {
      alignItems: 'center',
      paddingVertical: 15,
    },
    clearText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '700',
    },
    resultCard: {
      backgroundColor: colors.primaryLight,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 16,
      marginTop: 10,
    },
    resultTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.primary,
      marginBottom: 8,
    },
    resultText: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.text,
    },
    privacyCard: {
      backgroundColor: isDark ? '#193D35' : '#E8F5EE',
      padding: 16,
      borderRadius: 15,
      marginTop: 18,
    },
    privacyTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: isDark ? '#6EE7B7' : '#23764B',
      marginBottom: 7,
    },
    privacyText: {
      fontSize: 13,
      lineHeight: 20,
      color: isDark ? '#D1FAE5' : '#285D43',
    },
    forensicCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 18,
      padding: 17,
      marginTop: 18,
    },
    forensicHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
    },
    forensicTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: colors.text,
      marginLeft: 9,
    },
    scoreRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    scoreLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.text,
    },
    scoreNumber: {
      fontSize: 27,
      fontWeight: '900',
    },
    scoreTrack: {
      height: 9,
      borderRadius: 10,
      backgroundColor: colors.border,
      overflow: 'hidden',
      marginBottom: 13,
    },
    scoreFill: {
      height: '100%',
      borderRadius: 10,
    },
    riskBadge: {
      alignSelf: 'flex-start',
      borderRadius: 20,
      paddingHorizontal: 13,
      paddingVertical: 7,
      marginBottom: 17,
    },
    riskBadgeText: {
      fontSize: 12,
      fontWeight: '800',
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: colors.text,
      marginTop: 12,
      marginBottom: 11,
    },
    evidenceCard: {
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 13,
      padding: 13,
      marginBottom: 10,
    },
    evidenceTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
      gap: 8,
    },
    evidenceTitle: {
      flex: 1,
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
    },
    severityBadge: {
      borderRadius: 12,
      paddingHorizontal: 9,
      paddingVertical: 5,
    },
    severityText: {
      fontSize: 10,
      fontWeight: '800',
    },
    evidenceDescription: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryText,
    },
    evidenceSource: {
      fontSize: 11,
      color: colors.secondaryText,
      marginTop: 9,
    },
    emptyEvidence: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryText,
      marginBottom: 10,
    },
    recommendationRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    recommendationText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.text,
      marginLeft: 9,
    },
    explanationBox: {
      backgroundColor: colors.primaryLight,
      borderRadius: 12,
      padding: 13,
      marginTop: 5,
    },
    explanationText: {
      fontSize: 13,
      lineHeight: 21,
      color: colors.text,
    },
    scoreNote: {
      fontSize: 11,
      lineHeight: 17,
      color: colors.secondaryText,
      marginTop: 15,
    },
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Back to Home</Text>
      </Pressable>

      <View style={styles.iconCircle}>
        <Ionicons
          name="link-outline"
          size={28}
          color={colors.primary}
        />
      </View>

      <Text style={styles.title}>Link Checker</Text>

      <Text style={styles.subtitle}>
        Have you received a suspicious link? Paste it below before
        opening it.
      </Text>

      <Text style={styles.label}>Suspicious URL</Text>

      <TextInput
        style={styles.input}
        placeholder="https://example.com"
        placeholderTextColor={colors.secondaryText}
        value={url}
        onChangeText={(text) => {
          setUrl(text);
          setResult('');
          setForensics(null);
        }}
        maxLength={2048}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        editable={!loading}
      />

      <Text style={styles.counter}>
        {url.length}/2048 characters
      </Text>

      <Pressable
        style={[
          styles.analyzeButton,
          loading && styles.disabledButton,
        ]}
        onPress={handleAnalyze}
        disabled={loading}
      >
        <Text style={styles.analyzeText}>
          {loading ? 'Analyzing...' : 'Analyze Link'}
        </Text>
      </Pressable>

      <Pressable
        style={styles.clearButton}
        disabled={loading}
        onPress={() => {
          setUrl('');
          setResult('');
          setForensics(null);
        }}
      >
        <Text style={styles.clearText}>Clear Link</Text>
      </Pressable>

      {result !== '' && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Analysis Status</Text>
          <Text style={styles.resultText}>{result}</Text>
        </View>
      )}

      {forensics && (
        <View style={styles.forensicCard}>
          <View style={styles.forensicHeading}>
            <Ionicons
              name="shield-checkmark-outline"
              size={25}
              color={colors.primary}
            />
            <Text style={styles.forensicTitle}>
              Phishing Forensics
            </Text>
          </View>

          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Risk Score</Text>
            <Text
              style={[
                styles.scoreNumber,
                { color: getRiskColor(forensics.riskLevel) },
              ]}
            >
              {forensics.riskScore}/100
            </Text>
          </View>

          <View style={styles.scoreTrack}>
            <View
              style={[
                styles.scoreFill,
                {
                  width: `${Math.max(
                    0,
                    Math.min(100, forensics.riskScore)
                  )}%`,
                  backgroundColor: getRiskColor(forensics.riskLevel),
                },
              ]}
            />
          </View>

          <View
            style={[
              styles.riskBadge,
              {
                backgroundColor: getRiskColor(forensics.riskLevel) + '20',
              },
            ]}
          >
            <Text
              style={[
                styles.riskBadgeText,
                { color: getRiskColor(forensics.riskLevel) },
              ]}
            >
              {forensics.riskLevel.toUpperCase()} RISK
            </Text>
          </View>

          <Text style={styles.sectionTitle}>
            Evidence Found ({forensics.indicators.length})
          </Text>

          {forensics.indicators.length > 0 ? (
            forensics.indicators.map((item, index) => (
              <View key={`${item.title}-${index}`} style={styles.evidenceCard}>
                <View style={styles.evidenceTop}>
                  <Text style={styles.evidenceTitle}>
                    {item.title}
                  </Text>

                  <View
                    style={[
                      styles.severityBadge,
                      {
                        backgroundColor:
                          getSeverityColor(item.severity) + '20',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.severityText,
                        { color: getSeverityColor(item.severity) },
                      ]}
                    >
                      {item.severity.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.evidenceDescription}>
                  {item.description}
                </Text>

                <Text style={styles.evidenceSource}>
                  Source: {item.source}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyEvidence}>
              No warning indicators were found by the current checks.
            </Text>
          )}

          <Text style={styles.sectionTitle}>
            Recommended Actions
          </Text>

          {forensics.recommendations.map((recommendation, index) => (
            <View
              key={`${recommendation}-${index}`}
              style={styles.recommendationRow}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color={colors.primary}
              />
              <Text style={styles.recommendationText}>
                {recommendation}
              </Text>
            </View>
          ))}

          <Text style={styles.sectionTitle}>
            Forensic Explanation
          </Text>

          <View style={styles.explanationBox}>
            <Text style={styles.explanationText}>
              {forensics.explanation}
            </Text>
          </View>

          <Text style={styles.scoreNote}>
            Risk scores are based on SafeScan's current detection rules
            and available threat intelligence. They are estimates,
            not proof of malicious activity. A low score does not
            guarantee that a link is safe.
          </Text>
        </View>
      )}

      <View style={styles.privacyCard}>
        <Text style={styles.privacyTitle}>Your safety matters</Text>
        <Text style={styles.privacyText}>
          Your submitted URL is checked through our SafeScan backend
          using Google Safe Browsing. Links are not opened automatically.
          No known threats does not guarantee a link is completely safe.
        </Text>
      </View>
    </ScrollView>
  );
}
