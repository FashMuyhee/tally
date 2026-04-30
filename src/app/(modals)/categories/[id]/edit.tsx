import { Trash2Icon as Trash2 } from 'lucide-nativewind';
import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, ModalHeader } from '@/components/ui';
import { StyledSafeAreaView } from '@/components';
import { CategoryFormFields, CategoryPreviewHero } from '@/features/categories/components';
import { useEditCategory } from '@/features/categories/hooks';
import { useTheme } from '@/lib';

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
    <StyledSafeAreaView >
      <ModalHeader
        dismissVariant="close"
        title="Edit category"
        right={
          !isDefault
            ? { icon: Trash2, onPress: handleDelete, loading: deleting, destructive: true }
            : undefined
        }
      />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
      >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <CategoryPreviewHero
          name={name}
          icon={icon}
          color={color}
          softColor={softColor}
          badge={isDefault ? 'Default — name & icon only' : undefined}
        />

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
      </KeyboardAvoidingView>
    </StyledSafeAreaView>
  );
}
