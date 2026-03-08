import React, { useRef, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Pressable, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Bus, MapPin, Clock, Users, Gauge, AlertTriangle, Navigation, Phone, CircleDot } from 'lucide-react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import Colors from '@/constants/colors';
import { busRoutes } from '@/mocks/routes';

export default function RouteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const mapRef = useRef<MapView>(null);

  const route = useMemo(() => busRoutes.find(r => r.id === id), [id]);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' && mapRef.current && route && route.stops.length > 0) {
      const timer = setTimeout(() => {
        const coords = route.stops.map(s => ({ latitude: s.latitude, longitude: s.longitude }));
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 60, right: 40, bottom: 40, left: 40 },
          animated: true,
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [route]);

  if (!route) {
    return (
      <View style={styles.errorContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={styles.errorText}>Route not found</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const availableSeats = route.totalCapacity - route.currentOccupancy;
  const seatColor = availableSeats <= 5 ? Colors.danger : availableSeats <= 15 ? Colors.warning : Colors.success;
  const occupancyPercent = (route.currentOccupancy / route.totalCapacity) * 100;

  const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
    'on-time': { color: Colors.success, bg: Colors.successLight, label: 'On Time' },
    'delayed': { color: Colors.danger, bg: Colors.dangerLight, label: 'Delayed' },
    'boarding': { color: Colors.info, bg: Colors.infoLight, label: 'Boarding' },
    'in-transit': { color: Colors.accent, bg: Colors.accentLight, label: 'In Transit' },
    'completed': { color: Colors.textMuted, bg: Colors.borderLight, label: 'Completed' },
    'not-started': { color: Colors.textSecondary, bg: Colors.surfaceAlt, label: 'Not Started' },
  };

  const config = statusConfig[route.status] ?? statusConfig['on-time'];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.mapContainer}>
          {Platform.OS !== 'web' ? (
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{
                latitude: route.busLocation.latitude,
                longitude: route.busLocation.longitude,
                latitudeDelta: 0.1,
                longitudeDelta: 0.1,
              }}
            >
              <Polyline
                coordinates={route.stops.map(s => ({ latitude: s.latitude, longitude: s.longitude }))}
                strokeColor={Colors.mapRoute}
                strokeWidth={4}
              />
              {route.stops.map((stop) => (
                <Marker
                  key={stop.id}
                  coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
                  title={stop.name}
                  description={`ETA: ${stop.eta} min`}
                  pinColor={stop.isPassed ? Colors.textMuted : Colors.accent}
                />
              ))}
              <Marker
                coordinate={{ latitude: route.busLocation.latitude, longitude: route.busLocation.longitude }}
                title={`Bus ${route.busNumber}`}
              >
                <View style={styles.busMarker}>
                  <Bus size={16} color="#FFFFFF" />
                </View>
              </Marker>
            </MapView>
          ) : (
            <View style={[styles.map, styles.webMapPlaceholder]}>
              <Bus size={40} color={Colors.textMuted} />
              <Text style={styles.webMapText}>Live Map (Mobile Only)</Text>
            </View>
          )}

          <Pressable
            style={[styles.backNav, { top: insets.top + 8 }]}
            onPress={() => router.back()}
            hitSlop={12}
          >
            <ArrowLeft size={22} color={Colors.accent} />
          </Pressable>
        </View>

        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <View style={styles.headerSection}>
            <View style={styles.routeIdRow}>
              <View style={styles.routeIdBadge}>
                <Text style={styles.routeIdText}>{route.routeNumber}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: config.bg }]}>
                <View style={[styles.statusDot, { backgroundColor: config.color }]} />
                <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
              </View>
              {route.status === 'delayed' && (
                <View style={styles.delayChip}>
                  <AlertTriangle size={12} color={Colors.danger} />
                  <Text style={styles.delayChipText}>+{route.delayMinutes}m</Text>
                </View>
              )}
            </View>
            <Text style={styles.routeTitle}>{route.name}</Text>
            <Text style={styles.busInfo}>{route.busNumber} • Driver: {route.driverName}</Text>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Clock size={18} color={Colors.info} />
              <Text style={styles.statCardValue}>{route.startTime}</Text>
              <Text style={styles.statCardLabel}>Departure</Text>
            </View>
            <View style={styles.statCard}>
              <Navigation size={18} color={Colors.accent} />
              <Text style={styles.statCardValue}>{route.estimatedEndTime}</Text>
              <Text style={styles.statCardLabel}>ETA Arrival</Text>
            </View>
            <View style={styles.statCard}>
              <Gauge size={18} color={Colors.warning} />
              <Text style={styles.statCardValue}>{route.speed} km/h</Text>
              <Text style={styles.statCardLabel}>Speed</Text>
            </View>
          </View>

          <View style={styles.seatSection}>
            <View style={styles.seatHeader}>
              <Users size={18} color={seatColor} />
              <Text style={styles.seatTitle}>Seating Capacity</Text>
            </View>
            <View style={styles.seatBarRow}>
              <View style={styles.seatBarTrack}>
                <View style={[styles.seatBarFill, { width: `${occupancyPercent}%`, backgroundColor: seatColor }]} />
              </View>
              <Text style={styles.seatBarText}>{route.currentOccupancy}/{route.totalCapacity}</Text>
            </View>
            <View style={styles.seatInfoRow}>
              <Text style={[styles.seatAvailable, { color: seatColor }]}>
                {availableSeats} seats available
              </Text>
              {availableSeats <= 5 && (
                <View style={styles.fullWarning}>
                  <AlertTriangle size={12} color={Colors.danger} />
                  <Text style={styles.fullWarningText}>Almost Full</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.stopsSection}>
            <Text style={styles.sectionTitle}>Stops ({route.stops.length})</Text>
            {route.stops.map((stop, i) => {
              const isCurrent = i === route.currentStopIndex;
              return (
                <View key={stop.id} style={styles.stopRow}>
                  <View style={styles.stopTimeline}>
                    <View style={[
                      styles.stopDot,
                      stop.isPassed && styles.stopDotPassed,
                      isCurrent && styles.stopDotCurrent,
                    ]}>
                      {isCurrent && <Bus size={10} color="#FFFFFF" />}
                    </View>
                    {i < route.stops.length - 1 && (
                      <View style={[styles.stopLine, stop.isPassed && styles.stopLinePassed]} />
                    )}
                  </View>
                  <View style={[styles.stopInfo, isCurrent && styles.stopInfoCurrent]}>
                    <View style={styles.stopInfoLeft}>
                      <Text style={[
                        styles.stopName,
                        stop.isPassed && styles.stopNamePassed,
                        isCurrent && styles.stopNameCurrent,
                      ]}>{stop.name}</Text>
                      {isCurrent && (
                        <View style={styles.currentBadge}>
                          <CircleDot size={10} color={Colors.info} />
                          <Text style={styles.currentBadgeText}>Bus is here</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.stopEta, stop.isPassed && styles.stopEtaPassed]}>
                      {stop.isPassed ? 'Passed' : `${stop.eta}m`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.driverSection}>
            <Text style={styles.sectionTitle}>Driver Info</Text>
            <View style={styles.driverCard}>
              <View style={styles.driverAvatar}>
                <Text style={styles.driverAvatarText}>{route.driverName[0]}</Text>
              </View>
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{route.driverName}</Text>
                <Text style={styles.driverBus}>{route.busNumber}</Text>
              </View>
              <Pressable style={styles.callButton}>
                <Phone size={18} color={Colors.accent} />
              </Pressable>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 18,
    color: Colors.text,
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '600' as const,
  },
  mapContainer: {
    height: 240,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  webMapPlaceholder: {
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  webMapText: {
    fontSize: 16,
    color: Colors.textMuted,
    fontWeight: '600' as const,
  },
  busMarker: {
    backgroundColor: Colors.info,
    borderRadius: 16,
    padding: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  backNav: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  content: {
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Colors.background,
    paddingTop: 24,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  headerSection: {
    marginBottom: 20,
  },
  routeIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  routeIdBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  routeIdText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700' as const,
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
  statusLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  delayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  delayChipText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: Colors.danger,
  },
  routeTitle: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.text,
    marginBottom: 4,
  },
  busInfo: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statCardValue: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  statCardLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  seatSection: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  seatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  seatTitle: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  seatBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  seatBarTrack: {
    flex: 1,
    height: 10,
    backgroundColor: Colors.borderLight,
    borderRadius: 5,
    overflow: 'hidden',
  },
  seatBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  seatBarText: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: Colors.textSecondary,
  },
  seatInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatAvailable: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  fullWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.dangerLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  fullWarningText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.danger,
  },
  stopsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
  },
  stopRow: {
    flexDirection: 'row',
    minHeight: 56,
  },
  stopTimeline: {
    width: 30,
    alignItems: 'center',
  },
  stopDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.border,
    borderWidth: 3,
    borderColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  stopDotPassed: {
    backgroundColor: Colors.textMuted,
  },
  stopDotCurrent: {
    backgroundColor: Colors.info,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 3,
    borderColor: Colors.infoLight,
  },
  stopLine: {
    width: 2,
    flex: 1,
    backgroundColor: Colors.border,
    marginTop: -2,
  },
  stopLinePassed: {
    backgroundColor: Colors.textMuted,
  },
  stopInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingLeft: 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  stopInfoCurrent: {
    backgroundColor: Colors.infoLight,
    borderRadius: 10,
    padding: 10,
    marginLeft: 6,
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  stopInfoLeft: {
    flex: 1,
  },
  stopName: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  stopNamePassed: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  stopNameCurrent: {
    fontWeight: '700' as const,
    color: Colors.info,
    textDecorationLine: 'none',
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  currentBadgeText: {
    fontSize: 11,
    color: Colors.info,
    fontWeight: '600' as const,
  },
  stopEta: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  stopEtaPassed: {
    color: Colors.textMuted,
    fontWeight: '400' as const,
  },
  driverSection: {
    marginBottom: 20,
  },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverAvatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700' as const,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  driverBus: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accentLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
