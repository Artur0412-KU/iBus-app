import { CheckCircle2, CircleDashed, Clock } from 'lucide-react-native';
import type { StatusConfigItem } from 'types/types';

export const STATUS_CONFIG: Record<string, StatusConfigItem> = {
  not_started: {
    label: 'Not started',
    bgClass: 'bg-[#1E222B]',
    borderClass: 'border-[#2C3240]',
    textClass: 'text-[#9CA3AF]',
    iconColor: '#9CA3AF',
    Icon: CircleDashed,
  },
  in_progress: {
    label: 'In progress',
    bgClass: 'bg-[#2A200D]',
    borderClass: 'border-amber-500/30',
    textClass: 'text-[#FCD34D]',
    iconColor: '#FBBF24',
    Icon: Clock,
  },
  completed: {
    label: 'Completed',
    bgClass: 'bg-[#0F2922]',
    borderClass: 'border-emerald-500/30',
    textClass: 'text-[#6EE7B7]',
    iconColor: '#34D399',
    Icon: CheckCircle2,
  },
};
