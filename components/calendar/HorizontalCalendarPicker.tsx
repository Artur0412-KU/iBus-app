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
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { MonthPicker } from '@components/calendar/MonthPicker';
import { BottomSheet } from '@components/ui/BottomSheet';
import { addDays, dateKey, formatDayHeading, startOfDay, startOfWeek } from '@utils/calendar';
import type { HorizontalCalendarPickerProps } from 'types/types';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const fullDateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });

export function HorizontalCalendarPicker({
  selectedDate,
  onDateChange,
  markedDates = [],
}: HorizontalCalendarPickerProps) {
  const [monthOpen, setMonthOpen] = useState(false);
  const [monthSession, setMonthSession] = useState(0);
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const pageWidth = useSharedValue(0);
  const dragX = useSharedValue(0);
  const settling = useSharedValue(false);
  const selectedKey = dateKey(selectedDate);
  const todayKey = dateKey(new Date());
  const marked = new Set(markedDates);

  // The selected date is controlled by the parent. Recenter after its new week is rendered.
  useLayoutEffect(() => {
    cancelAnimation(dragX);
    dragX.set(0);
    settling.set(false);
  }, [selectedKey, dragX, settling]);

  const changeWeek = (direction: number) => {
    onDateChange(addDays(selectedDate, -direction * 7));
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

      const direction = distance > 0 ? 1 : -1;
      settling.set(true);
      dragX.set(
        withTiming(direction * pageWidth.get(), { duration: 220 }, (finished) => {
          if (finished) scheduleOnRN(changeWeek, direction);
        })
      );
    })
    .onFinalize((_event, success) => {
      if (!success && !settling.get()) {
        dragX.set(withSpring(0, { damping: 20, stiffness: 240 }));
      }
    });

  const stripStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: dragX.get() - pageWidth.get() }],
  }));

  const renderWeek = (offset: number) => {
    const weekStart = startOfWeek(addDays(selectedDate, offset * 7));
    const activeKey = dateKey(addDays(selectedDate, offset * 7));
    const week = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));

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
        className="shrink-0 flex-row"
        importantForAccessibility={offset === 0 ? 'auto' : 'no-hide-descendants'}
        accessibilityElementsHidden={offset !== 0}>
        {week.map((day, index) => {
          const key = dateKey(day);
          const selected = key === activeKey;
          return (
            <View key={key} className="flex-1 items-center">
              <Text className="mb-2 text-xs font-medium text-white/90">{weekdays[index]}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Select ${fullDateFormatter.format(day)}`}
                accessibilityState={{ selected }}
                onPress={() => selectDate(day)}
                className={`h-12 w-10 items-center justify-center rounded-xl border ${selected ? 'border-white bg-white' : 'border-white/30 bg-white/5'}`}>
                <Text
                  className={`text-base font-semibold ${selected ? 'text-blue-900' : 'text-white'}`}>
                  {day.getDate()}
                </Text>
                {marked.has(key) ? (
                  <View className="mt-0.5 h-1.5 w-1.5 rounded-full bg-blue-300" />
                ) : (
                  <View className="h-1.5" />
                )}
              </Pressable>
            </View>
          );
        })}
      </View>
    );
  };

  const selectDate = (date: Date) => {
    cancelAnimation(dragX);
    dragX.set(0);
    settling.set(false);
    onDateChange(startOfDay(date));
    setMonthOpen(false);
  };

  return (
    <View className="bg-[#2B44FF] px-4 pb-5 pt-4 md:px-8 md:pb-6 md:pt-6">
      <View className="mx-auto w-full max-w-3xl">
        <View className="mb-6 flex-row items-center justify-between">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go to today"
            onPress={() => selectDate(new Date())}
            className={`min-w-14 rounded-full border border-white/60 px-3 py-2 ${selectedKey === todayKey ? 'bg-white' : 'bg-white/10'}`}>
            <Text
              className={`text-center text-sm font-semibold ${selectedKey === todayKey ? 'text-blue-900' : 'text-white'}`}>
              Today
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Choose month and date, current date ${formatDayHeading(selectedDate)}`}
            onPress={() => {
              setMonthSession((session) => session + 1);
              setMonthOpen(true);
            }}
            className="flex-row items-center gap-1 rounded-full px-2 py-2">
            <Text className="text-base font-semibold text-white">
              {formatDayHeading(selectedDate)}
            </Text>
            <ChevronDown size={18} color="#FFFFFF" />
          </Pressable>
          {Platform.OS === 'web' ? (
            <View className="flex-row items-center gap-1">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous week"
                onPress={() => changeWeek(1)}
                className="rounded-full border border-white/40 bg-white/10 p-1.5">
                <ChevronLeft size={16} color="#FFFFFF" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next week"
                onPress={() => changeWeek(-1)}
                className="rounded-full border border-white/40 bg-white/10 p-1.5">
                <ChevronRight size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : (
            <View className="w-14" />
          )}
        </View>

        {Platform.OS === 'web' ? (
          <View className="w-full">{renderWeek(0)}</View>
        ) : (
          <View
            className="w-full overflow-hidden"
            accessibilityLabel="Swipe to change week"
            accessibilityActions={[
              { name: 'decrement', label: 'Previous week' },
              { name: 'increment', label: 'Next week' },
            ]}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === 'decrement') changeWeek(1);
              if (event.nativeEvent.actionName === 'increment') changeWeek(-1);
            }}
            onLayout={(event) => {
              const width = event.nativeEvent.layout.width;
              pageWidth.set(width);
              setMeasuredWidth(width);
            }}>
            <GestureDetector gesture={pan}>
              <Animated.View
                className="flex-row"
                style={[measuredWidth > 0 ? { width: measuredWidth * 3 } : undefined, stripStyle]}>
                {renderWeek(-1)}
                {renderWeek(0)}
                {renderWeek(1)}
              </Animated.View>
            </GestureDetector>
          </View>
        )}
      </View>

      <BottomSheet visible={monthOpen} title="Choose a date" onClose={() => setMonthOpen(false)}>
        <MonthPicker key={monthSession} selectedDate={selectedDate} onSelect={selectDate} />
      </BottomSheet>
    </View>
  );
}
