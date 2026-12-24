import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

type VoiceVisualizerProps = {
  active: boolean;
};

export function VoiceVisualizer({ active }: VoiceVisualizerProps) {
  const bars = [useBar(0), useBar(120), useBar(240), useBar(360), useBar(480)];

  useEffect(() => {
    bars.forEach((bar, index) => {
      bar.value.value = active
        ? withRepeat(
            withSequence(
              withTiming(18 + (index % 3) * 8, { duration: 220 }),
              withTiming(5 + (index % 2) * 4, { duration: 220 }),
            ),
            -1,
            true,
          )
        : withTiming(5, { duration: 180 });
    });
  }, [active]);

  return (
    <View style={styles.wrap}>
      {bars.map((bar, index) => (
        <AnimatedBar key={index} bar={bar.valueStyle} />
      ))}
    </View>
  );
}

function useBar(delay: number) {
  const value = useSharedValue(5);
  return { value, valueStyle: useAnimatedStyle(() => ({ height: value.value })) };
}

function AnimatedBar({ bar }: { bar: any }) {
  return <Animated.View style={[styles.bar, bar]} />;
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
