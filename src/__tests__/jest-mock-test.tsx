import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import * as React from 'react';
import { Text } from 'react-native';
import type { CornerAdaptation, Metrics } from '../SafeArea.types';

jest.mock(
  'react-native-safe-area-context',
  () => require('../jest/mock').default,
);

const {
  SafeAreaProvider,
  useSafeAreaInsets,
} = require('react-native-safe-area-context');

const TEST_CORNER_METRICS: Metrics = {
  insets: { top: 0, left: 0, right: 84, bottom: 34 },
  verticalCornerAdaptedInsets: { top: 17, left: 0, right: 84, bottom: 34 },
  horizontalCornerAdaptedInsets: { top: 0, left: 2, right: 84, bottom: 34 },
  frame: { x: 0, y: 0, height: 678, width: 466 },
};

const PrintCornerInsets = ({
  cornerAdaptation,
}: {
  cornerAdaptation?: CornerAdaptation;
}) => {
  const insets = useSafeAreaInsets(
    cornerAdaptation ? { cornerAdaptation } : undefined,
  );
  return (
    <Text testID={`insets-${cornerAdaptation ?? 'none'}`}>
      {JSON.stringify(insets)}
    </Text>
  );
};

function readInsets(cornerAdaptation?: CornerAdaptation) {
  return JSON.parse(
    screen.getByTestId(`insets-${cornerAdaptation ?? 'none'}`).props.children,
  );
}

describe('jest mock', () => {
  it('provides corner adapted insets from initialMetrics', () => {
    render(
      <SafeAreaProvider initialMetrics={TEST_CORNER_METRICS}>
        <PrintCornerInsets />
        <PrintCornerInsets cornerAdaptation="vertical" />
        <PrintCornerInsets cornerAdaptation="horizontal" />
      </SafeAreaProvider>,
    );

    expect(readInsets()).toEqual(TEST_CORNER_METRICS.insets);
    expect(readInsets('vertical')).toEqual(
      TEST_CORNER_METRICS.verticalCornerAdaptedInsets,
    );
    expect(readInsets('horizontal')).toEqual(
      TEST_CORNER_METRICS.horizontalCornerAdaptedInsets,
    );
  });

  it('falls back to regular insets when no corner metrics are given', () => {
    const metrics: Metrics = {
      insets: { top: 1, left: 2, right: 3, bottom: 4 },
      frame: { x: 0, y: 0, height: 100, width: 100 },
    };
    render(
      <SafeAreaProvider initialMetrics={metrics}>
        <PrintCornerInsets cornerAdaptation="vertical" />
      </SafeAreaProvider>,
    );

    expect(readInsets('vertical')).toEqual(metrics.insets);
  });
});
