import { Pressable, Text } from 'react-native';
import type { ButtonProps } from 'types/types';

export function Button({ title, onPress, disabled = false, variant = 'primary' }: ButtonProps) {
  const secondary = variant === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`h-14 items-center justify-center rounded-full px-4 active:opacity-60 ${secondary ? 'bg-surface' : 'bg-[#2B44FF]'} ${disabled ? 'opacity-60' : ''}`}>
      <Text className={`text-base font-semibold ${secondary ? 'text-ink' : 'text-white'}`}>
        {title}
      </Text>
    </Pressable>
  );
}
