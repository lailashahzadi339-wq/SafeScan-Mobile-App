
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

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

type ScanRecord = {
  id: string;
  type: string;
  status: string;
  date: string;
  forensics?: ForensicsReport | null;
};

export default function ScanDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [record, setRecord] = useState<ScanRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadScanDetails() {
      try {
        const savedHistory = await AsyncStorage.getItem('safescan_history');
        const history: ScanRecord[] = savedHistory
          ? JSON.parse(savedHistory)
          : [];

        const selectedRecord = history.find(
          (item) => item.id === id
        );

        setRecord(selectedRecord || null);
      } catch (error) {
        console.warn('Could not load scan details:', error);
        setRecord(null);
      } finally {
        setLoading(false);
      }
    }

    loadScanDetails();
  }, [id]);

  const getStatusColor = (status?: string) => {
    if (status === 'dangerous') return '#E53935';
    if (status === 'suspicious') return '#D99000';
    return '#159B65';
  };

  const getStatusTitle = (status?: string) => {
    if (status === 'dangerous') return 'Dangerous';
    if (status === 'suspicious') return 'Suspicious';

    if (
      status === 'no_obvious_threats' ||
      status === 'no_known_threats'
    ) {
      return 'No Known Threats';
    }

    return status || 'Unknown';
  };

  const getExplanation = (status?: string) => {
    if (status === 'dangerous') {
      return 'The security check identified a known threat. The submitted content may lead to a harmful or phishing destination.';
    }

    if (status === 'suspicious') {
      return 'The message contains patterns commonly associated with phishing or scams. Be careful before trusting it.';
    }

    if (
      status === 'no_obvious_threats' ||
      status === 'no_known_threats'
    ) {
      return 'The scan did not identify known threats. However, this does not guarantee that the message or link is completely safe.';
    }

    return 'The scan result is available, but no additional explanation is currently provided.';
  };

  const getRecommendation = (status?: string) => {
    if (status === 'dangerous') {
      return 'Do not open the link or share personal information. Delete or report the suspicious content.';
    }

    if (status === 'suspicious') {
      return 'Do not share OTPs, passwords, or banking information. Verify the sender through an official channel.';
    }

    return 'Stay alert. Avoid sharing sensitive information and verify unexpected messages or links.';
  };

  const getRiskColor = (level?: string) => {
    if (level?.toLowerCase() === 'high') return '#E53935';
    if (level?.toLowerCase() === 'medium') return '#D99000';
    if (level?.toLowerCase() === 'low') return '#B58A24';
    return '#159B65';
  };

  const getSeverityColor = (severity?: string) => {
    if (
      severity?.toLowerCase() === 'critical' ||
      severity?.toLowerCase() === 'high'
    ) {
      return '#E53935';
    }

    if (severity?.toLowerCase() === 'medium') {
      return '#D99000';
    }

    return '#3978BB';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8875E8" />
        <Text style={styles.loadingText}>
          Loading scan details...
        </Text>
      </View>
    );
  }

  if (!record) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.heading}>Scan Not Found</Text>

        <Text style={styles.subtitle}>
          This scan could not be found in your saved History.
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Back to History
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const forensics = record.forensics;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SAFESCAN</Text>

        <Text style={styles.heading}>Scan Details</Text>

        <Text style={styles.subtitle}>
          Review the information about your security scan.
        </Text>
      </View>

      {/* BASIC SCAN INFORMATION */}
      <View style={styles.resultCard}>
        <Text style={styles.label}>SCAN RESULT</Text>

        <Text
          style={[
            styles.status,
            { color: getStatusColor(record.status) },
          ]}
        >
          {getStatusTitle(record.status)}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.label}>SCAN TYPE</Text>

        <Text style={styles.value}>
          {record.type || 'Unknown'}
        </Text>

        <Text style={styles.label}>DATE AND TIME</Text>

        <Text style={styles.value}>
          {record.date && !Number.isNaN(Date.parse(record.date))
            ? new Date(record.date).toLocaleString()
            : 'Not available'}
        </Text>
      </View>

      {/* RESULT EXPLANATION */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          What Does This Result Mean?
        </Text>

        <Text style={styles.description}>
          {getExplanation(record.status)}
        </Text>
      </View>

      {/* SAFETY RECOMMENDATION */}
      <View style={styles.recommendationBox}>
        <Text style={styles.recommendationTitle}>
          Safety Recommendation
        </Text>

        <Text style={styles.recommendationText}>
          {getRecommendation(record.status)}
        </Text>
      </View>

      {/* FORENSICS REPORT */}
      <View style={styles.forensicCard}>
        <Text style={styles.forensicHeading}>
          Phishing Forensics Report
        </Text>

        {forensics ? (
          <>
            {/* RISK SCORE */}
            <View style={styles.scoreRow}>
              <Text style={styles.sectionTitle}>
                Risk Score
              </Text>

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
                  backgroundColor:
                    getRiskColor(forensics.riskLevel) + '20',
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

            {/* EVIDENCE */}
            <Text style={styles.sectionTitle}>
              Evidence Found ({forensics.indicators?.length || 0})
            </Text>

            {forensics.indicators?.length > 0 ? (
              forensics.indicators.map((item, index) => (
                <View
                  key={`${item.title}-${index}`}
                  style={styles.evidenceCard}
                >
                  <View style={styles.evidenceHeader}>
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

                  <Text style={styles.description}>
                    {item.description}
                  </Text>

                  <Text style={styles.pointsText}>
                    Risk points: {item.points}
                  </Text>

                  <Text style={styles.sourceText}>
                    Source: {item.source}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.description}>
                No warning indicators were found by the current checks.
              </Text>
            )}

            {/* RECOMMENDED ACTIONS */}
            <Text style={styles.sectionTitle}>
              Recommended Security Actions
            </Text>

            {forensics.recommendations?.map(
              (recommendation, index) => (
                <View
                  key={`${recommendation}-${index}`}
                  style={styles.actionRow}
                >
                  <Text style={styles.actionBullet}>✓</Text>

                  <Text style={styles.description}>
                    {recommendation}
                  </Text>
                </View>
              )
            )}

            {/* FORENSIC EXPLANATION */}
            <Text style={styles.sectionTitle}>
              Forensic Explanation
            </Text>

            <Text style={styles.description}>
              {forensics.explanation}
            </Text>

            <Text style={styles.disclaimer}>
              Risk scores are estimates based on SafeScan's current
              detection rules and available threat intelligence.
              They do not prove that a link or message is malicious
              or completely safe.
            </Text>
          </>
        ) : (
          <Text style={styles.description}>
            Forensics report is not available for this older scan.
            Run a new scan to save forensic details with your History.
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
        activeOpacity={0.8}
      >
        <Text style={styles.backButtonText}>
          Back to History
        </Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        SafeScan — Your Digital Safety Companion
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F3FC',
  },
  content: {
    paddingBottom: 35,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F5F3FC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  loadingText: {
    color: '#718096',
    fontSize: 14,
    marginTop: 12,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 35,
    paddingBottom: 22,
  },
  eyebrow: {
    color: '#6955C8',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#211D38',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  subtitle: {
    color: '#718096',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5E0F2',
  },
  label: {
    color: '#8492A6',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginTop: 14,
  },
  status: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },
  value: {
    color: '#211D38',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 7,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E0F2',
    marginTop: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 15,
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5E0F2',
  },
  cardTitle: {
    color: '#211D38',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 9,
  },
  description: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
  },
  recommendationBox: {
    backgroundColor: '#EAE5FC',
    marginHorizontal: 20,
    marginTop: 15,
    padding: 18,
    borderRadius: 15,
  },
  recommendationTitle: {
    color: '#6955C8',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  recommendationText: {
    color: '#51457F',
    fontSize: 13,
    lineHeight: 21,
  },
  forensicCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 15,
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5E0F2',
  },
  forensicHeading: {
    color: '#211D38',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 18,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#211D38',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 18,
    marginBottom: 10,
  },
  scoreNumber: {
    fontSize: 25,
    fontWeight: '900',
  },
  scoreTrack: {
    height: 9,
    backgroundColor: '#E5E0F2',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 10,
  },
  scoreFill: {
    height: '100%',
    borderRadius: 10,
  },
  riskBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  riskBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  evidenceCard: {
    backgroundColor: '#F5F3FC',
    borderRadius: 12,
    padding: 13,
    marginTop: 9,
  },
  evidenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  evidenceTitle: {
    flex: 1,
    color: '#211D38',
    fontSize: 14,
    fontWeight: '800',
    marginRight: 8,
  },
  severityBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 10,
    fontWeight: '800',
  },
  pointsText: {
    color: '#6955C8',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  sourceText: {
    color: '#8492A6',
    fontSize: 11,
    marginTop: 7,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 9,
  },
  actionBullet: {
    color: '#6955C8',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 10,
  },
  disclaimer: {
    color: '#8492A6',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 18,
  },
  backButton: {
    backgroundColor: '#6955C8',
    marginHorizontal: 20,
    marginTop: 22,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    color: '#8492A6',
    fontSize: 11,
    marginTop: 25,
    marginBottom: 15,
  },
});
