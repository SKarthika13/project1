import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { User, MapPin, BookOpen, Calendar, TrendingUp, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { studentProfile, attendanceRecords } from '@/mocks/attendance';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(progressAnim, { toValue: studentProfile.attendancePercentage / 100, duration: 1200, useNativeDriver: false }),
    ]).start();
  }, []);

  const statusIcon = {
    present: { Icon: CheckCircle, color: Colors.success, bg: Colors.successLight, label: 'Present' },
    absent: { Icon: XCircle, color: Colors.danger, bg: Colors.dangerLight, label: 'Absent' },
    late: { Icon: AlertCircle, color: Colors.warning, bg: Colors.warningLight, label: 'Late' },
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#0B1A3E', '#122450']} style={[styles.headerGradient, { paddingTop: insets.top + 16 }]}>
        <Animated.View style={[styles.profileSection, { opacity: fadeAnim }]}>
          <View style={styles.avatar}>
            <User size={32} color={Colors.accent} />
          </View>
          <Text style={styles.name}>{studentProfile.name}</Text>
          <Text style={styles.rollNumber}>{studentProfile.rollNumber}</Text>

          <View style={styles.infoRow}>
            <View style={styles.infoChip}>
              <BookOpen size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoChipText}>{studentProfile.department}</Text>
            </View>
            <View style={styles.infoChip}>
              <Calendar size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoChipText}>{studentProfile.year}</Text>
            </View>
          </View>

          <View style={styles.routeInfo}>
            <MapPin size={14} color={Colors.accent} />
            <Text style={styles.routeInfoText}>Route: Velacherry – OMR</Text>
            <Text style={styles.routeInfoDot}>•</Text>
            <Text style={styles.routeInfoText}>Stop: {studentProfile.selectedStop}</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.attendanceCard}>
          <View style={styles.attendanceHeader}>
            <Text style={styles.sectionTitle}>Attendance Overview</Text>
            <View style={styles.percentBadge}>
              <TrendingUp size={14} color={Colors.success} />
              <Text style={styles.percentText}>{studentProfile.attendancePercentage}%</Text>
            </View>
          </View>

          <View style={styles.progressBarContainer}>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
            </View>
          </View>

          <View style={styles.attendanceStats}>
            <View style={styles.attendanceStat}>
              <Text style={styles.attendanceStatValue}>{studentProfile.totalDays}</Text>
              <Text style={styles.attendanceStatLabel}>Total Days</Text>
            </View>
            <View style={[styles.attendanceStat, styles.attendanceStatMiddle]}>
              <Text style={[styles.attendanceStatValue, { color: Colors.success }]}>{studentProfile.presentDays}</Text>
              <Text style={styles.attendanceStatLabel}>Present</Text>
            </View>
            <View style={styles.attendanceStat}>
              <Text style={[styles.attendanceStatValue, { color: Colors.danger }]}>{studentProfile.totalDays - studentProfile.presentDays}</Text>
              <Text style={styles.attendanceStatLabel}>Absent</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>

        {attendanceRecords.map((record) => {
          const config = statusIcon[record.status];
          const StatusIcon = config.Icon;
          return (
            <View key={record.id} style={styles.recordCard}>
              <View style={[styles.recordIcon, { backgroundColor: config.bg }]}>
                <StatusIcon size={18} color={config.color} />
              </View>
              <View style={styles.recordContent}>
                <View style={styles.recordTop}>
                  <Text style={styles.recordDate}>{new Date(record.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
                  <View style={[styles.recordStatus, { backgroundColor: config.bg }]}>
                    <Text style={[styles.recordStatusText, { color: config.color }]}>{config.label}</Text>
                  </View>
                </View>
                <View style={styles.recordBottom}>
                  <Clock size={12} color={Colors.textMuted} />
                  <Text style={styles.recordTime}>{record.boardingTime}</Text>
                  <Text style={styles.recordRoute}>{record.stopName}</Text>
                </View>
              </View>
            </View>
          );
        })}

        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    paddingBottom: 30,
  },
  profileSection: {
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  name: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  rollNumber: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },
  infoChipText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500' as const,
  },
  routeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,201,167,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  routeInfoText: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '500' as const,
  },
  routeInfoDot: {
    color: Colors.accent,
    fontSize: 10,
  },
  content: {
    paddingHorizontal: 16,
    marginTop: -14,
  },
  attendanceCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
  },
  percentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  percentText: {
    fontSize: 16,
    fontWeight: '800' as const,
    color: Colors.success,
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 4,
  },
  attendanceStats: {
    flexDirection: 'row',
  },
  attendanceStat: {
    flex: 1,
    alignItems: 'center',
  },
  attendanceStatMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.borderLight,
  },
  attendanceStatValue: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  attendanceStatLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  recordCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  recordIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordContent: {
    flex: 1,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  recordDate: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  recordStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  recordStatusText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  recordBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  recordTime: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  recordRoute: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginLeft: 8,
  },
});
