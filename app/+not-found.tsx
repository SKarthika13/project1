import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import Colors from '@/constants/colors';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <MapPin size={48} color={Colors.textMuted} />
        <Text style={styles.title}>Route not found</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Back to Routes</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: Colors.background,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  link: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: Colors.primary,
    borderRadius: 10,
  },
  linkText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600' as const,
  },
});
