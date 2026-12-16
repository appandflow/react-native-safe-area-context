import { jest } from '@jest/globals';
import React, { useContext } from 'react';
import type { Metrics } from '../SafeArea.types';
import type {
  SafeAreaProviderProps,
  SafeAreaInsetsContext,
  SafeAreaFrameContext,
  SafeAreaCornerAdaptedInsetsContext,
  UseSafeAreaInsetsOptions,
} from '../SafeAreaContext';

const MOCK_INITIAL_METRICS: Metrics = {
  frame: {
    width: 320,
    height: 640,
    x: 0,
    y: 0,
  },
  insets: {
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
  },
};

const RNSafeAreaContext = jest.requireActual<{
  SafeAreaInsetsContext: typeof SafeAreaInsetsContext;
  SafeAreaFrameContext: typeof SafeAreaFrameContext;
  SafeAreaCornerAdaptedInsetsContext: typeof SafeAreaCornerAdaptedInsetsContext;
}>('react-native-safe-area-context');

export default {
  ...RNSafeAreaContext,
  initialWindowMetrics: MOCK_INITIAL_METRICS,
  useSafeAreaInsets: jest.fn((options?: UseSafeAreaInsetsOptions) => {
    const insets =
      useContext(RNSafeAreaContext.SafeAreaInsetsContext) ??
      MOCK_INITIAL_METRICS.insets;
    const cornerInsets = useContext(
      RNSafeAreaContext.SafeAreaCornerAdaptedInsetsContext,
    );
    return options?.cornerAdaptation != null
      ? (cornerInsets?.[options.cornerAdaptation] ?? insets)
      : insets;
  }),
  useSafeAreaFrame: jest.fn(() => {
    return (
      useContext(RNSafeAreaContext.SafeAreaFrameContext) ??
      MOCK_INITIAL_METRICS.frame
    );
  }),
  // Provide a simpler implementation with default values.
  SafeAreaProvider: ({ children, initialMetrics }: SafeAreaProviderProps) => {
    const insets = initialMetrics?.insets ?? MOCK_INITIAL_METRICS.insets;
    return (
      <RNSafeAreaContext.SafeAreaFrameContext.Provider
        value={initialMetrics?.frame ?? MOCK_INITIAL_METRICS.frame}
      >
        <RNSafeAreaContext.SafeAreaInsetsContext.Provider value={insets}>
          <RNSafeAreaContext.SafeAreaCornerAdaptedInsetsContext.Provider
            value={{
              vertical: initialMetrics?.verticalCornerAdaptedInsets ?? insets,
              horizontal:
                initialMetrics?.horizontalCornerAdaptedInsets ?? insets,
            }}
          >
            {children}
          </RNSafeAreaContext.SafeAreaCornerAdaptedInsetsContext.Provider>
        </RNSafeAreaContext.SafeAreaInsetsContext.Provider>
      </RNSafeAreaContext.SafeAreaFrameContext.Provider>
    );
  },
};
