import React, { useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { MapPin, Users, Clock, AlertTriangle, ChevronRight } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { BusRoute } from '@/types/bus';

interface RouteCardProps {
  route: BusRoute;
  onPress: (route: BusRoute) => void;
}

const statusConfig: Record<BusRoute['status'], { color: string; bg: string; label: string }> = {
  'on-time': { color: Colors.success, bg: Colors.successLight, label: 'On Time' },
  'delayed': { color: Colors.danger, bg: Colors.dangerLight, label: 'Delayed' },
  'boarding': { color: Colors.info, bg: Colors.infoLight, label: 'Boarding' },
  'in-transit': { color: Colors.accent, bg: Colors.accentLight, label: 'In Transit' },
  'completed': { color: Colors.textMuted, bg: Colors.borderLight, label: 'Completed' },
  'not-started': { color: Colors.textSecondary, bg: Colors.surfaceAlt, label: 'Not Started' },
};

function RouteCard({ route, onPress }: RouteCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const config = statusConfig[route.status];
  const availableSeats = route.totalCapacity - route.currentOccupancy;
  const occupancyPercent = (route.currentOccupancy / route.totalCapacity) * 100;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [scaleAnim]);

  const seatColor = availableSeats <= 5 ? Colors.danger : availableSeats <= 15 ? Colors.warning : Colors.success;

  return (
    <Pressable
      onPress={() => onPress(route)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      testID={`route-card-${route.id}`}
    >
      <Animated.View style={[styles.card, { transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.header}>
          <View style={styles.routeNumberContainer}>
            <Text style={styles.routeNumber}>{route.routeNumber}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: config.color }]} />
              <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
            </View>
            {route.status === 'delayed' && (
              <View style={styles.delayBadge}>
                <AlertTriangle size={12} color={Colors.danger} />
                <Text style={styles.delayText}>+{route.delayMinutes}m</Text>
              </View>
            )}
          </View>
        </View>

        <Text style={styles.routeName} numberOfLines={2}>{route.name}</Text>

        <View style={styles.stopsPreview}>
          <MapPin size={13} color={Colors.accent} />
          <Text style={styles.stopsText} numberOfLines={1}>
            {route.stops[0]?.name} → {route.stops[route.stops.length - 1]?.name}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.footer}>
          <View style={styles.footerItem}>
            <Users size={14} color={seatColor} />
            <Text style={[styles.footerValue, { color: seatColor }]}>{availableSeats}</Text>
            <Text style={styles.footerLabel}>seats</Text>
          </View>

          <View style={styles.capacityBar}>
            <View style={styles.capacityTrack}>
              <View style={[styles.capacityFill, { width: `${occupancyPercent}%`, backgroundColor: seatColor }]} />
            </View>
            <Text style={styles.capacityText}>{route.currentOccupancy}/{route.totalCapacity}</Text>
          </View>

          <View style={styles.footerItem}>
            <Clock size={14} color={Colors.textSecondary} />
            <Text style={styles.footerValue}>{route.stops[0]?.eta ?? 0}m</Text>
          </View>

          <ChevronRight size={18} color={Colors.textMuted} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default React.memo(RouteCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  routeNumberContainer: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  routeNumber: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  delayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
  },
  delayText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: Colors.danger,
  },
  routeName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    lineHeight: 21,
    marginBottom: 6,
  },
  stopsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 12,
  },
  stopsText: {
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerValue: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  footerLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  capacityBar: {
    flex: 1,
    gap: 2,
  },
  capacityTrack: {
    height: 4,
    backgroundColor: Colors.borderLight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 2,
  },
  capacityText: {
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center' as const,
  },
});
