import {
  CheckIcon as Check,
  CornerDownLeftIcon as CornerDownLeft,
  MinusIcon as Minus,
  PencilIcon as Pencil,
  PlusIcon as Plus,
  ShoppingBasketIcon as ShoppingBasket,
  XIcon as X,
} from 'lucide-nativewind';
import React, { useEffect, useRef } from 'react';
import { InputAccessoryView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Money } from '@/components/ui';
import type { LineItem } from '@/db/schema';
import { cn, currencySpacer, haptics, useTheme } from '@/lib';
import { useAppStore } from '@/stores';
import type { ItemList } from '../hooks/useItemList';

/**
 * iOS's decimal pad has no return key, and Enter is the whole gesture here, so
 * the price field carries a bar above the keyboard that does the same job.
 * Android's decimal pad has its own Enter key and needs nothing extra.
 */
const PRICE_ACCESSORY_ID = 'item-list-price';

type Props = {
  list: ItemList;
  autoFocus?: boolean;
  /** True while either composer field has the keyboard, so the screen can make room. */
  onFocusChange?: (focused: boolean) => void;
};

function ItemRow({
  item,
  editing,
  last,
  onEdit,
  onRemove,
}: {
  item: LineItem;
  editing: boolean;
  last: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOut.duration(140)}
      layout={LinearTransition.duration(200)}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, quantity ${item.quantity}. Tap to edit`}
        onPress={onEdit}
        className={cn(
          'flex-row items-center pl-[14px] pr-[8px] py-[11px] gap-[10px] active:bg-surface2',
          !last && 'border-b border-border',
          editing && 'bg-accent-soft',
        )}
      >
        <View
          className={cn(
            'min-w-[30px] h-[24px] px-[6px] rounded-[7px] items-center justify-center',
            item.quantity > 1 ? 'bg-surface3' : 'bg-surface2',
          )}
        >
          <Text
            className={cn(
              'text-[11px] font-geist-mono-semibold',
              item.quantity > 1 ? 'text-text' : 'text-text3',
            )}
          >
            {item.quantity}×
          </Text>
        </View>

        <View className="flex-1">
          <Text className="text-[15px] font-geist-medium text-text" numberOfLines={1}>
            {item.name}
          </Text>
          {item.quantity > 1 && (
            <Text className="text-[11px] font-geist-mono text-text3 mt-[1px]">
              <Money value={Math.round((item.amount / item.quantity) * 100) / 100} /> each
            </Text>
          )}
        </View>

        <Text className="text-[15px] font-geist-mono-semibold text-text tracking-[-0.4px]">
          <Money value={item.amount} />
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          hitSlop={8}
          onPress={onRemove}
          className="w-7 h-7 rounded-full items-center justify-center active:bg-neg-soft"
        >
          <X size={14} className="text-text3" strokeWidth={2.2} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

/**
 * Keyboard-first builder for an itemised expense.
 *
 * The loop is name, Enter, price, Enter, and focus comes straight back to the
 * name for the next line. A line typed in one go — `Batteries 2 pcs, 3400` — is
 * also read and added from the name field alone, for people who type that way.
 */
export function ItemListEditor({ list, autoFocus, onFocusChange }: Props) {
  const { tk } = useTheme();
  const symbol = useAppStore((s) => s.user?.currencySymbol) ?? '₦';
  const nameRef = useRef<TextInput>(null);
  const priceRef = useRef<TextInput>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => clearTimeout(blurTimer.current ?? undefined), []);

  // Moving from the name to the price blurs one field a frame before the other
  // focuses; reporting that gap would flash the save button in and out.
  function handleFocus() {
    clearTimeout(blurTimer.current ?? undefined);
    onFocusChange?.(true);
  }
  function handleBlur() {
    clearTimeout(blurTimer.current ?? undefined);
    blurTimer.current = setTimeout(() => onFocusChange?.(false), 120);
  }

  const editing = list.editingId ? list.items.find((i) => i.id === list.editingId) : null;
  const canAdd = list.amount.trim().length > 0;

  function handleNameSubmit(typed: string) {
    if (!typed.trim()) {
      if (canAdd) handleAdd();
      return;
    }
    const added = list.submitName(typed);
    if (added) nameRef.current?.focus();
    else priceRef.current?.focus();
  }

  function handleAdd(typed?: string) {
    if (list.add(typed)) nameRef.current?.focus();
  }

  function stepQuantity(delta: number) {
    const next = Math.min(999, Math.max(1, list.quantity + delta));
    if (next === list.quantity) return;
    haptics.tap();
    list.setQuantity(next);
  }

  return (
    <View className="bg-surface rounded-[18px] border border-border mt-5 overflow-hidden">
      <View className="flex-row items-center justify-between px-[14px] pt-[13px] pb-[9px]">
        <Text className="text-[11px] font-geist-semibold text-text3 uppercase tracking-[0.8px]">
          Items{list.items.length > 0 ? ` · ${list.items.length}` : ''}
        </Text>
        {list.items.length > 0 && (
          <Text className="text-[11px] font-geist text-text3">Tap an item to edit</Text>
        )}
      </View>

      {list.items.length === 0 ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          className="items-center px-6 pt-3 pb-5 gap-[6px] border-b border-border"
        >
          <View className="w-10 h-10 rounded-full bg-surface2 items-center justify-center mb-1">
            <ShoppingBasket size={18} className="text-text3" strokeWidth={2} />
          </View>
          <Text className="text-[14px] font-geist-medium text-text2">Nothing on the list yet</Text>
          <Text className="text-[12px] font-geist text-text3 text-center leading-[17px]">
            Add each item with its price. The total adds up as you go.
          </Text>
        </Animated.View>
      ) : (
        <View className="border-t border-border">
          {list.items.map((item, i) => (
            <ItemRow
              key={item.id}
              item={item}
              editing={item.id === list.editingId}
              last={i === list.items.length - 1}
              onEdit={() => {
                list.edit(item.id);
                nameRef.current?.focus();
              }}
              onRemove={() => list.remove(item.id)}
            />
          ))}
        </View>
      )}

      {list.lastRemoved && (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(150)}
          className="flex-row items-center justify-between px-[14px] py-[10px] border-t border-border"
        >
          <Text className="flex-1 text-[13px] font-geist text-text3" numberOfLines={1}>
            Removed {list.lastRemoved.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Undo removing ${list.lastRemoved.name}`}
            hitSlop={10}
            onPress={list.undoRemove}
            className="px-[10px] py-[4px] rounded-full bg-accent-soft active:opacity-70"
          >
            <Text className="text-[12px] font-geist-semibold text-accent">Undo</Text>
          </Pressable>
        </Animated.View>
      )}

      <View className={cn('bg-surface2/60', list.items.length > 0 && 'border-t border-border2')}>
        {editing && (
          <Animated.View
            entering={FadeIn.duration(150)}
            className="flex-row items-center justify-between px-[14px] pt-[10px]"
          >
            <View className="flex-row items-center gap-[6px]">
              <Pencil size={12} className="text-accent" strokeWidth={2.2} />
              <Text className="text-[12px] font-geist-medium text-accent" numberOfLines={1}>
                Editing {editing.name}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                haptics.tap();
                list.cancelEdit();
              }}
            >
              <Text className="text-[12px] font-geist-semibold text-text2">Cancel</Text>
            </Pressable>
          </Animated.View>
        )}

        <View className="flex-row items-center px-[14px] pt-[12px] pb-[8px] gap-[10px]">
          <Plus size={16} className="text-text3" strokeWidth={2} />
          <TextInput
            ref={nameRef}
            value={list.name}
            onChangeText={list.setName}
            onSubmitEditing={(e) => handleNameSubmit(e.nativeEvent.text)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            submitBehavior="submit"
            autoFocus={autoFocus}
            placeholder={list.items.length === 0 ? 'Item name' : 'Next item'}
            placeholderTextColor={tk.text3}
            returnKeyType="next"
            autoCapitalize="sentences"
            className="flex-1 text-[15px] font-geist text-text p-0"
            cursorColor={tk.accent}
            selectionColor={tk.accent + '30'}
          />
        </View>

        <View className="flex-row items-center px-[10px] pb-[12px] gap-[8px]">
          <View className="flex-row items-center bg-surface rounded-[12px] border border-border h-10">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Decrease quantity"
              disabled={list.quantity <= 1}
              onPress={() => stepQuantity(-1)}
              className="w-9 h-10 items-center justify-center active:opacity-60 disabled:opacity-30"
            >
              <Minus size={14} className="text-text2" strokeWidth={2.4} />
            </Pressable>
            <Text
              accessibilityLabel={`Quantity ${list.quantity}`}
              className="min-w-[26px] text-center text-[14px] font-geist-mono-semibold text-text"
            >
              {list.quantity}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Increase quantity"
              onPress={() => stepQuantity(1)}
              className="w-9 h-10 items-center justify-center active:opacity-60"
            >
              <Plus size={14} className="text-text2" strokeWidth={2.4} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => priceRef.current?.focus()}
            className="flex-1 flex-row items-center bg-surface rounded-[12px] border border-border h-10 px-3"
          >
            <Text className="text-[15px] font-geist-mono text-text3">
              {symbol}
              {currencySpacer(symbol)}
            </Text>
            <TextInput
              ref={priceRef}
              value={list.amount}
              onChangeText={(v) => list.setAmount(cleanPrice(v))}
              onSubmitEditing={(e) => handleAdd(cleanPrice(e.nativeEvent.text))}
              onFocus={handleFocus}
              onBlur={handleBlur}
              submitBehavior="submit"
              keyboardType="decimal-pad"
              inputAccessoryViewID={Platform.OS === 'ios' ? PRICE_ACCESSORY_ID : undefined}
              returnKeyType="done"
              placeholder="Price"
              placeholderTextColor={tk.text3}
              accessibilityLabel={list.quantity > 1 ? 'Price for all of them' : 'Price'}
              className="flex-1 text-[15px] font-geist-mono-semibold text-text p-0 ml-1"
              cursorColor={tk.accent}
              selectionColor={tk.accent + '30'}
            />
            {list.quantity > 1 && (
              <Text className="text-[10px] font-geist-medium text-text3 uppercase tracking-[0.5px]">
                total
              </Text>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={editing ? 'Update item' : 'Add item'}
            disabled={!canAdd}
            onPress={() => handleAdd()}
            className={cn(
              'w-10 h-10 rounded-[12px] items-center justify-center active:opacity-70',
              canAdd ? 'bg-text' : 'bg-surface3',
            )}
          >
            {editing ? (
              <Check size={17} className={canAdd ? 'text-bg' : 'text-text3'} strokeWidth={2.5} />
            ) : (
              <CornerDownLeft
                size={16}
                className={canAdd ? 'text-bg' : 'text-text3'}
                strokeWidth={2.4}
              />
            )}
          </Pressable>
        </View>
      </View>

      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={PRICE_ACCESSORY_ID}>
          <View className="flex-row items-center justify-between gap-3 px-4 py-2 bg-surface2 border-t border-border">
            <Text className="flex-1 text-[13px] font-geist text-text3" numberOfLines={1}>
              {list.name.trim()
                ? `${list.name.trim()}${list.quantity > 1 ? ` × ${list.quantity}` : ''}`
                : 'Price'}
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={!canAdd}
              onPress={() => handleAdd()}
              className={cn(
                'flex-row items-center gap-[6px] px-[14px] h-9 rounded-full active:opacity-70',
                canAdd ? 'bg-text' : 'bg-surface3',
              )}
            >
              <Text
                className={cn('text-[14px] font-geist-semibold', canAdd ? 'text-bg' : 'text-text3')}
              >
                {editing ? 'Update item' : 'Add item'}
              </Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      )}
    </View>
  );
}

/** Digits and one decimal point — pasted text can carry anything else. */
function cleanPrice(raw: string): string {
  const digits = raw.replace(/[^\d.]/g, '');
  const dot = digits.indexOf('.');
  return dot === -1 ? digits : digits.slice(0, dot + 1) + digits.slice(dot + 1).replace(/\./g, '');
}
