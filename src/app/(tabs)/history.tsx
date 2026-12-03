
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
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
  forensics?: unknown;
};

export default function HistoryScreen() {
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const router = useRouter();

  const { colors, resolvedTheme } = useAppTheme();
  const isDark = resolvedTheme === 'dark';

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 20,
      paddingTop: 60,
    },
    heading: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.text,
    },
    subtitle: {
      fontSize: 14,
      color: colors.secondaryText,
      marginTop: 6,
      marginBottom: 20,
    },
    clearButton: {
      alignSelf: 'flex-end',
      paddingVertical: 9,
      paddingHorizontal: 15,
      backgroundColor: isDark ? '#482B35' : '#FDECEC',
      borderRadius: 10,
      marginBottom: 12,
    },
    clearText: {
      color: colors.danger,
      fontWeight: '600',
    },
    list: {
      flexGrow: 1,
      paddingBottom: 20,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 17,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 8,
    },
    type: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
    },
    status: {
      fontSize: 12,
      fontWeight: 'bold',
    },
    date: {
      fontSize: 12,
      color: colors.secondaryText,
      marginTop: 10,
    },
    tapText: {
      color: colors.primary,
      fontSize: 12,
      fontWeight: '600',
      marginTop: 12,
    },
    emptyBox: {
      alignItems: 'center',
      marginTop: 100,
      paddingHorizontal: 20,
    },
    emptyTitle: {
      fontSize: 19,
      fontWeight: 'bold',
      color: colors.text,
    },
    emptyText: {
      fontSize: 14,
      color: colors.secondaryText,
      textAlign: 'center',
      marginTop: 8,
    },
  });

  const loadHistory = useCallback(async () => {
    try {
      const savedHistory = await AsyncStorage.getItem('safescan_history');
      setHistory(savedHistory ? JSON.parse(savedHistory) : []);
    } catch {
      Alert.alert('Error', 'Could not load scan history.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all scan records?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('safescan_history');
              setHistory([]);
            } catch {
              Alert.alert('Error', 'Could not clear history.');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    if (status === 'dangerous') return colors.danger;
    if (status === 'suspicious') return colors.warningText;
    return colors.success;
  };

  const openScanDetails = (item: ScanRecord) => {
    router.push({
      pathname: '/scan-details',
      params: {
        id: item.id,
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Scan History</Text>

      <Text style={styles.subtitle}>
        Review your previous security scans.
      </Text>

      {history.length > 0 && (
        <Pressable style={styles.clearButton} onPress={clearHistory}>
          <Text style={styles.clearText}>Clear History</Text>
        </Pressable>
      )}

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No scans yet</Text>
            <Text style={styles.emptyText}>
              Your previous scan results will appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => openScanDetails(item)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.type}>{item.type} Scan</Text>

              <Text
                style={[
                  styles.status,
                  { color: getStatusColor(item.status) },
                ]}
              >
                {item.status.replace(/_/g, ' ').toUpperCase()}
              </Text>
            </View>

            <Text style={styles.date}>
              {item.date && !Number.isNaN(Date.parse(item.date))
                ? new Date(item.date).toLocaleString()
                : 'Date not available'}
            </Text>

            <Text style={styles.tapText}>Tap to view details ›</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
