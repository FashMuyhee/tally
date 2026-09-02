import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { haptics } from '@/lib';

type CalcKey = string;

interface NumpadProps {
  /** Called with the final numeric result when user presses '=' or a digit/op key. */
  onValue: (value: string) => void;
  /** Current expression string shown above the numpad (e.g. "1200+300"). */
  expression: string;
  onExpressionChange: (expr: string) => void;
}

const ROWS: CalcKey[][] = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '-'],
  ['.', '0', '⌫', '+'],
  ['C', '', '=', ''],
];

// Operators that can replace the last character when re-pressed
const OPS = new Set(['÷', '×', '-', '+']);

/**
 * Evaluates the display expression down to a plain numeric string.
 *
 * Always returns a number — never the raw expression. Callers feed this straight
 * into the saved amount via parseFloat, so leaking "120+300" through would have
 * parsed as 120 and silently stored the wrong figure.
 *
 * A trailing operator is dropped so the running total stays valid mid-typing
 * ("1200+" evaluates as "1200").
 */
function evaluate(expr: string): string {
  const cleaned = expr.replace(/[+\-×÷]+$/, '');
  if (!cleaned) return '0';
  try {
    // Replace display operators with JS operators for eval
    const jsExpr = cleaned.replace(/÷/g, '/').replace(/×/g, '*');
    // Only allow safe numeric expressions
    if (!/^[\d+\-*/.()\s]+$/.test(jsExpr)) return '0';
    // eslint-disable-next-line no-eval
    const result = Function(`"use strict"; return (${jsExpr})`)() as number;
    if (!isFinite(result)) return '0';
    // Return up to 2 decimal places, stripped of trailing zeros
    return parseFloat(result.toFixed(2)).toString();
  } catch {
    return '0';
  }
}

function NumpadBase({ onValue, expression, onExpressionChange }: NumpadProps) {
  function handleKey(key: CalcKey) {
    haptics.tap();

    if (key === 'C') {
      onExpressionChange('');
      onValue('0');
      return;
    }

    if (key === '⌫') {
      const next = expression.slice(0, -1);
      onExpressionChange(next);
      onValue(evaluate(next));
      return;
    }

    if (key === '=') {
      const result = evaluate(expression);
      onExpressionChange(result);
      onValue(result);
      haptics.success();
      return;
    }

    if (OPS.has(key)) {
      // Replace trailing operator instead of stacking
      const last = expression.slice(-1);
      const base = OPS.has(last) ? expression.slice(0, -1) : expression;
      const next = base + key;
      onExpressionChange(next);
      // Keep the numeric value in sync with the running total, so saving without
      // pressing "=" still stores what the amount display shows.
      onValue(evaluate(next));
      return;
    }

    // Prevent leading zeros (allow "0." but not "00")
    if (key === '0' && expression === '0') return;
    // Only one decimal point per operand segment
    if (key === '.') {
      const segments = expression.split(/[+\-×÷]/);
      if (segments[segments.length - 1].includes('.')) return;
    }

    const next = expression + key;
    onExpressionChange(next);
    onValue(evaluate(next));
  }

  return (
    <View className="gap-2 mb-4">
      {ROWS.map((row, ri) => (
        <View key={ri} className="flex-row gap-2">
          {row.map((key, ki) => {
            if (key === '') return <View key={ki} className="flex-1" />;

            const isOp = OPS.has(key) || key === '=';
            const isClear = key === 'C';
            const isEquals = key === '=';

            return (
              <Pressable
                key={key}
                onPress={() => handleKey(key)}
                className={`
                  flex-1 h-14 rounded-2xl items-center justify-center
                  ${isEquals ? 'bg-accent' : isClear ? 'bg-neg/10' : isOp ? 'bg-surface3' : 'bg-surface2'}
                  active:opacity-60
                `}
              >
                <Text
                  className={`
                    text-[25px] font-geist-mono-semibold
                    ${isEquals ? 'text-accent-text' : isClear ? 'text-neg' : isOp ? 'text-accent' : 'text-text'}
                  `}
                >
                  {key}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/**
 * Memoised: the numpad sits in the same form as the merchant and note inputs,
 * so without this every keystroke rebuilt all twenty keys.
 */
export const Numpad = React.memo(NumpadBase);
