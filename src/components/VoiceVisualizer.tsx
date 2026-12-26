import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

type VoiceVisualizerProps = {
  active: boolean;
};

export function VoiceVisualizer({ active }: VoiceVisualizerProps) {
  const bars = [useBar(), useBar(), useBar(), useBar(), useBar()];
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    bars.forEach((bar, index) => {
      bar.value.value = active && !reduceMotion
        ? withRepeat(
            withSequence(
              withTiming(18 + (index % 3) * 8, { duration: 220 }),
              withTiming(5 + (index % 2) * 4, { duration: 220 }),
            ),
            -1,
            true,
          )
        : withTiming(5, { duration: reduceMotion ? 0 : 180 });
    });
  }, [active, reduceMotion]);

  return (
    <View style={styles.wrap}>
      {bars.map((bar, index) => (
        <Animated.View key={index} style={[styles.bar, bar.valueStyle]} />
      ))}
    </View>
  );
}

function useBar() {
  const value = useSharedValue(5);
  return { value, valueStyle: useAnimatedStyle(() => ({ height: value.value })) };
}

const styles = StyleSheet.create({
  wrap: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bar: {
    width: 4,
    borderRadius: 2,
    backgroundColor: '#7888F2',
  },
});
