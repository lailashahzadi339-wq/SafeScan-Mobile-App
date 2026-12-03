
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SAFESCAN</Text>
        <Text style={styles.heading}>Privacy Policy</Text>
        <Text style={styles.subtitle}>
          Your privacy matters. Learn how SafeScan handles your information.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>1. Information We Process</Text>
        <Text style={styles.description}>
          SafeScan processes SMS messages that users manually paste into
          the SMS Checker and links that users submit for checking.
          SafeScan does not automatically read your SMS inbox.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>2. How Your Data Is Used</Text>
        <Text style={styles.description}>
          Submitted SMS messages are sent to the SafeScan backend for
          suspicious-pattern analysis. Links are checked using Google
          Safe Browsing to identify known online threats.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>3. Local Scan History</Text>
        <Text style={styles.description}>
          SafeScan stores scan type, result status, and scan date locally
          on your device. The History screen does not store the full SMS
          message or submitted URL. You can clear this history from Settings.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>4. Third-Party Services</Text>
        <Text style={styles.description}>
          SafeScan uses Google Safe Browsing to check submitted links.
          These checks involve sending the relevant URL information to
          Google's service. Google's own privacy terms also apply.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>5. User Control</Text>
        <Text style={styles.description}>
          You decide which messages and links to submit for analysis.
          You can delete your locally stored scan history using the
          Clear Scan History option in Settings.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>6. Security Limitations</Text>
        <Text style={styles.description}>
          SafeScan uses security checks to help identify suspicious
          content. No automated checker can detect every threat or
          guarantee complete protection. Avoid submitting passwords,
          OTPs, or other sensitive information.
        </Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Important</Text>
        <Text style={styles.noticeText}>
          This policy describes the current SafeScan project features.
          It does not promise that server logs or third-party records
          are automatically deleted when you clear your local history.
        </Text>
      </View>

      <Text style={styles.footer}>
        SafeScan — Your Digital Safety Companion
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F9FF',
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 35,
    paddingBottom: 22,
  },
  eyebrow: {
    color: '#3978BB',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  heading: {
    color: '#173B67',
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
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 13,
    padding: 17,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5EDF7',
  },
  title: {
    color: '#173B67',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
  },
  notice: {
    backgroundColor: '#FFF4DD',
    marginHorizontal: 20,
    marginTop: 5,
    padding: 16,
    borderRadius: 14,
  },
  noticeTitle: {
    color: '#946200',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 7,
  },
  noticeText: {
    color: '#80652C',
    fontSize: 12,
    lineHeight: 20,
  },
  footer: {
    textAlign: 'center',
    color: '#8492A6',
    fontSize: 11,
    marginTop: 25,
    marginBottom: 35,
  },
});
