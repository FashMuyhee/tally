import { TagIcon as Tag } from 'lucide-nativewind';
import React from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { CategoryType } from '@/lib';
import { useTheme } from '@/lib';
import { CategoryColorPicker } from './CategoryColorPicker';
import { CategoryIconPicker } from './CategoryIconPicker';

interface CategoryFormFieldsProps {
  name: string;
  onNameChange: (v: string) => void;
  type: CategoryType;
  onTypeChange: (v: CategoryType) => void;
  icon: string;
  onIconChange: (v: string) => void;
  color: string;
  softColor: string;
  onColorChange: (color: string, softColor: string) => void;
  budgetAmount: string;
  onBudgetChange: (v: string) => void;
}

/**
 * Shared form section used by both the add and edit category screens.
 * Renders name, type toggle, icon picker, color picker, and optional budget field.
 */
export function CategoryFormFields({
  name,
  onNameChange,
  type,
  onTypeChange,
  icon,
  onIconChange,
  color,
  softColor,
  onColorChange,
  budgetAmount,
  onBudgetChange,
}: CategoryFormFieldsProps) {
  const { tk } = useTheme();

  return (
    <View className="gap-5">
      {/* Name */}
      <View className="bg-surface rounded-[18px] border border-border">
        <View className="flex-row items-center p-[14px] gap-[10px]">
          <Tag size={16} className="text-text3" strokeWidth={2} />
          <TextInput
            value={name}
            onChangeText={onNameChange}
            placeholder="Category name"
            placeholderTextColor={tk.text3}
            returnKeyType="done"
            onSubmitEditing={() => Keyboard.dismiss()}
            className="flex-1 text-[15px] font-geist text-text p-0"
            style={{ color: tk.text }}
            cursorColor={tk.accent}
            selectionColor={tk.accent + '15'}
          />
        </View>
      </View>

      {/* Type toggle */}
      <View>
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
          Type
        </Text>
        <View className="flex-row gap-2">
          {([CategoryType.Expense, CategoryType.Income] as const).map((t) => {
            const active = type === t;
            return (
              <Pressable
                key={t}
                onPress={() => onTypeChange(t)}
                className={`flex-1 h-11 rounded-[12px] items-center justify-center border ${
                  active ? 'bg-text border-text' : 'bg-surface border-border'
                }`}
              >
                <Text
                  className={`text-[14px] font-geist-semibold ${active ? 'text-bg' : 'text-text2'}`}
                >
                  {t === CategoryType.Expense ? 'Expense' : 'Income'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Icon picker */}
      <View>
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
          Icon
        </Text>
        <CategoryIconPicker
          selectedIcon={icon}
          color={color}
          softColor={softColor}
          onSelect={onIconChange}
        />
      </View>

      {/* Color picker */}
      <View>
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px] mb-3">
          Color
        </Text>
        <CategoryColorPicker selectedColor={color} onSelect={onColorChange} />
      </View>

      {/* Budget (expense only) */}
      {type === CategoryType.Expense && (
        <View className="bg-surface rounded-[18px] border border-border">
          <View className="flex-row items-center p-[14px] gap-[10px]">
            <Text className="text-[15px] font-geist-mono text-text3">₦</Text>
            <TextInput
              value={budgetAmount}
              onChangeText={onBudgetChange}
              placeholder="Monthly budget (optional)"
              placeholderTextColor={tk.text3}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
              className="flex-1 text-[15px] font-geist-mono text-text p-0"
              style={{ color: tk.text }}
              cursorColor={tk.accent}
              selectionColor={tk.accent + '15'}
            />
          </View>
        </View>
      )}
    </View>
  );
}
