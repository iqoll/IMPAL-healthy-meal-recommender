// components/FloatingTabBar.tsx
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import type {
  BottomTabDescriptorMap,
  BottomTabNavigationEventMap,
  BottomTabView,
} from '@react-navigation/bottom-tabs';
import type { EventArg, NavigationHelpers, ParamListBase } from '@react-navigation/native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { fonts, shadows } from '@/styles/global';
import {
  TAB_BAR_HEIGHT,
  TAB_BAR_SIDE_MARGIN,
  getTabBarBottom,
} from '@/constants/layout';

const GAP_BETWEEN_BAR_AND_FAB = 12;

type TabEmitter = Pick<
  NavigationHelpers<ParamListBase, BottomTabNavigationEventMap>,
  'emit'
>;

export interface CustomFloatingTabBarProps {
  state: BottomTabViewState;
  descriptors: BottomTabDescriptorMap;
  emitter?: TabEmitter;
  navigateToTab: (routeKey: string) => void;
  insets?: EdgeInsets;
}

export default function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets: propInsets,
}: CustomFloatingTabBarProps) {
  const hookInsets = useSafeAreaInsets();
  const insets = propInsets ?? hookInsets;

  if (!state || !descriptors) {
    return null;
  }

  const activeRoute = state.routes[state.index];
  const activeOptions = descriptors[activeRoute.key]?.options;

  // Hormati `tabBarStyle: { display: 'none' }` (misalnya saat berada di layar chat)
  const rawTabBarStyle = activeOptions?.tabBarStyle as
    | { display?: string }
    | undefined;
  if (rawTabBarStyle?.display === 'none') {
    return null;
  }

  const chatRoute = state.routes.find((r) => r.name === 'chat');
  const navRoutes = state.routes.filter((r) => r.name !== 'chat');

  const renderNavIcon = (
    routeName: string,
    focused: boolean,
    color: string
  ) => {
    switch (routeName) {
      case 'index':
        return (
          <Ionicons
            name={focused ? 'home' : 'home-outline'}
            size={22}
            color={color}
          />
        );
      case 'calendar':
        return (
          <Ionicons
            name={focused ? 'calendar' : 'calendar-outline'}
            size={22}
            color={color}
          />
        );
      case 'meals':
        return (
          <MaterialCommunityIcons
            name="food-fork-drink"
            size={22}
            color={color}
          />
        );
      case 'health':
        return (
          <Ionicons
            name={focused ? 'heart' : 'heart-outline'}
            size={22}
            color={color}
          />
        );
      default:
        return null;
    }
  };

  const handlePress = (routeKey: string, isFocused: boolean) => {
    const event = emitter?.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    }) as EventArg<'tabPress', true> | undefined;

    if (!isFocused && !event?.defaultPrevented) {
      navigateToTab(routeKey);
    }
  };

  const handleLongPress = (routeKey: string) => {
    emitter?.emit({
      type: 'tabLongPress',
      target: routeKey,
    });
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: getTabBarBottom(insets.bottom),
          left: TAB_BAR_SIDE_MARGIN,
          right: TAB_BAR_SIDE_MARGIN,
        },
      ]}
    >
      {/* 1. Pil Navigasi Utama (Home, Calendar, Meals, Health) */}
      <View
        style={[
          styles.pillContainer,
          { height: TAB_BAR_HEIGHT, borderRadius: TAB_BAR_HEIGHT / 2 },
          // shadows.tabBar,
        ]}
      >
        {navRoutes.map((route) => {
          const isFocused = state.routes[state.index]?.key === route.key;
          const options = descriptors[route.key]?.options;
          const label =
            typeof options?.title === 'string' ? options.title : route.name;

          const color = isFocused ? '#FFFFFF' : '#9CA3AF';

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options?.tabBarAccessibilityLabel}
              onPress={() => handlePress(route.key, isFocused)}
              onLongPress={() => handleLongPress(route.key)}
              activeOpacity={0.8}
              style={styles.tabItem}
            >
              {renderNavIcon(route.name, isFocused, color)}
              <Text
                numberOfLines={1}
                allowFontScaling={false}
                style={[styles.tabLabel, { color }]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 2. Tombol Bulat AI Terpisah di Sebelah Kanan */}
      {chatRoute && (
        <TouchableOpacity
          key={chatRoute.key}
          accessibilityRole="button"
          accessibilityLabel="NutriAI Chat"
          onPress={() => {
            const isFocused = state.routes[state.index]?.key === chatRoute.key;
            handlePress(chatRoute.key, isFocused);
          }}
          onLongPress={() => handleLongPress(chatRoute.key)}
          activeOpacity={0.85}
          style={[
            styles.aiFab,
            {
              width: TAB_BAR_HEIGHT,
              height: TAB_BAR_HEIGHT,
              borderRadius: TAB_BAR_HEIGHT / 2,
            },
            // shadows.tabBar,
          ]}
        >
          <Image
            source={require('@/assets/images/AI Sparkle.png')}
            style={styles.aiIcon}
            resizeMode="contain"
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP_BETWEEN_BAR_AND_FAB,
  },
  pillContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#0A130F',
    paddingHorizontal: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: fonts.semiBold,
  },
  aiFab: {
    backgroundColor: '#0A130F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiIcon: {
    width: 50,
    height: 50,
  },
});