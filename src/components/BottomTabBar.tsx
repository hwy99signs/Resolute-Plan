import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, BarChart3, Plus, Calendar, User } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import { getIconSize, getSpacing } from '../utils/responsive';

export default function BottomTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors, isDarkMode } = useTheme();
  const insets = useSafeAreaInsets();

  const tabs = [
    { id: 'home', label: 'Home', Icon: Home, route: '/dashboard' },
    { id: 'insight', label: 'Progress', Icon: BarChart3, route: '/insights' },
    { id: 'create', label: 'Create', Icon: Plus, route: '/create-choice' },
    { id: 'daily', label: 'Today', Icon: Calendar, route: '/daily' },
    { id: 'profile', label: 'Profile', Icon: User, route: '/profile' },
  ];

  const isActive = (route: string) => {
    if (route === '/dashboard') return pathname === '/dashboard' || pathname === '/';
    return pathname === route || pathname.startsWith(route + '/');
  };

  const iconSize = getIconSize(21);
  const horizontalPadding = getSpacing(12);
  const bottomPadding = Math.max(insets.bottom, getSpacing(6));

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        paddingBottom: bottomPadding,
        paddingHorizontal: horizontalPadding,
      }
    ]}>
      {tabs.map((tab) => {
        const active = isActive(tab.route);
        const IconComponent = tab.Icon;
        const isCreate = tab.id === 'create';

        return (
          <TouchableOpacity
            key={tab.id}
            accessibilityRole="button"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: active }}
            style={styles.tab}
            onPress={() => router.push(tab.route as any)}
            activeOpacity={0.78}
          >
            <View style={[
              styles.iconContainer,
              active && !isCreate && { backgroundColor: colors.primaryLight },
              isCreate && styles.createButton,
            ]}>
              <IconComponent
                size={iconSize}
                color={isCreate ? '#06130C' : active ? colors.primary : colors.textSecondary}
                strokeWidth={active || isCreate ? 2.6 : 2}
              />
            </View>
            <Text style={[
              styles.label,
              { color: active ? colors.primary : colors.textSecondary },
              active && styles.activeLabel,
            ]}>{tab.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 8,
    paddingVertical: 7,
    marginHorizontal: 14,
    marginBottom: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    paddingVertical: 2,
    gap: 3,
  },
  iconContainer: {
    width: 34,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  createButton: {
    backgroundColor: '#19C66A',
    width: 38,
    height: 34,
    borderRadius: 12,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  activeLabel: {
    fontWeight: '700',
  },
});
