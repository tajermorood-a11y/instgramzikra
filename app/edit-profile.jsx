import React, { useState } from 'react';
import { ScrollView, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../src/components/Screen';
import Text from '../src/components/Text';
import Input from '../src/components/Input';
import Avatar from '../src/components/Avatar';
import { showToast } from '../src/components/Toast';
import { useAuthStore } from '../src/store/authStore';
import { useColors } from '../src/store/themeStore';
import { updateProfile } from '../src/lib/api';

// تعديل الملف الشخصي (EditProfileView): تغيير الصورة الرمزية والاسم الظاهر
export default function EditProfile() {
  const C = useColors();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.display_name || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError('');
    if (name.trim().length < 2) return setError('اكتب اسماً ظاهراً من حرفين على الأقل.');
    if (saving) return;
    setSaving(true);
    try {
      const u = await updateProfile({ displayName: name });
      setUser(u);
      showToast('تم حفظ الاسم', 'success');
      router.back();
    } catch (e) {
      setError(e.message);
    }
    setSaving(false);
  };

  return (
    <Screen
      title="تعديل الملف الشخصي"
      back
      right={
        <Pressable onPress={save} hitSlop={8} disabled={saving} style={{ paddingHorizontal: 6, height: 44, justifyContent: 'center', opacity: saving ? 0.5 : 1 }}>
          <Text bold color={C.primary}>تم</Text>
        </Pressable>
      }
    >
      <ScrollView contentContainerStyle={{ gap: 16, paddingVertical: 20 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Avatar id={user?.avatar_id} size={90} />
          <Pressable onPress={() => router.push('/avatar')} hitSlop={8}>
            <Text bold color={C.primary}>تغيير الصورة الرمزية</Text>
          </Pressable>
        </View>
        <Input label="الاسم الظاهر" value={name} onChangeText={setName} maxLength={32} error={error} />
        <View style={{ gap: 6 }}>
          <Text variant="caption" muted bold>اسم المستخدم</Text>
          <Text style={{ writingDirection: 'ltr', textAlign: 'right' }} muted>@{user?.username}</Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
