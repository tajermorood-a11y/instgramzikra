import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import Icon from './Icon';
import { AVATARS, STORY_GRADIENT } from '../constants/config';
import { useColors } from '../store/themeStore';

// ring: يضيف حلقة تدرّج على طريقة ستوري إنستغرام
export default function Avatar({ id, size = 40, ring = false }) {
  const C = useColors();
  const a = AVATARS.find((x) => x.id === id) || AVATARS[0];
  const face = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: a.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={a.icon} size={size * 0.5} color={C.black} strokeWidth={2} />
    </View>
  );
  if (!ring) return face;

  const outer = size + 10;
  return (
    <View style={{ width: outer, height: outer, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={outer} height={outer} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="avatarRing" x1="0" y1="1" x2="1" y2="0">
            <Stop offset="0" stopColor={STORY_GRADIENT[0]} />
            <Stop offset="0.35" stopColor={STORY_GRADIENT[1]} />
            <Stop offset="0.7" stopColor={STORY_GRADIENT[2]} />
            <Stop offset="1" stopColor={STORY_GRADIENT[3]} />
          </LinearGradient>
        </Defs>
        <Circle cx={outer / 2} cy={outer / 2} r={outer / 2 - 1.5} stroke="url(#avatarRing)" strokeWidth={2.5} fill="none" />
      </Svg>
      <View style={{ padding: 2, borderRadius: size, backgroundColor: C.bg }}>{face}</View>
    </View>
  );
}
