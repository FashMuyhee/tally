import { router } from 'expo-router';
import { XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, StyledSafeAreaView } from '@/components';
import { CatChip } from '@/components/ui';
import { CategoryFormFields } from '@/features/categories/components';
import { useAddCategory } from '@/features/categories/hooks';
import { haptics } from '@/lib';

export default function AddCategory() {
  const {
    name, setName,
    type, setType,
    icon, setIcon,
    color, softColor,
    handleColorChange,
    budgetAmount, setBudgetAmount,
    saving,
    handleSave,
  } = useAddCategory();

  return (
    <StyledSafeAreaView noTopEdgeAndroid>
      {/* Header */}
      <View className="flex-row items-center px-5 py-[14px]">
        <Pressable
          onPress={() => { haptics.tap(); router.back(); }}
          className="w-9 h-9 rounded-full bg-surface3 items-center justify-center"
        >
          <X size={16} className="text-text2" strokeWidth={2} />
        </Pressable>
        <Text className="flex-1 text-center text-[16px] font-geist-semibold text-text">
          New category
        </Text>
        <View className="w-9" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Live preview */}
        <View className="items-center py-6 gap-3">
          <CatChip icon={icon} color={color} softColor={softColor} size={64} radius={20} />
          <Text className="text-[17px] font-geist-semibold text-text">
            {name.trim() || 'Category name'}
          </Text>
        </View>

        <View className="px-5">
          <CategoryFormFields
            name={name}
            onNameChange={setName}
            type={type}
            onTypeChange={setType}
            icon={icon}
            onIconChange={setIcon}
            color={color}
            softColor={softColor}
            onColorChange={handleColorChange}
            budgetAmount={budgetAmount}
            onBudgetChange={setBudgetAmount}
          />
        </View>
      </ScrollView>

      <View className="px-5 pb-safe-offset-3">
        <Button label="Create category" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
