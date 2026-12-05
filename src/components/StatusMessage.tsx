import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { CampusColors } from '@/constants/colors';

type StatusMessageProps = {
  title: string;
  message?: string;
  icon?: string;
  loading?: boolean; // show a spinner instead of the icon
  tone?: 'neutral' | 'error';
};

// One card used for loading, error and empty states so they look consistent.
export default function StatusMessage({
  title,
  message,
  icon,
  loading = false,
  tone = 'neutral',
}: StatusMessageProps) {
  return (
    <View
      style={[styles.card, tone === 'error' && styles.cardError]}
      accessibilityRole={tone === 'error' ? 'alert' : undefined}>
      {loading ? (
        <ActivityIndicator size="large" color={CampusColors.primary} />
      ) : (
        icon && <Text style={styles.icon}>{icon}</Text>
      )}
      <Text style={[styles.title, tone === 'error' && styles.titleError]}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: CampusColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CampusColors.border,
    padding: 24,
    gap: 8,
  },
  cardError: {
    borderColor: '#F2B8B5',
    backgroundColor: '#FDF2F1',
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: CampusColors.text,
    textAlign: 'center',
  },
  titleError: {
    color: CampusColors.danger,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: CampusColors.textMuted,
  },
});
