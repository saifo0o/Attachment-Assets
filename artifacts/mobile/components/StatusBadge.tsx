import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LeaveStatus } from '@/types';

interface StatusBadgeProps {
  status: LeaveStatus;
  small?: boolean;
}

const CONFIG: Record<LeaveStatus, { label: string; bg: string; text: string }> = {
  pending: { label: 'Pending', bg: '#FEF3C7', text: '#92400E' },
  approved: { label: 'Approved', bg: '#D1FAE5', text: '#065F46' },
  rejected: { label: 'Rejected', bg: '#FEE2E2', text: '#991B1B' },
};

export function StatusBadge({ status, small = false }: StatusBadgeProps) {
  const cfg = CONFIG[status];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }, small && styles.small]}>
      <Text style={[styles.text, { color: cfg.text }, small && styles.smallText]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  small: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
  },
  smallText: {
    fontSize: 11,
  },
});
