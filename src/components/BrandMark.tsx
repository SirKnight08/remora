import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

type BrandMarkProps = {
  size?: number;
  identity?: string;
  active?: boolean;
};

export function BrandMark({ size = 72, identity = 'REMORA', active = false }: BrandMarkProps) {
  const scale = useSharedValue(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    scale.value = active && !reduceMotion
      ? withRepeat(withSequence(withTiming(1.06, { duration: 700 }), withTiming(0.96, { duration: 700 })), -1, true)
      : withTiming(1, { duration: reduceMotion ? 0 : 300 });
  }, [active, reduceMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, animatedStyle, { width: size, height: size, borderRadius: size * 0.28 }]}>
      <View style={[styles.ring, { width: size * 0.68, height: size * 0.68, borderRadius: size * 0.34 }]}>
        <Text style={[styles.word, { fontSize: size * 0.29 }]}>{identity[0]}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7486F4',
    shadowColor: '#5368DB',
    shadowOpacity: 0.32,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  ring: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.82)',
  },
  word: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
});
