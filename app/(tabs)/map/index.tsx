import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { Bus, Navigation, ChevronDown, Clock, Users, Gauge } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { busRoutes } from '@/mocks/routes';
import { BusRoute } from '@/types/bus';

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const [selectedRoute, setSelectedRoute] = useState<BusRoute>(busRoutes[0]);
  const [showRouteList, setShowRouteList] = useState(false);
  const sheetAnim = useRef(new Animated.Value(0)).current;
  const mapRef = useRef<MapView>(null);

  const busAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(busAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(busAnim, { toValue: 0, duration: 1500, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    Animated.spring(sheetAnim, { toValue: 1, useNativeDriver: true }).start();
  }, [selectedRoute]);

  const fitToRoute = useCallback(() => {
    if (mapRef.current && selectedRoute.stops.length > 0) {
      const coords = selectedRoute.stops.map(s => ({ latitude: s.latitude, longitude: s.longitude }));
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 100, right: 60, bottom: 300, left: 60 },
        animated: true,
      });
    }
  }, [selectedRoute]);

  useEffect(() => {
    const timer = setTimeout(fitToRoute, 500);
    return () => clearTimeout(timer);
  }, [selectedRoute, fitToRoute]);

  const availableSeats = selectedRoute.totalCapacity - selectedRoute.currentOccupancy;
  const seatColor = availableSeats <= 5 ? Colors.danger : availableSeats <= 15 ? Colors.warning : Colors.success;

  const statusConfig: Record<string, { color: string; label: string }> = {
    'on-time': { color: Colors.success, label: 'On Time' },
    'delayed': { color: Colors.danger, label: 'Delayed' },
    'boarding': { color: Colors.info, label: 'Boarding' },
    'in-transit': { color: Colors.accent, label: 'In Transit' },
    'completed': { color: Colors.textMuted, label: 'Completed' },
    'not-started': { color: Colors.textSecondary, label: 'Not Started' },
  };

  const currentStatus = statusConfig[selectedRoute.status] ?? statusConfig['on-time'];

  return (
    <View style={styles.container}>
      {Platform.OS !== 'web' ? (
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          initialRegion={{
            latitude: selectedRoute.busLocation.latitude,
            longitude: selectedRoute.busLocation.longitude,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08,
          }}
          showsUserLocation
          showsMyLocationButton={false}
        >
          <Polyline
            coordinates={selectedRoute.stops.map(s => ({ latitude: s.latitude, longitude: s.longitude }))}
            strokeColor={Colors.mapRoute}
            strokeWidth={4}
          />
          {selectedRoute.stops.map((stop, i) => (
            <Marker
              key={stop.id}
              coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
              title={stop.name}
              description={`ETA: ${stop.eta} min`}
              pinColor={stop.isPassed ? Colors.textMuted : Colors.accent}
            />
          ))}
          <Marker
            coordinate={{
              latitude: selectedRoute.busLocation.latitude,
              longitude: selectedRoute.busLocation.longitude,
            }}
            title={`Bus ${selectedRoute.busNumber}`}
            description={`Speed: ${selectedRoute.speed} km/h`}
          >
            <View style={styles.busMarker}>
              <Bus size={18} color="#FFFFFF" />
            </View>
          </Marker>
        </MapView>
      ) : (
        <View style={[StyleSheet.absoluteFillObject, styles.webMapFallback]}>
          <Bus size={48} color={Colors.textMuted} />
          <Text style={styles.webMapText}>Map View</Text>
          <Text style={styles.webMapSubtext}>Open on mobile for live GPS tracking</Text>
          <View style={styles.webStopsList}>
            {selectedRoute.stops.map((stop, i) => (
              <View key={stop.id} style={styles.webStopItem}>
                <View style={[styles.webStopDot, stop.isPassed && styles.webStopDotPassed]} />
                {i < selectedRoute.stops.length - 1 && <View style={styles.webStopLine} />}
                <Text style={[styles.webStopName, stop.isPassed && styles.webStopNamePassed]}>{stop.name}</Text>
                <Text style={styles.webStopEta}>{stop.eta}m</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={[styles.topBar, { top: insets.top + 8 }]}>
        <Pressable style={styles.routeSelector} onPress={() => setShowRouteList(!showRouteList)}>
          <View style={styles.routeSelectorLeft}>
            <View style={styles.routeBadge}>
              <Text style={styles.routeBadgeText}>{selectedRoute.routeNumber}</Text>
            </View>
            <View style={styles.routeSelectorInfo}>
              <Text style={styles.routeSelectorName} numberOfLines={1}>{selectedRoute.name}</Text>
              <Text style={styles.routeSelectorBus}>{selectedRoute.busNumber}</Text>
            </View>
          </View>
          <ChevronDown size={20} color={Colors.textSecondary} />
        </Pressable>
      </View>

      {showRouteList && (
        <View style={[styles.routeDropdown, { top: insets.top + 68 }]}>
          <ScrollView style={styles.routeDropdownScroll} showsVerticalScrollIndicator={false}>
            {busRoutes.map(route => (
              <Pressable
                key={route.id}
                style={[styles.routeDropdownItem, selectedRoute.id === route.id && styles.routeDropdownItemActive]}
                onPress={() => { setSelectedRoute(route); setShowRouteList(false); }}
              >
                <Text style={styles.routeDropdownNumber}>{route.routeNumber}</Text>
                <Text style={styles.routeDropdownName} numberOfLines={1}>{route.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <Animated.View style={[styles.bottomSheet, {
        transform: [{ translateY: sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [200, 0] }) }],
      }]}>
        <View style={styles.sheetHandle} />

        <View style={styles.sheetHeader}>
          <View style={styles.sheetStatusRow}>
            <View style={[styles.sheetStatusDot, { backgroundColor: currentStatus.color }]} />
            <Text style={[styles.sheetStatusText, { color: currentStatus.color }]}>{currentStatus.label}</Text>
            {selectedRoute.status === 'delayed' && (
              <Text style={styles.sheetDelay}>+{selectedRoute.delayMinutes}m delay</Text>
            )}
          </View>
          <Text style={styles.sheetDriver}>Driver: {selectedRoute.driverName}</Text>
        </View>

        <View style={styles.sheetStats}>
          <View style={styles.sheetStatItem}>
            <Clock size={16} color={Colors.info} />
            <Text style={styles.sheetStatValue}>{selectedRoute.stops[selectedRoute.currentStopIndex]?.eta ?? 0}m</Text>
            <Text style={styles.sheetStatLabel}>Next Stop</Text>
          </View>
          <View style={styles.sheetStatDivider} />
          <View style={styles.sheetStatItem}>
            <Users size={16} color={seatColor} />
            <Text style={[styles.sheetStatValue, { color: seatColor }]}>{availableSeats}</Text>
            <Text style={styles.sheetStatLabel}>Seats Left</Text>
          </View>
          <View style={styles.sheetStatDivider} />
          <View style={styles.sheetStatItem}>
            <Gauge size={16} color={Colors.accent} />
            <Text style={styles.sheetStatValue}>{selectedRoute.speed}</Text>
            <Text style={styles.sheetStatLabel}>km/h</Text>
          </View>
        </View>

        <View style={styles.nextStopBanner}>
          <Navigation size={14} color={Colors.accent} />
          <Text style={styles.nextStopText}>
            Next: <Text style={styles.nextStopName}>{selectedRoute.stops[selectedRoute.currentStopIndex]?.name ?? 'N/A'}</Text>
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  webMapFallback: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    gap: 8,
    padding: 20,
  },
  webMapText: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginTop: 8,
  },
  webMapSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  webStopsList: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: 20,
  },
  webStopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  webStopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.accent,
    borderWidth: 2,
    borderColor: Colors.background,
    zIndex: 2,
  },
  webStopDotPassed: {
    backgroundColor: Colors.textMuted,
  },
  webStopLine: {
    position: 'absolute',
    left: 5,
    top: 22,
    width: 2,
    height: 30,
    backgroundColor: Colors.border,
  },
  webStopName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500' as const,
    color: Colors.text,
  },
  webStopNamePassed: {
    color: Colors.textMuted,
  },
  webStopEta: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600' as const,
  },
  busMarker: {
    backgroundColor: Colors.info,
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
  },
  routeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  routeSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  routeBadge: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  routeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700' as const,
  },
  routeSelectorInfo: {
    flex: 1,
  },
  routeSelectorName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  routeSelectorBus: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  routeDropdown: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 20,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    maxHeight: 300,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  routeDropdownScroll: {
    padding: 8,
  },
  routeDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
    gap: 10,
  },
  routeDropdownItemActive: {
    backgroundColor: Colors.accentLight,
  },
  routeDropdownNumber: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.primary,
    width: 36,
  },
  routeDropdownName: {
    flex: 1,
    fontSize: 13,
    color: Colors.text,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    marginBottom: 16,
  },
  sheetStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  sheetStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sheetStatusText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  sheetDelay: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '500' as const,
    marginLeft: 4,
  },
  sheetDriver: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  sheetStats: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
  },
  sheetStatItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  sheetStatValue: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  sheetStatLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  sheetStatDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  nextStopBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.accentLight,
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  nextStopText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  nextStopName: {
    fontWeight: '700' as const,
    color: Colors.accent,
  },
});
