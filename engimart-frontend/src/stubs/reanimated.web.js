// Web stub for react-native-reanimated
// react-native-reanimated v4 uses JSI/worklets that are not available on web.
// This stub provides no-op versions of all exported APIs so the app renders normally.

import { Animated } from 'react-native';

const noop = () => {};
const noopHook = () => ({});
const noopValue = (v) => ({ value: v });

// Animated values
export const useSharedValue = (init) => ({ value: init });
export const useDerivedValue = (fn) => ({ value: fn() });
export const useAnimatedStyle = (fn) => fn();
export const useAnimatedScrollHandler = () => noop;
export const useAnimatedGestureHandler = () => ({});
export const useAnimatedRef = () => ({ current: null });
export const useAnimatedReaction = noop;
export const useFrameCallback = noop;

// Animations
export const withTiming = (toValue, _config, callback) => { callback && callback(true); return toValue; };
export const withSpring = (toValue, _config, callback) => { callback && callback(true); return toValue; };
export const withDecay = (config) => 0;
export const withDelay = (_delay, animation) => animation;
export const withRepeat = (animation) => animation;
export const withSequence = (...animations) => animations[animations.length - 1];
export const cancelAnimation = noop;
export const runOnJS = (fn) => fn;
export const runOnUI = (fn) => fn;

// Animated components — fall back to React Native's built-in Animated
export const createAnimatedComponent = (Component) => Animated.createAnimatedComponent(Component);

const ReanimatedAnimated = {
  View: Animated.View,
  Text: Animated.Text,
  Image: Animated.Image,
  ScrollView: Animated.ScrollView,
  FlatList: Animated.FlatList,
  createAnimatedComponent,
};
export { ReanimatedAnimated as Animated };

// Easing
export { Easing } from 'react-native';

// interpolate
export const interpolate = (value, inputRange, outputRange) => {
  if (inputRange.length < 2) return outputRange[0] ?? 0;
  const [inMin, inMax] = [inputRange[0], inputRange[inputRange.length - 1]];
  const [outMin, outMax] = [outputRange[0], outputRange[outputRange.length - 1]];
  const ratio = (value - inMin) / (inMax - inMin);
  return outMin + ratio * (outMax - outMin);
};

export const Extrapolation = { CLAMP: 'clamp', EXTEND: 'extend', IDENTITY: 'identity' };
export const interpolateColor = (value, inputRange, outputColors) => outputColors[0] ?? 'transparent';

// Layout animations — no-op on web
export const FadeIn = {};
export const FadeOut = {};
export const FadeInUp = {};
export const FadeInDown = {};
export const SlideInLeft = {};
export const SlideInRight = {};
export const SlideOutLeft = {};
export const SlideOutRight = {};
export const Layout = {};
export const LinearTransition = {};
export const ZoomIn = {};
export const ZoomOut = {};

export default {
  useSharedValue,
  useDerivedValue,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  useAnimatedGestureHandler,
  useAnimatedRef,
  useAnimatedReaction,
  useFrameCallback,
  withTiming,
  withSpring,
  withDecay,
  withDelay,
  withRepeat,
  withSequence,
  cancelAnimation,
  runOnJS,
  runOnUI,
  createAnimatedComponent,
  interpolate,
  interpolateColor,
  Extrapolation,
  Animated: ReanimatedAnimated,
  FadeIn, FadeOut, FadeInUp, FadeInDown,
  SlideInLeft, SlideInRight, SlideOutLeft, SlideOutRight,
  Layout, LinearTransition, ZoomIn, ZoomOut,
};
