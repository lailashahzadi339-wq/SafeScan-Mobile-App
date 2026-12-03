
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAppTheme } from '@/Context/ThemeContext';

const tips = [
  {
    icon: '📩',
    title: 'Identify Phishing SMS',
    description:
      'Be careful with messages claiming your bank account is blocked, asking you to verify information, or offering unexpected prizes.',
    advice: 'Never trust urgent messages without verifying them through official channels.',
  },
  {
    icon: '🔗',
    title: 'Check Suspicious Links',
    description:
      'Scammers may use fake websites that look similar to real banking, shopping, or social media websites.',
    advice: 'Check the website address carefully. Never open links from unknown senders.',
  },
  {
    icon: '🔐',
    title: 'Never Share Your OTP',
    description:
      'An OTP is a one-time password used to verify your identity. Scammers may try to trick you into sharing it.',
    advice: 'Never share your OTP, PIN, or password with anyone.',
  },
  {
    icon: '🛡️',
    title: 'Protect Your Accounts',
    description:
      'Weak or reused passwords can make your accounts easier to compromise.',
    advice: 'Use strong, unique passwords and enable two-factor authentication.',
  },
  {
    icon: '⚠️',
    title: 'What To Do About Scams',
    description:
      'If you receive a suspicious message, do not reply, click its links, or share personal information.',
    advice: 'Report and block the sender. If you shared account details, contact your bank or service provider immediately.',
  },
];

export default function TabTwoScreen() {
  const [expandedTip, setExpandedTip] = useState<number | null>(null);

  const { colors } = useAppTheme();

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
    notice: {
      flexDirection: 'row',
      backgroundColor: colors.primaryLight,
      marginHorizontal: 20,
      padding: 16,
      borderRadius: 14,
      alignItems: 'center',
    },
    noticeIcon: {
      fontSize: 27,
      marginRight: 13,
    },
    noticeContent: {
      flex: 1,
    },
    noticeTitle: {
      color: colors.text,
      fontWeight: 'bold',
      fontSize: 15,
    },
    noticeText: {
      color: colors.secondaryText,
      fontSize: 12,
      lineHeight: 18,
      marginTop: 4,
    },
    sectionTitle: {
      color: colors.text,
      fontSize: 18,
      fontWeight: 'bold',
      marginHorizontal: 22,
      marginTop: 28,
      marginBottom: 14,
    },
    card: {
      backgroundColor: colors.card,
      marginHorizontal: 20,
      marginBottom: 12,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
    },
    icon: {
      fontSize: 23,
      marginRight: 13,
    },
    cardTitle: {
      flex: 1,
      color: colors.text,
      fontSize: 14,
      fontWeight: 'bold',
    },
    arrow: {
      color: colors.primary,
      fontSize: 23,
      fontWeight: 'bold',
    },
    cardContent: {
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    description: {
      color: colors.secondaryText,
      fontSize: 13,
      lineHeight: 21,
    },
    adviceBox: {
      backgroundColor: colors.primaryLight,
      padding: 12,
      borderRadius: 10,
      marginTop: 13,
    },
    adviceLabel: {
      color: colors.primary,
      fontSize: 10,
      fontWeight: 'bold',
      letterSpacing: 1,
    },
    adviceText: {
      color: colors.text,
      fontSize: 12,
      lineHeight: 19,
      marginTop: 5,
    },
    footer: {
      textAlign: 'center',
      color: colors.secondaryText,
      fontSize: 11,
      marginTop: 20,
      marginBottom: 35,
    },
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>STAY INFORMED</Text>
        <Text style={styles.heading}>Safety Tips</Text>
        <Text style={styles.subtitle}>
          Learn simple ways to protect yourself from online scams.
        </Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeIcon}>💡</Text>
        <View style={styles.noticeContent}>
          <Text style={styles.noticeTitle}>Stay alert, stay safe</Text>
          <Text style={styles.noticeText}>
            A little awareness can help protect your personal information.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Online Safety Guide</Text>

      {tips.map((tip, index) => (
        <View key={index} style={styles.card}>
          <TouchableOpacity
            style={styles.cardHeader}
            onPress={() =>
              setExpandedTip(expandedTip === index ? null : index)
            }
            activeOpacity={0.7}
          >
            <Text style={styles.icon}>{tip.icon}</Text>
            <Text style={styles.cardTitle}>{tip.title}</Text>
            <Text style={styles.arrow}>
              {expandedTip === index ? '−' : '+'}
            </Text>
          </TouchableOpacity>

          {expandedTip === index && (
            <View style={styles.cardContent}>
              <Text style={styles.description}>
                {tip.description}
              </Text>
              <View style={styles.adviceBox}>
                <Text style={styles.adviceLabel}>SAFETY ADVICE</Text>
                <Text style={styles.adviceText}>
                  {tip.advice}
                </Text>
              </View>
            </View>
          )}
        </View>
      ))}

      <Text style={styles.footer}>
        SafeScan — Your Digital Safety Companion
      </Text>
    </ScrollView>
  );
}
