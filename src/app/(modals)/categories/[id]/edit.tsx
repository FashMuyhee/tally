import { router } from 'expo-router';
import { Trash2Icon as Trash2, XIcon as X } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, StyledSafeAreaView } from '@/components';
import { CatChip } from '@/components/ui';
import { CategoryFormFields } from '@/features/categories/components';
import { useEditCategory } from '@/features/categories/hooks';
import { haptics, useTheme } from '@/lib';

export default function EditCategory() {
  const { tk } = useTheme();
  const {
    name, setName,
    type, setType,
    icon, setIcon,
    color, softColor,
    handleColorChange,
    budgetAmount, setBudgetAmount,
    loading,
    saving,
    deleting,
    isDefault,
    handleSave,
    handleDelete,
  } = useEditCategory();

  if (loading) {
    return (
      <View className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator color={tk.accent} />
      </View>
    );
  }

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
          Edit category
        </Text>
        {/* Delete button — hidden for default categories */}
        {!isDefault ? (
          <Pressable
            onPress={handleDelete}
            disabled={deleting}
            className="w-9 h-9 rounded-full bg-neg-soft items-center justify-center"
          >
            {deleting
              ? <ActivityIndicator size="small" color={tk.neg} />
              : <Trash2 size={15} className="text-neg" strokeWidth={2} />
            }
          </Pressable>
        ) : (
          <View className="w-9" />
        )}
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
          {isDefault && (
            <View className="px-3 py-1 bg-surface2 rounded-full">
              <Text className="text-[11px] font-geist-medium text-text3">Default — name & icon only</Text>
            </View>
          )}
        </View>

        <View className="px-5">
          <CategoryFormFields
            name={name}
            onNameChange={setName}
            type={type}
            onTypeChange={isDefault ? () => {} : setType}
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
        <Button label="Save changes" onPress={handleSave} size="large" loading={saving} />
      </View>
    </StyledSafeAreaView>
  );
}
