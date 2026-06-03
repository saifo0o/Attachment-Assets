import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface UserAvatarProps {
  name: string;
  avatarColor: string;
  size?: number;
  fontSize?: number;
}

export function UserAvatar({ name, avatarColor, size = 44, fontSize = 16 }: UserAvatarProps) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: avatarColor,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#FFFFFF',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
});
