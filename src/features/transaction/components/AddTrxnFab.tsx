import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { TouchableOpacity } from 'react-native';

type Props = {
  category?: string;
  budgetMonth?: string;
  color: string | null;
};

export const AddTrxnFab = ({ category, color, budgetMonth }: Props) => {
  const onPress = () =>
    router.push(
      `/(modals)/add-transaction?category=${category ?? ''}${budgetMonth ? `&budgetMonth=${budgetMonth}` : ''}` as never,
    );
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      className="absolute right-4 bottom-safe-offset-3 p-3 rounded-full"
      style={{ backgroundColor: color || '' }}
    >
      <Ionicons name="add" size={24} color="white" />
    </TouchableOpacity>
  );
};
