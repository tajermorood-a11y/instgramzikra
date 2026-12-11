import React, { useRef, useState } from 'react';
import { View, Pressable, FlatList, Animated, useWindowDimensions } from 'react-native';
import Text from './Text';
import Icon from './Icon';
import Avatar from './Avatar';
import RemoteImage from './RemoteImage';
import { useColors } from '../store/themeStore';
import { timeAgo } from '../lib/format';

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// منشور بأسلوب PostCell: رأس + صور (تمرير أفقي) + أزرار + إعجابات + وصف + تعليقات + وقت
export default function MemoryCard({ memory, onOpen, onLike, onMore, canMore, detail = false }) {
  const C = useColors();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const lastTap = useRef(0);
  const pop = useRef(new Animated.Value(0)).current;

  const media = memory.media || [];
  const cover = media[0];
  // النسبة من الصورة الأولى مع حدود إنستغرام (4:5 إلى 1.25:1) والعرض بلا قص (contain)
  const ratio = cover?.width && cover?.height ? clamp(cover.width / cover.height, 0.8, 1.25) : 1;
  const height = Math.round(width / ratio);

  const likePop = () => {
    pop.setValue(0);
    Animated.sequence([
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 5 }),
      Animated.delay(280),
      Animated.timing(pop, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]).start();
  };

  // لمسة واحدة تفتح المنشور، ولمستان سريعتان تعجبان به
  const onImagePress = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      if (!memory.liked) onLike?.(memory);
      likePop();
      return;
    }
    lastTap.current = now;
    setTimeout(() => {
      if (lastTap.current && Date.now() - lastTap.current >= 290) {
        lastTap.current = 0;
        if (!detail) onOpen?.(memory);
      }
    }, 300);
  };

  const likes = memory.like_count;
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.15] });

  return (
    <View style={{ backgroundColor: C.bg, paddingBottom: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8 }}>
        <Avatar id={memory.author?.avatar_id} size={36} />
        <View style={{ flex: 1 }}>
          <Text bold numberOfLines={1} style={{ lineHeight: 18 }}>
            {memory.author?.display_name || 'مستخدم'}
          </Text>
          <Text variant="small" muted numberOfLines={1} style={{ lineHeight: 15 }}>
            {memory.room_name}
          </Text>
        </View>
        {canMore ? (
          <Pressable onPress={() => onMore?.(memory)} hitSlop={10} style={{ padding: 6 }}>
            <Icon name="more" size={22} color={C.text} strokeWidth={3} />
          </Pressable>
        ) : null}
      </View>

      <Pressable onPress={onImagePress}>
        <FlatList
          data={media}
          keyExtractor={(m) => m.id}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          scrollEnabled={media.length > 1}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          initialNumToRender={2}
          windowSize={3}
          renderItem={({ item }) => (
            <RemoteImage id={item.id} variant="full" contentFit="contain" style={{ width, height }} />
          )}
        />
        {media.length > 1 ? (
          <View
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              backgroundColor: 'rgba(0,0,0,0.62)',
              borderRadius: 14,
              paddingHorizontal: 10,
              paddingVertical: 2,
            }}
          >
            <Text variant="small" bold color="#FFFFFF" style={{ lineHeight: 18 }}>
              {index + 1}/{media.length}
            </Text>
          </View>
        ) : null}
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pop,
            transform: [{ scale }],
          }}
        >
          <Icon name="heart" size={92} color="#FFFFFF" filled strokeWidth={1} />
        </Animated.View>
      </Pressable>

      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingTop: 10, gap: 16 }}>
        <Pressable onPress={() => onLike?.(memory)} hitSlop={8}>
          <Icon name="heart" size={26} color={memory.liked ? C.heart : C.text} filled={memory.liked} strokeWidth={1.9} />
        </Pressable>
        <Pressable onPress={() => onOpen?.(memory)} hitSlop={8}>
          <Icon name="comment" size={25} color={C.text} strokeWidth={1.9} />
        </Pressable>
        {media.length > 1 ? (
          <View
            pointerEvents="none"
            style={{ position: 'absolute', left: 0, right: 0, top: 20, flexDirection: 'row', justifyContent: 'center', gap: 4 }}
          >
            {media.map((m, i) => (
              <View
                key={m.id}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i === index ? C.primary : C.border,
                }}
              />
            ))}
          </View>
        ) : null}
      </View>

      <View style={{ paddingHorizontal: 12, paddingTop: 6, gap: 3 }}>
        <Text bold>{likes === 0 ? 'كن أول من يعجب بهذا' : `${likes} إعجاب`}</Text>
        <Text numberOfLines={detail ? undefined : 2}>
          <Text bold>{memory.author?.display_name || 'مستخدم'} </Text>
          {memory.title}
        </Text>
        {detail && memory.description ? <Text>{memory.description}</Text> : null}
        {!detail && memory.comment_count > 0 ? (
          <Pressable onPress={() => onOpen?.(memory)}>
            <Text muted>عرض كل التعليقات ({memory.comment_count})</Text>
          </Pressable>
        ) : null}
        <Text variant="small" muted>
          {timeAgo(memory.created_at)}
        </Text>
      </View>
    </View>
  );
}
