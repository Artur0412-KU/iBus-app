import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, Text, View } from 'react-native';
import { ArrowRight, Bus, ChevronDown, ChevronUp, User, Users } from 'lucide-react-native';
import { formatTime } from '@utils/formatTime';
import { saveDataJson } from '@utils/saveDataJson';
import { AssignmentProps } from 'types/types';
import data from '../../data/data.json';
import { STATUS_CONFIG } from '@constants/statusConfig';

export default function Assignment({
  id,
  type,
  client,
  bus,
  start,
  end,
  passengers,
  itinerary,
  status,
  onStatusChange,
}: AssignmentProps) {
  const [expanded, setExpanded] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(status);
  const [webStatusOpen, setWebStatusOpen] = useState(false);

  useEffect(() => {
    setCurrentStatus(status);
  }, [status]);

  const startTime = formatTime(start.time);
  const endTime = formatTime(end.time);
  const hasMoreItinerary = itinerary.length > 2;
  const statusInfo = STATUS_CONFIG[currentStatus] ?? STATUS_CONFIG.not_started;
  const StatusIcon = statusInfo.Icon;

  const updateStatus = (newStatus: string) => {
    setCurrentStatus(newStatus);
    setWebStatusOpen(false);
    const target = data.assignments.find((item) => item.id === id);
    if (target) {
      target.status = newStatus;
      target.updatedAt = new Date().toISOString();
      void saveDataJson();
    }
    onStatusChange?.(id, newStatus);
  };

  const handleChangeStatus = () => {
    if (Platform.OS === 'web') {
      setWebStatusOpen((prev) => !prev);
      return;
    }

    Alert.alert('Change status', `Current status: ${statusInfo.label}`, [
      {
        text: 'Not started',
        onPress: () => updateStatus('not_started'),
      },
      {
        text: 'In progress',
        onPress: () => updateStatus('in_progress'),
      },
      {
        text: 'Completed',
        onPress: () => updateStatus('completed'),
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };

  return (
    <View className="relative overflow-hidden rounded-[26px] bg-[#0B0E14] p-5">
      <View className="flex-row items-start justify-between gap-2">
        <View className="flex-col items-start gap-2">
          <View className="rounded-[10px] bg-[#1E222B] px-3 py-1.5">
            <Text className="text-[13px] font-medium capitalize text-[#E5E7EB]">{type}</Text>
          </View>
          <View
            className={`flex-row items-center gap-1.5 rounded-[10px] border px-2.5 py-1.5 ${statusInfo.bgClass} ${statusInfo.borderClass}`}>
            <StatusIcon size={14} color={statusInfo.iconColor} />
            <Text className={`text-[12px] font-medium ${statusInfo.textClass}`}>
              {statusInfo.label}
            </Text>
          </View>
        </View>
        <View className="flex flex-row items-center gap-2 px-3 py-1.5">
          <User color="white" size={16} />
          <Text className="text-[13px] font-medium text-[#E5E7EB]">{client}</Text>
        </View>
      </View>

      <View className="mt-4 flex-row items-baseline gap-2.5">
        <Text className="font-mono text-[42px] font-semibold leading-[48px] tracking-tight text-white">
          {startTime}
        </Text>
        <View className="flex-row items-center gap-1.5 pb-1">
          <ArrowRight size={17} color="#7A8191" strokeWidth={2} />
          <Text className="font-mono text-[20px] font-normal text-[#7A8191]">{endTime}</Text>
        </View>
      </View>

      <View className="mt-4">
        {expanded && hasMoreItinerary ? (
          <View>
            {itinerary.map((item, index) => {
              const isFirst = index === 0;
              const isLast = index === itinerary.length - 1;

              return (
                <React.Fragment key={`${item.time}-${item.stop}-${index}`}>
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-1 flex-row items-center gap-3">
                      {isFirst ? (
                        <View className="h-3.5 w-3.5 rounded-full border-[3.5px] border-white bg-[#0B0E14]" />
                      ) : isLast ? (
                        <View className="h-3.5 w-3.5 rounded-full bg-[#4F6BFF]" />
                      ) : (
                        <View className="ml-[2px] mr-[2px] h-2.5 w-2.5 rounded-full bg-[#7A8191]" />
                      )}
                      <Text className="flex-1 text-[16px] font-normal text-[#F3F4F6]">
                        {item.stop}
                      </Text>
                    </View>
                    <Text className="font-mono text-[13px] text-[#7A8191]">{item.time}</Text>
                  </View>

                  {!isLast && <View className="my-1 ml-[6px] h-3.5 w-[2px] bg-[#2C3240]" />}
                </React.Fragment>
              );
            })}
          </View>
        ) : (
          <View>
            <View className="flex-row items-center gap-3">
              <View className="h-3.5 w-3.5 rounded-full border-[3.5px] border-white bg-[#0B0E14]" />
              <Text className="text-[16px] font-normal text-[#F3F4F6]">{start.place}</Text>
            </View>

            <View className="my-1 ml-[6px] h-3.5 w-[2px] bg-[#2C3240]" />

            <View className="flex-row items-center gap-3">
              <View className="h-3.5 w-3.5 rounded-full bg-[#4F6BFF]" />
              <Text className="text-[16px] font-normal text-[#F3F4F6]">{end.place}</Text>
            </View>
          </View>
        )}

        {hasMoreItinerary && (
          <Pressable
            onPress={() => setExpanded((prev) => !prev)}
            className="mt-3 flex-row items-center self-start rounded-lg bg-[#1E222B] px-3 py-1.5 active:opacity-80">
            <Text className="text-[12px] font-medium text-[#9CA3AF]">
              {expanded ? 'See less' : `See more`}
            </Text>
            {expanded ? (
              <ChevronUp size={14} color="#9CA3AF" style={{ marginLeft: 4 }} />
            ) : (
              <ChevronDown size={14} color="#9CA3AF" style={{ marginLeft: 4 }} />
            )}
          </Pressable>
        )}
      </View>

      <View className="mt-5 flex-row flex-wrap items-center gap-2">
        <View className="flex-row items-center gap-1.5 rounded-[10px] border border-blue-500/30 bg-[#13203C] px-3 py-1.5">
          <Bus size={15} color="#60A5FA" />
          <Text className="text-[13px] font-medium text-[#93C5FD]">{bus.bus}</Text>
        </View>
        <View className="flex-row items-center overflow-hidden rounded-[6px] border border-[#D1D5DB] bg-white">
          <View className="items-center justify-center bg-[#003399] px-1.5 py-1">
            <Text className="text-[7px] font-bold leading-[8px] text-[#FFCC00]">★</Text>
            <Text className="text-[8px] font-bold leading-[9px] text-white">EU</Text>
          </View>
          <View className="px-2.5 py-1">
            <Text className="font-mono text-[13px] font-bold tracking-wider text-[#111827]">
              {bus.plate}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center gap-1.5 rounded-[10px] border border-emerald-500/30 bg-[#0F2922] px-3 py-1.5">
          <Users size={15} color="#34D399" />
          <Text className="text-[13px] font-medium text-[#6EE7B7]">
            {passengers}/{bus.seats}
          </Text>
        </View>
      </View>
      <Pressable className="mt-4 rounded-2xl bg-[#2B44FF] p-4" onPress={handleChangeStatus}>
        <Text className="text-center text-xl font-semibold text-white">Change status</Text>
      </Pressable>

      {Platform.OS === 'web' && webStatusOpen && (
        <View className="mt-3 gap-2 rounded-2xl border border-[#2C3240] bg-[#161922] p-3">
          <Text className="px-1 text-xs font-medium text-[#9CA3AF]">Select status</Text>
          <View className="flex-row flex-wrap gap-2">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const ItemIcon = cfg.Icon;
              const isSelected = currentStatus === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => updateStatus(key)}
                  className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 ${
                    isSelected
                      ? `${cfg.bgClass} ${cfg.borderClass}`
                      : 'border-[#2C3240] bg-[#1E222B]'
                  }`}>
                  <ItemIcon size={14} color={cfg.iconColor} />
                  <Text className={`text-xs font-medium ${cfg.textClass}`}>{cfg.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}
