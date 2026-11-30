import { useEffect } from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Portal } from '@gorhom/portal';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SafeAreaView } from 'react-native-safe-area-context';
import X from 'lucide-react-native/icons/x';
import type { BottomSheetProps } from 'types/types';

export function BottomSheet({ visible, title, onClose, children }: BottomSheetProps) {
  const { height } = useWindowDimensions();
  const translateY = useSharedValue(height);
  const backdropOpacity = useSharedValue(0);
  const dismissing = useSharedValue(false);

  useEffect(() => {
    if (visible) {
      dismissing.set(false);
      translateY.set(withTiming(0, { duration: 260 }));
      backdropOpacity.set(withTiming(1, { duration: 260 }));
    } else {
      dismissing.set(true);
      backdropOpacity.set(withTiming(0, { duration: 220 }));
      translateY.set(withTiming(height, { duration: 220 }));
    }
  }, [visible, height, translateY, backdropOpacity, dismissing]);

  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [visible, onClose]);

  const handlePan = Gesture.Pan()
    .activeOffsetY(12)
    .failOffsetX([-20, 20])
    .onUpdate((event) => {
      if (dismissing.get()) return;
      translateY.set(Math.max(0, event.translationY));
    })
    .onEnd((event) => {
      if (dismissing.get()) return;
      if (event.translationY > 100 || event.velocityY > 650) {
        dismissing.set(true);
        scheduleOnRN(onClose);
      } else {
        translateY.set(withSpring(0, { damping: 22, stiffness: 240 }));
      }
    })
    .onFinalize((_event, success) => {
      if (!success && !dismissing.get()) {
        translateY.set(withSpring(0, { damping: 22, stiffness: 240 }));
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdropOpacity.get() }));

  if (Platform.OS === 'web') {
    if (!visible) return null;
    return (
      <Portal>
        <View className="absolute inset-0 z-50 justify-end">
          <Pressable
            className="absolute inset-0 bg-black/40"
            accessibilityRole="button"
            accessibilityLabel="Close month picker"
            onPress={onClose}
          />
          <View className="mx-auto max-h-[85%] w-full max-w-lg rounded-t-3xl bg-white pt-3 shadow-xl">
            <View className="flex-row items-center justify-between px-5 pb-2">
              <Text className="text-lg font-semibold">{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close month picker"
                onPress={onClose}
                className="rounded-full bg-blue-50 p-2">
                <X size={20} color="#1E3A8A" />
              </Pressable>
            </View>
            <ScrollView bounces={false} contentContainerClassName="px-4 pb-4">
              {children}
            </ScrollView>
          </View>
        </View>
      </Portal>
    );
  }

  return (
    <Portal>
      <View
        className="absolute inset-0"
        pointerEvents={visible ? 'box-none' : 'none'}
        importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
        accessibilityElementsHidden={!visible}>
        <Animated.View className="absolute inset-0 bg-black/40" style={backdropStyle}>
          <Pressable
            className="flex-1"
            accessibilityRole="button"
            accessibilityLabel="Close month picker"
            onPress={onClose}
          />
        </Animated.View>
        <Animated.View
          className="absolute inset-x-0 bottom-0 mx-auto max-h-[85%] w-full max-w-lg rounded-t-3xl bg-white"
          style={sheetStyle}
          accessibilityViewIsModal>
          <SafeAreaView edges={['bottom']} className="max-h-full">
            <GestureDetector gesture={handlePan}>
              <View
                className="items-center py-3"
                accessible
                accessibilityLabel="Drag down to close date picker">
                <View className="h-1.5 w-10 rounded-full bg-slate-300" />
              </View>
            </GestureDetector>
            <View className="flex-row items-center justify-between px-5 pb-2">
              <Text className="text-lg font-semibold">{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close month picker"
                onPress={onClose}
                className="rounded-full bg-blue-50 p-2">
                <X size={20} color="#1E3A8A" />
              </Pressable>
            </View>
            <ScrollView bounces={false} contentContainerClassName="px-4 pb-4">
              {children}
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Portal>
  );
}
