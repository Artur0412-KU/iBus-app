import { useLayoutEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { addDays, dateKey, startOfWeek } from '@utils/calendar';
import type { MonthPickerProps } from 'types/types';

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const fullDateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });

export function MonthPicker({ selectedDate, onSelect }: MonthPickerProps) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const pageWidth = useSharedValue(0);
  const dragX = useSharedValue(0);
  const settling = useSharedValue(false);
  const selectedKey = dateKey(selectedDate);
  const monthKey = `${visibleMonth.getFullYear()}-${visibleMonth.getMonth()}`;

  // Swap the three rendered pages after a completed transition, then recenter.
  useLayoutEffect(() => {
    cancelAnimation(dragX);
    dragX.set(0);
    settling.set(false);
  }, [monthKey, dragX, settling]);

  const commitMonth = (offset: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  };

  const slideMonth = (offset: number) => {
    if (settling.get()) return;
    if (pageWidth.get() === 0) {
      commitMonth(offset);
      return;
    }
    settling.set(true);
    dragX.set(
      withTiming(-offset * pageWidth.get(), { duration: 220 }, (finished) => {
        if (finished) scheduleOnRN(commitMonth, offset);
      })
    );
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      if (settling.get() || pageWidth.get() === 0) return;
      dragX.set(Math.max(-pageWidth.get(), Math.min(pageWidth.get(), event.translationX)));
    })
    .onEnd((event) => {
      if (settling.get() || pageWidth.get() === 0) return;
      const distance = dragX.get();
      const shouldChange =
        Math.abs(distance) > pageWidth.get() * 0.25 ||
        (Math.abs(distance) > 12 && Math.abs(event.velocityX) > 700);

      if (!shouldChange) {
        dragX.set(withSpring(0, { damping: 20, stiffness: 240 }));
        return;
      }

      const offset = distance > 0 ? -1 : 1;
      settling.set(true);
      dragX.set(
        withTiming(-offset * pageWidth.get(), { duration: 220 }, (finished) => {
          if (finished) scheduleOnRN(commitMonth, offset);
        })
      );
    })
    .onFinalize((_event, success) => {
      if (!success && !settling.get()) {
        dragX.set(withSpring(0, { damping: 20, stiffness: 240 }));
      }
    });

  const stripStyle = useAnimatedStyle(() => ({
    opacity: pageWidth.get() > 0 ? 1 : 0,
    transform: [{ translateX: dragX.get() - pageWidth.get() }],
  }));

  const renderMonth = (offset: number) => {
    const month = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    const firstCell = startOfWeek(month);
    const cells = Array.from({ length: 42 }, (_, index) => addDays(firstCell, index));

    return (
      <View
        key={offset}
        style={
          Platform.OS === 'web'
            ? { width: '100%' }
            : measuredWidth > 0
              ? { width: measuredWidth }
              : { width: '100%' }
        }
        className="shrink-0"
        importantForAccessibility={offset === 0 ? 'auto' : 'no-hide-descendants'}
        accessibilityElementsHidden={offset !== 0}>
        {Array.from({ length: 6 }, (_, row) => (
          <View key={row} className="mt-2 flex-row">
            {cells.slice(row * 7, row * 7 + 7).map((day) => {
              const key = dateKey(day);
              const selected = key === selectedKey;
              const outsideMonth = day.getMonth() !== month.getMonth();
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={fullDateFormatter.format(day)}
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(day)}
                  className={`h-10 flex-1 items-center justify-center rounded-xl ${selected ? 'bg-[#2B44FF]' : ''}`}>
                  <Text
                    className={`text-sm ${selected ? 'font-semibold text-white' : outsideMonth ? 'text-slate-300' : 'text-blue-900'}`}>
                    {day.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View className="rounded-2xl bg-white p-4">
      <View className="mb-4 flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={() => (Platform.OS === 'web' ? commitMonth(-1) : slideMonth(-1))}
          className="rounded-full bg-blue-50 p-2">
          <ChevronLeft size={20} color="#1E3A8A" />
        </Pressable>
        <Text className="text-lg font-semibold text-blue-900">
          {monthFormatter.format(visibleMonth)}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={() => (Platform.OS === 'web' ? commitMonth(1) : slideMonth(1))}
          className="rounded-full bg-blue-50 p-2">
          <ChevronRight size={20} color="#1E3A8A" />
        </Pressable>
      </View>
      <View className="flex-row">
        {weekdays.map((weekday, index) => (
          <Text key={index} className="flex-1 text-center text-xs font-medium text-slate-500">
            {weekday}
          </Text>
        ))}
      </View>
      {Platform.OS === 'web' ? (
        <View className="w-full">{renderMonth(0)}</View>
      ) : (
        <View
          className="w-full overflow-hidden"
          accessibilityLabel="Swipe to change month"
          accessibilityActions={[
            { name: 'decrement', label: 'Previous month' },
            { name: 'increment', label: 'Next month' },
          ]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === 'decrement') slideMonth(-1);
            if (event.nativeEvent.actionName === 'increment') slideMonth(1);
          }}
          onLayout={(event) => {
            const width = event.nativeEvent.layout.width;
            pageWidth.set(width);
            setMeasuredWidth(width);
          }}>
          <GestureDetector gesture={pan}>
            <Animated.View
              className="flex-row"
              style={[
                measuredWidth > 0 ? { width: measuredWidth * 3 } : undefined,
                stripStyle,
              ]}>
              {renderMonth(-1)}
              {renderMonth(0)}
              {renderMonth(1)}
            </Animated.View>
          </GestureDetector>
        </View>
      )}
    </View>
  );
}
