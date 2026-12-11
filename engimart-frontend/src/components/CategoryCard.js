import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const LIGHT_BG = ['#FF6B00', '#10B981', '#2563EB', '#E11D48', '#7C3AED', '#0D9488'];
const DARK_BG  = ['#EA580C', '#059669', '#1D4ED8', '#BE123C', '#6D28D9', '#0F766E'];
const LABELS   = ['★ PRO TIER', '⚡ HOT', '💎 PREMIUM', '⭐ RATED', '📦 FAST', '✨ SECURE'];

const CategoryCard = ({ category, onPress, index }) => {
  const { isDark } = useTheme();
  const i = (index || 0) % LIGHT_BG.length;
  const bg = isDark ? DARK_BG[i] : LIGHT_BG[i];
  const tag = LABELS[i];

  return (
    <TouchableOpacity 
      style={[s.card, { backgroundColor: bg }]} 
      onPress={onPress} 
      activeOpacity={0.9}
    >
      <View style={s.tagBox}><Text style={s.tagT}>{tag}</Text></View>
      <Text style={s.name} numberOfLines={2}>
        {category.name}
      </Text>
      <Text style={s.watermark} pointerEvents="none">
        {category.icon || '🔧'}
      </Text>
    </TouchableOpacity>
  );
};

const s = StyleSheet.create({
  card: { 
    width: '47%', 
    borderRadius: 24, 
    padding: 16, 
    minHeight: 125,
    marginBottom: 16, 
    justifyContent: 'space-between',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    overflow: 'hidden'
  },
  tagBox: { 
    backgroundColor: 'rgba(255,255,255,0.22)', 
    alignSelf: 'flex-start', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 6,
    marginBottom: 8
  },
  tagT: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  name: { 
    fontSize: 15, 
    fontWeight: '900', 
    color: '#FFFFFF', 
    letterSpacing: -0.2, 
    lineHeight: 20, 
    textShadowColor: 'rgba(0,0,0,0.15)', 
    textShadowOffset: { width: 0, height: 1 }, 
    textShadowRadius: 2,
    maxWidth: '85%',
    zIndex: 2
  },
  watermark: { 
    position: 'absolute', 
    right: -6, 
    bottom: -10, 
    fontSize: 64, 
    opacity: 0.25,
    transform: [{ rotate: '-10deg' }],
    zIndex: 1
  }
});

export default CategoryCard;
