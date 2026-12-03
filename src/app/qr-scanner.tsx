
import { useAppTheme } from '@/Context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const API_URL = 'https://safescan-backend.safescanproject.workers.dev/analyze-link';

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

type ScanOutcome = {
  title: string;
  message: string;
  status?: string;
  forensics?: ForensicsReport;
};

export default function QRScannerScreen() {
  const router = useRouter();
  const { colors, resolvedTheme } = useAppTheme();

  const isDark = resolvedTheme === 'dark';

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanOutcome, setScanOutcome] = useState<ScanOutcome | null>(null);

  async function saveScanToHistory(
    status: string,
    report: ForensicsReport | null
  ) {
    try {
      const savedHistory = await AsyncStorage.getItem('safescan_history');

      const history = savedHistory ? JSON.parse(savedHistory) : [];

      const newRecord = {
        id: Date.now().toString(),
        type: 'QR',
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
      console.warn('Could not save QR scan history:', error);
    }
  }

  function resetScanner() {
    setScanned(false);
    setLoading(false);
    setScanOutcome(null);
  }

  function showResult(
    title: string,
    message: string,
    status?: string,
    forensics?: ForensicsReport
  ) {
    setScanOutcome({
      title,
      message,
      status,
      forensics,
    });
  }

  async function handleBarcodeScanned({ data }: { data: string }) {
    if (scanned || loading) return;

    setScanned(true);

    const cleanedUrl = data.trim();

    // Check whether the QR code contains a valid web link.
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
      showResult(
        'QR Code Detected',
        `This QR code does not contain a valid web link.\n\nScanned content:\n${cleanedUrl}\n\nOnly HTTP and HTTPS links can be checked by SafeScan.`
      );
      return;
    }

    setLoading(true);

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 10000);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          url: cleanedUrl,
        }),
        signal: controller.signal,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to analyze QR link.');
      }

      const status = result.status;

      const forensicReport: ForensicsReport | null =
        result.forensics ?? null;

      // Save the QR scan together with its forensic report.
      await saveScanToHistory(status, forensicReport);

      if (status === 'dangerous') {
        const threatNames = (result.threats || [])
          .flatMap(
            (threat: { threatTypes?: string[] }) =>
              threat.threatTypes || []
          )
          .join(', ');

        showResult(
          '⚠️ DANGEROUS QR LINK',
          `${result.message}\n\nThreat type: ${
            threatNames || 'Unknown threat'
          }\n\nDo not open this link.\n\nThe scan has been saved in History.`,
          status,
          forensicReport ?? undefined
        );
      } else if (status === 'no_known_threats') {
        showResult(
          '✓ NO KNOWN THREATS DETECTED',
          `${result.message}\n\nAlways remain careful before opening links.\n\nThe scan has been saved in History.`,
          status,
          forensicReport ?? undefined
        );
      } else {
        showResult(
          'QR Scan Completed',
          `SafeScan returned an unexpected result.\n\nStatus: ${status}\n\nThe scan has been saved in History.`,
          status,
          forensicReport ?? undefined
        );
      }
    } catch (error: any) {
      const errorMessage = String(error?.message || '').toLowerCase();

      if (
        error?.name === 'AbortError' ||
        errorMessage.includes('timeout') ||
        errorMessage.includes('aborted')
      ) {
        showResult(
          'Connection Error',
          'The request timed out. SafeScan server is not responding. Please try again.'
        );
      } else if (
        errorMessage.includes('fetch failed') ||
        errorMessage.includes('network request failed') ||
        error instanceof TypeError
      ) {
        showResult(
          'Connection Error',
          'Could not connect to SafeScan server. Check your Wi-Fi connection and try again.'
        );
      } else {
        showResult(
          'Analysis Failed',
          'Unable to analyze this QR link. Please try again.'
        );
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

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
      padding: 22,
      paddingTop: 65,
      paddingBottom: 40,
      alignItems: 'center',
    },
    title: {
      fontSize: 26,
      fontWeight: '800',
      marginBottom: 10,
      color: colors.text,
      textAlign: 'center',
    },
    description: {
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 21,
      marginBottom: 28,
      color: colors.secondaryText,
    },
    cameraContainer: {
      width: '100%',
      height: 370,
      borderRadius: 24,
      overflow: 'hidden',
      justifyContent: 'center',
      alignItems: 'center',
    },
    camera: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    scanFrame: {
      width: 230,
      height: 230,
      borderWidth: 3,
      borderColor: '#B5A5FF',
      borderRadius: 22,
      backgroundColor: 'transparent',
    },
    instruction: {
      fontSize: 13,
      textAlign: 'center',
      marginTop: 20,
      marginBottom: 20,
      color: colors.secondaryText,
    },
    loadingContainer: {
      alignItems: 'center',
      marginTop: 20,
      marginBottom: 20,
    },
    button: {
      paddingVertical: 15,
      paddingHorizontal: 28,
      borderRadius: 14,
      marginTop: 15,
      marginBottom: 18,
      alignItems: 'center',
    },
    buttonText: {
      color: '#FFFFFF',
      fontWeight: '800',
      fontSize: 14,
    },
    secondaryButton: {
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 18,
      alignItems: 'center',
    },
    secondaryButtonText: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.primary,
    },
    backText: {
      fontSize: 14,
      fontWeight: '700',
      padding: 10,
      color: colors.primary,
    },
    resultCard: {
      width: '100%',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      padding: 16,
      marginTop: 22,
    },
    resultTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 12,
    },
    resultMessage: {
      fontSize: 14,
      lineHeight: 22,
      color: colors.text,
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
      flex: 1,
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
    detailSection: {
      marginTop: 16,
    },
    detailTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 8,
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
    explanationText: {
      fontSize: 13,
      lineHeight: 21,
      color: colors.text,
    },
    disclaimer: {
      fontSize: 11,
      lineHeight: 18,
      color: colors.secondaryText,
      marginTop: 16,
    },
  });

  if (!permission) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.text }}>
          Checking camera permission...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={[
          styles.container,
          {
            justifyContent: 'center',
            alignItems: 'center',
            padding: 22,
          },
        ]}
      >
        <Text style={styles.title}>
          Camera Permission Required
        </Text>

        <Text style={styles.description}>
          SafeScan needs camera access to scan QR codes.
        </Text>

        <Pressable
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Allow Camera Access</Text>
        </Pressable>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        QR Code Scanner
      </Text>

      <Text style={styles.description}>
        Scan a QR code to check whether its link is safe.
      </Text>

      {!scanOutcome && (
        <>
          <View style={styles.cameraContainer}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['qr'],
              }}
              onBarcodeScanned={
                scanned || loading ? undefined : handleBarcodeScanned
              }
            />

            <View pointerEvents="none" style={styles.scanFrame} />
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.instruction, { color: colors.text }]}>
                Checking QR link with SafeScan...
              </Text>
            </View>
          ) : (
            <Text style={styles.instruction}>
              Place the QR code inside the camera frame.
            </Text>
          )}
        </>
      )}

      {scanOutcome && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>
            {scanOutcome.title}
          </Text>

          <Text style={styles.resultMessage}>
            {scanOutcome.message}
          </Text>
        </View>
      )}

      {/* QR FORENSICS REPORT */}
      {scanOutcome?.forensics && (
        <View style={styles.resultCard}>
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
                  {
                    color: riskColor(
                      scanOutcome.forensics.riskLevel
                    ),
                  },
                ]}
              >
                {scanOutcome.forensics.riskScore}/100
              </Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(
                      0,
                      Math.min(
                        100,
                        scanOutcome.forensics.riskScore
                      )
                    )}%`,
                    backgroundColor: riskColor(
                      scanOutcome.forensics.riskLevel
                    ),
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
                  {
                    color: riskColor(
                      scanOutcome.forensics.riskLevel
                    ),
                  },
                ]}
              >
                {scanOutcome.forensics.riskLevel} Risk
              </Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>
              Evidence Found
            </Text>

            {scanOutcome.forensics.indicators?.length > 0 ? (
              scanOutcome.forensics.indicators.map(
                (indicator, index) => (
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
                            {
                              color: severityColor(
                                indicator.severity
                              ),
                            },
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
                )
              )
            ) : (
              <Text style={styles.noEvidence}>
                No specific warning indicators were found in this QR link.
              </Text>
            )}
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailTitle}>
              Recommended Security Actions
            </Text>

            {scanOutcome.forensics.recommendations?.length > 0 ? (
              scanOutcome.forensics.recommendations.map(
                (recommendation, index) => (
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
                )
              )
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

            <Text style={styles.explanationText}>
              {scanOutcome.forensics.explanation}
            </Text>
          </View>

          <Text style={styles.disclaimer}>
            Risk scores are based on SafeScan detection rules and
            available threat information. They are estimates, not
            proof that a link is malicious or safe.
          </Text>
        </View>
      )}

      {scanOutcome ? (
        <>
          <Pressable
            style={[
              styles.button,
              { backgroundColor: colors.primary, width: '100%' },
            ]}
            onPress={resetScanner}
          >
            <Text style={styles.buttonText}>Scan Again</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.secondaryButtonText}>Done</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Pressable
            style={[
              styles.button,
              { backgroundColor: colors.primary },
              loading && { opacity: 0.5 },
            ]}
            onPress={resetScanner}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Scan Again</Text>
          </Pressable>

          <Pressable onPress={() => router.back()}>
            <Text style={styles.backText}>Go Back</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}
