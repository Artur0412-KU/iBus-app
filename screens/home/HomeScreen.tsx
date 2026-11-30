import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HorizontalCalendarPicker } from '@components/calendar/HorizontalCalendarPicker';
import { dateKey, startOfDay } from '@utils/calendar';
import Assignment from '@components/assignment/Assignment';
import data from '../../data/data.json';

export default function HomeScreen() {
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [assignments, setAssignments] = useState(() => data.assignments);

  const handleStatusChange = (id: string, newStatus: string) => {
    const target = data.assignments.find((item) => item.id === id);
    if (target) {
      target.status = newStatus;
      target.updatedAt = new Date().toISOString();
    }
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus, updatedAt: new Date().toISOString() } : item
      )
    );
  };

  const filteredAssignments = useMemo(() => {
    const selectedKey = dateKey(selectedDate);
    return assignments.filter((item) => item.start.time.slice(0, 10) === selectedKey);
  }, [assignments, selectedDate]);

  return (
    <SafeAreaView className="flex-1 bg-[#2B44FF]" edges={['top', 'left', 'right']}>
      <HorizontalCalendarPicker selectedDate={selectedDate} onDateChange={setSelectedDate} />
      <View className="flex-1 rounded-t-[28px] bg-white pt-1.5">
        <ScrollView contentContainerClassName="mx-auto w-full max-w-3xl gap-4 rounded-t-[28px] p-5 pb-[90px] md:px-8 md:py-6">
          <Text className="text-2xl font-semibold">Assignments</Text>
          {filteredAssignments.length > 0 ? (
            filteredAssignments.map((assignment) => (
              <Assignment key={assignment.id} {...assignment} onStatusChange={handleStatusChange} />
            ))
          ) : (
            <View className="items-center justify-center py-12">
              <Text className="text-muted text-[15px]">No assignments for this day</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
