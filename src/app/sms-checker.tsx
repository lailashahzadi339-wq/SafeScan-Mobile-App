
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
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

export default function SMSCheckerScreen() {
  const router = useRouter();
  const { colors, resolvedTheme } = useAppTheme();

  const isDark = resolvedTheme === 'dark';

  const [message, setMessage] = useState('');
  const [result, setResult] = useState<any>(null);
  const [forensics, setForensics] = useState<ForensicsReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function saveScanToHistory(
    status: string,
    report: ForensicsReport | null
  ) {
    try {
      const savedHistory = await AsyncStorage.getItem('safescan_history');
      const history = savedHistory ? JSON.parse(savedHistory) : [];

      const newRecord = {
        id: Date.now().toString(),
        type: 'SMS',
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
      console.warn('Could not save SMS scan history:', error);
    }
  }

  async function handleAnalyze() {
    Keyboard.dismiss();

    const cleanedMessage = message.trim();

    if (cleanedMessage.length === 0) {
      Alert.alert('Message required', 'Please paste a suspicious SMS first.');
      return;
    }

    setLoading(true);
    setResult(null);
    setForensics(null);
    setError('');

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000);

    try {
      const response = await fetch(
        'https://safescan-backend.safescanproject.workers.dev/analyze-message',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: cleanedMessage,
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to analyze message.');
      }

      setResult(data);

      const forensicReport: ForensicsReport | null =
        data.forensics ?? null;

      setForensics(forensicReport);

      await saveScanToHistory(data.status, forensicReport);
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError(
          'Request timed out. SafeScan server is not responding. Please try again.'
        );
      } else {
        setError(
          'Could not connect to SafeScan server. Please check your Wi-Fi connection and try again.'
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  function clearMessage() {
    setMessage('');
    setResult(null);
    setForensics(null);
    setError('');
  }

  const statusColor =
    result?.status === 'dangerous'
      ? colors.danger
      : result?.status === 'suspicious'
        ? colors.warningText
        : colors.success;

  const statusBackground =
    result?.status === 'dangerous'
      ? isDark ? '#482B35' : '#FDECEC'
      : result?.status === 'suspicious'
        ? colors.warningBackground
        : isDark ? '#193D35' : '#E8F5EE';

  const statusLabel =
    result?.status === 'dangerous'
      ? 'Dangerous Message'
      : result?.status === 'suspicious'
        ? 'Suspicious Message'
        : 'No Obvious Threats';

  const riskColor = (level: string) => {
    const normalized = level?.toLowerCase();

    if (normalized === 'high') return colors.danger;
    if (normalized === 'medium') return colors.warningText;
    if (normalized === 'low') return colors.primary;

    return colors.success;
  };

  const severityColor = (severity: string) => {
    const normalized = severity?.toLowerCase();

    if (normalized === 'critical' || normalized === 'high') {
      return colors.danger;
    }

    if (normalized === 'medium') {
      return colors.warningText;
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
      minHeight: 180,
      backgroundColor: colors.inputBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 15,
      fontSize: 15,
      lineHeight: 22,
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
      opacity: 0.7,
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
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
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 15,
      padding: 16,
      marginTop: 10,
    },
    resultTitle: {
      fontSize: 17,
      fontWeight: '800',
      marginBottom: 8,
    },
    resultText: {
      fontSize: 14,
      lineHeight: 21,
      color: colors.text,
    },
    detailSection: {
      marginTop: 16,
    },
    detailTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
    },
    detailText: {
      fontSize: 13,
      lineHeight: 21,
      color: colors.text,
    },
    linkItem: {
      backgroundColor: colors.card,
      borderRadius: 10,
      padding: 10,
      marginTop: 8,
    },
    linkText: {
      fontSize: 12,
      lineHeight: 19,
      color: colors.primary,
      marginBottom: 5,
    },
    disclaimer: {
      fontSize: 12,
      lineHeight: 19,
      color: colors.secondaryText,
      marginTop: 16,
    },
    errorCard: {
      backgroundColor: isDark ? '#482B35' : '#FDECEC',
      borderWidth: 1,
      borderColor: isDark ? '#75404C' : '#F5C6C6',
      borderRadius: 15,
      padding: 16,
      marginTop: 10,
    },
    errorTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: colors.danger,
      marginBottom: 8,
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
    forensicsCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 16,
      marginTop: 16,
    },
    forensicsHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
    },
    forensicsTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      marginLeft: 9,
    },
    scoreContainer: {
      backgroundColor: colors.inputBackground,
      borderRadius: 13,
      padding: 15,
      marginBottom: 18,
    },
    scoreTop: {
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
      fontSize: 25,
      fontWeight: '800',
    },
    progressBackground: {
      height: 9,
      backgroundColor: colors.border,
      borderRadius: 10,
      overflow: 'hidden',
    },
    progressFill: {
      height: 9,
      borderRadius: 10,
    },
    riskBadge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 20,
      marginTop: 11,
    },
    riskBadgeText: {
      fontSize: 12,
      fontWeight: '800',
    },
    evidenceItem: {
      backgroundColor: colors.inputBackground,
      borderRadius: 12,
      padding: 12,
      marginTop: 9,
    },
    evidenceHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 7,
    },
    evidenceTitle: {
      flex: 1,
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
      marginRight: 8,
    },
    severityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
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
      marginTop: 7,
    },
    pointsText: {
      fontSize: 11,
      color: colors.primary,
      fontWeight: '700',
      marginTop: 5,
    },
    recommendationItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginTop: 9,
    },
    recommendationText: {
      flex: 1,
      fontSize: 13,
      lineHeight: 20,
      color: colors.text,
      marginLeft: 9,
    },
    noEvidence: {
      fontSize: 13,
      lineHeight: 20,
      color: colors.secondaryText,
      marginTop: 5,
    },
    forensicsDisclaimer: {
      fontSize: 11,
      lineHeight: 18,
      color: colors.secondaryText,
      marginTop: 16,
    },
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹  Back to Home</Text>
      </Pressable>

      <View style={styles.iconCircle}>
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={28}
          color={colors.primary}
        />
      </View>

      <Text style={styles.title}>SMS Checker</Text>

      <Text style={styles.subtitle}>
        Received a suspicious message? Paste it below to
        check for possible phishing signs.
      </Text>

      <Text style={styles.label}>Suspicious message</Text>

      <TextInput
        style={styles.input}
        placeholder="Paste the SMS message here..."
        placeholderTextColor={colors.secondaryText}
        value={message}
        onChangeText={(text) => {
          setMessage(text);
          setResult(null);
          setForensics(null);
          setError('');
        }}
        multiline
        textAlignVertical="top"
        maxLength={5000}
        autoCapitalize="sentences"
        editable={!loading}
      />

      <Text style={styles.counter}>
        {message.length}/5000 characters
      </Text>

      <Pressable
        style={[
          styles.analyzeButton,
          loading && styles.disabledButton,
        ]}
        onPress={handleAnalyze}
        disabled={loading}
      >
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.analyzeText}>
              {' '}Analyzing Message...
            </Text>
          </View>
        ) : (
          <Text style={styles.analyzeText}>
            Analyze Message
          </Text>
        )}
      </Pressable>

      <Pressable
        style={styles.clearButton}
        onPress={clearMessage}
        disabled={loading}
      >
        <Text style={styles.clearText}>Clear Message</Text>
      </Pressable>

      {error !== '' && (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>
            Connection Error
          </Text>
          <Text style={styles.resultText}>{error}</Text>
        </View>
      )}

      {result !== null && (
        <View
          style={[
            styles.resultCard,
            { backgroundColor: statusBackground },
          ]}
        >
          <Text
            style={[
              styles.resultTitle,
              { color: statusColor },
            ]}
          >
            {statusLabel}
          </Text>

          <Text style={styles.resultText}>
            {result.analysis}
          </Text>

          {result.suspiciousPatterns?.length > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>
                Suspicious phrases detected
              </Text>

              {result.suspiciousPatterns.map(
                (pattern: string, index: number) => (
                  <Text key={index} style={styles.detailText}>
                    • {pattern.replace(/\\/g, '')}
                  </Text>
                )
              )}
            </View>
          )}

          {result.linksFound > 0 && (
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>
                Links found: {result.linksFound}
              </Text>

              {result.checkedLinks?.map(
                (link: any, index: number) => (
                  <View key={index} style={styles.linkItem}>
                    <Text style={styles.linkText}>
                      {link.url}
                    </Text>

                    <Text
                      style={[
                        styles.detailText,
                        {
                          color:
                            link.status === 'dangerous'
                              ? colors.danger
                              : link.status === 'invalid'
                                ? colors.warningText
                                : colors.success,
                        },
                      ]}
                    >
                      Status: {link.status.replace(/_/g, ' ')}
                    </Text>

                    {link.threats?.map(
                      (threat: any, threatIndex: number) => (
                        <Text key={threatIndex} style={styles.detailText}>
                          Threat: {threat.threatTypes.join(', ')}
                        </Text>
                      )
                    )}
                  </View>
                )
              )}
            </View>
          )}

          <Text style={styles.disclaimer}>
            This is an automated basic screening. No obvious
            threats does not guarantee that a message is safe.
          </Text>
        </View>
      )}

      {forensics !== null && (
        <View style={styles.forensicsCard}>
          <View style={styles.forensicsHeading}>
            <Ionicons
              name="search-outline"
              size={23}
              color={colors.primary}
            />
            <Text style={styles.forensicsTitle}>
              Phishing Forensics Report
            </Text>
          </View>

          <View style={styles.scoreContainer}>
            <View style={styles.scoreTop}>
              <Text style={styles.scoreLabel}>
                Risk Score
              </Text>

              <Text
                style={[
                  styles.scoreNumber,
                  { color: riskColor(forensics.riskLevel) },
                ]}
              >
                {forensics.riskScore}/100
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(
                      0,
                      Math.min(100, forensics.riskScore)
                    )}%`,
                    backgroundColor: riskColor(forensics.riskLevel),
                  },
                ]}
              />
            </View>

            <View
              style={[
                styles.riskBadge,
                {
                  backgroundColor: isDark
                    ? '#342D50'
                    : '#EAE5FC',
                },
              ]}
            >
              <Text
                style={[
                  styles.riskBadgeText,
                  { color: riskColor(forensics.riskLevel) },
                ]}
              >
                {forensics.riskLevel} Risk
              </Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>
              Evidence Found
            </Text>

            {forensics.indicators?.length > 0 ? (
              forensics.indicators.map((indicator, index) => (
                <View key={index} style={styles.evidenceItem}>
                  <View style={styles.evidenceHeader}>
                    <Text style={styles.evidenceTitle}>
                      {indicator.title}
                    </Text>

                    <View
                      style={[
                        styles.severityBadge,
                        {
                          backgroundColor: isDark
                            ? '#342D50'
                            : '#EAE5FC',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.severityText,
                          { color: severityColor(indicator.severity) },
                        ]}
                      >
                        {indicator.severity.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.evidenceDescription}>
                    {indicator.description}
                  </Text>

                  <Text style={styles.pointsText}>
                    Risk points: {indicator.points}
                  </Text>

                  <Text style={styles.evidenceSource}>
                    Source: {indicator.source}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noEvidence}>
                No specific warning indicators were found in this message.
              </Text>
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>
              Recommended Security Actions
            </Text>

            {forensics.recommendations?.length > 0 ? (
              forensics.recommendations.map((recommendation, index) => (
                <View key={index} style={styles.recommendationItem}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={17}
                    color={colors.primary}
                  />
                  <Text style={styles.recommendationText}>
                    {recommendation}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.noEvidence}>
                No additional actions were suggested.
              </Text>
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>
              Forensic Explanation
            </Text>

            <Text style={styles.resultText}>
              {forensics.explanation}
            </Text>
          </View>

          <Text style={styles.forensicsDisclaimer}>
            Risk scores are based on SafeScan's detection rules and
            available threat information. They are estimates, not
            proof that a message is malicious or safe.
          </Text>
        </View>
      )}

      <View style={styles.privacyCard}>
        <Text style={styles.privacyTitle}>
          Your privacy matters
        </Text>

        <Text style={styles.privacyText}>
          Only paste messages you want to check. The message
          is sent to your SafeScan backend for analysis.
          Extracted links are checked using Google Safe
          Browsing. SafeScan does not read your SMS inbox.
        </Text>
      </View>
    </ScrollView>
  );
}
