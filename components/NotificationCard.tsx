import React, { useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { Bell, MapPin, AlertTriangle, Users, CheckCircle } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Notification } from '@/types/bus';

interface NotificationCardProps {
  notification: Notification;
  onPress: (notification: Notification) => void;
}

const iconMap = {
  reminder: { Icon: Bell, color: Colors.info, bg: Colors.infoLight },
  arrival: { Icon: MapPin, color: Colors.accent, bg: Colors.accentLight },
  delay: { Icon: AlertTriangle, color: Colors.danger, bg: Colors.dangerLight },
  full: { Icon: Users, color: Colors.warning, bg: Colors.warningLight },
  attendance: { Icon: CheckCircle, color: Colors.success, bg: Colors.successLight },
};

function NotificationCard({ notification, onPress }: NotificationCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const config = iconMap[notification.type];
  const IconComponent = config.Icon;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  }, [scaleAnim]);

  return (
    <Pressable onPress={() => onPress(notification)} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View style={[styles.card, !notification.read && styles.unread, { transform: [{ scale: scaleAnim }] }]}>
        {!notification.read && <View style={styles.unreadDot} />}
        <View style={[styles.iconContainer, { backgroundColor: config.bg }]}>
          <IconComponent size={20} color={config.color} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.message} numberOfLines={2}>{notification.message}</Text>
          <Text style={styles.time}>{notification.time}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default React.memo(NotificationCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unread: {
    backgroundColor: Colors.surfaceAlt,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  unreadDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.info,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 3,
  },
  message: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 4,
  },
  time: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});
