# Hướng Dẫn Tích Hợp Magic Login - React Native Expo

**Phiên bản:** 1.0
**Cập nhật:** 2025-01-16
**Dành cho:** Frontend Developers (React Native Expo)

---

## Tổng Quan

Magic Login cho phép người dùng đăng nhập chỉ bằng email, **không cần mật khẩu**.

### Flow Đăng Nhập

```
App → Gửi email → Backend → Gửi link magic → User click link
→ App mở → Đổi token lấy JWT → Đăng nhập thành công
```

**Tính năng chính:**
- Tự động tạo tài khoản mới cho user chưa tồn tại
- Link hết hạn sau 15 phút
- Token dùng 1 lần rồi bị xóa
- Auto xác thực email sau khi đăng nhập

---

## API Endpoints

### 1. Yêu Cầu Magic Link

Gửi link đăng nhập đến email user.

**Endpoint:** `POST /api/v1/auth/magic-login-request`

**Request:**
```json
{
  "email": "user@example.com",
  "full_name": "John Doe"
}
```

**Response:** `200 OK`
```json
{
  "message": "Kiểm tra email để nhận link đăng nhập không cần mật khẩu."
}
```

---

### 2. Trang Magic Login (Smart Page)

Trang HTML thông minh xử lý link cho mobile và desktop.

**Endpoint:** `GET /api/v1/auth/magic-login?token={token}`

- **Mobile**: Tự động redirect sang app sau 1.5s
- **Desktop**: Hiện QR code để điện thoại quét
- **Link hết hạn**: Hiện thông báo lỗi

---

### 3. Đổi Magic Token Lấy JWT

Đổi token tạm lấy JWT chính thức.

**Endpoint:** `POST /api/v1/auth/exchange-token`

**Request:**
```json
{
  "token": "XYZ123...",
  "device_id": "optional-device-id"
}
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "token_type": "bearer"
}
```

**Error:**
- `400`: "Magic token không hợp lệ"
- `400`: "Magic token đã hết hạn (15 phút)"

---

### 4. Xác Thực Email

Xác thực email bằng token.

**Endpoint:** `GET /api/v1/auth/verify-email?token={token}`

**Response:** `200 OK`
```json
{
  "message": "Xác thực email thành công! Bạn có thể đăng nhập."
}
```

---

## React Native Expo Implementation

### 1. Cấu Hình Deep Link

**app.json** (Expo config):
```json
{
  "expo": {
    "scheme": "sharingmoney",
    "android": {
      "intentFilters": [
        {
          "action": "VIEW",
          "data": {
            "scheme": "sharingmoney",
            "host": "magic-login"
          }
        }
      ]
    },
    "ios": {
      "infoPlist": {
        "CFBundleURLTypes": [
          {
            "CFBundleURLSchemes": ["sharingmoney"]
          }
        ]
      }
    }
  }
}
```

**Xử lý Deep Link:**
```typescript
import * as Linking from 'expo-linking';
import { useEffect } from 'react';

export default function App() {
  useEffect(() => {
    // Handle deep link khi app mở
    const handleUrl = (url: string) => {
      if (url.includes('magic-login')) {
        const { queryParams } = Linking.parse(url);
        const token = queryParams?.token;

        if (token) {
          exchangeToken(token);
        }
      }
    };

    // App mở từ deep link
    Linking.getInitialURL().then((url) => {
      if (url) handleUrl(url);
    });

    // App đang chạy và nhận deep link
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleUrl(url);
    });

    return () => subscription.remove();
  }, []);

  return <YourApp />;
}
```

---

### 2. Gửi Yêu Cầu Magic Login

```typescript
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'https://api.yourdomain.com';

async function requestMagicLink(email: string, fullName: string) {
  try {
    const response = await fetch(`${API_URL}/api/v1/auth/magic-login-request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        full_name: fullName,
      }),
    });

    if (!response.ok) {
      throw new Error('Không thể gửi link');
    }

    const data = await response.json();
    Alert.alert('Thành công', data.message);
  } catch (error) {
    Alert.alert('Lỗi', 'Không thể gửi link. Vui lòng thử lại.');
  }
}
```

---

### 3. Đổi Token Lấy JWT

```typescript
import * as SecureStore from 'expo-secure-store';

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

async function exchangeToken(token: string) {
  try {
    const response = await fetch(`${API_URL}/api/v1/auth/exchange-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Không thể đổi token');
    }

    const data: TokenResponse = await response.json();

    // Lưu token an toàn
    await SecureStore.setItemAsync('access_token', data.access_token);
    await SecureStore.setItemAsync('refresh_token', data.refresh_token);

    // Điều hướng đến màn hình chính
    router.push('/dashboard');
  } catch (error) {
    Alert.alert(
      'Lỗi',
      'Link không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu link mới.',
      [{ text: 'OK', onPress: () => router.push('/login') }]
    );
  }
}
```

---

### 4. Sử Dụng JWT Cho API Calls

```typescript
import { create } from 'apisauce';

const api = create({
  baseURL: `${API_URL}/api/v1`,
});

// Add interceptor để tự động thêm access_token
api.addAsyncRequestTransform(async (request) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    request.headers['Authorization'] = `Bearer ${token}`;
  }
});

// Handle token refresh
api.addAsyncResponseTransform(async (response, request) => {
  if (response.status === 401) {
    const refreshToken = await SecureStore.getItemAsync('refresh_token');

    if (refreshToken) {
      try {
        const refreshResponse = await api.post('/auth/refresh', {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token } = refreshResponse.data;

        await SecureStore.setItemAsync('access_token', access_token);
        await SecureStore.setItemAsync('refresh_token', refresh_token);

        // Retry request cũ với token mới
        request.headers['Authorization'] = `Bearer ${access_token}`;
        return api.any(request);
      } catch (refreshError) {
        // Refresh token hết hạn -> Logout
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
        router.replace('/login');
        throw refreshError;
      }
    }
  }
});
```

---

### 5. Component Màn Hình Login

```typescript
import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');

  const handleRequestLink = async () => {
    if (!email || !fullName) {
      Alert.alert('Lỗi', 'Vui lòng nhập email và tên');
      return;
    }

    await requestMagicLink(email, fullName);

    // Show thông báo chờ email
    Alert.alert(
      'Đã gửi link',
      'Kiểm tra email và nhấn vào link để đăng nhập',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 20 }}>Đăng nhập</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      <TextInput
        placeholder="Họ tên"
        value={fullName}
        onChangeText={setFullName}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 12,
          marginBottom: 15,
          borderRadius: 8,
        }}
      />

      <Button title="Gửi Link Đăng Nhập" onPress={handleRequestLink} />
    </View>
  );
}
```

---

## Xử Lý Lỗi Thường Gặp

### 1. Link Hết Hạn

```typescript
if (error.message?.includes('đã hết hạn')) {
  Alert.alert(
    'Link hết hạn',
    'Link đã hết hạn (15 phút). Vui lòng yêu cầu link mới.',
    [{ text: 'OK', onPress: () => router.push('/login') }]
  );
}
```

### 2. Token Đã Sử Dụng

```typescript
if (error.message?.includes('không hợp lệ')) {
  Alert.alert(
    'Link không hợp lệ',
    'Link này đã được sử dụng. Vui lòng yêu cầu link mới.',
    [{ text: 'OK', onPress: () => router.push('/login') }]
  );
}
```

### 3. Không Nhận Được Email

```typescript
async function resendLink() {
  try {
    await requestMagicLink(email, fullName);
    Alert.alert('Đã gửi', 'Link mới đã được gửi!');
  } catch (error) {
    Alert.alert('Lỗi', 'Không thể gửi link. Vui lòng thử lại sau.');
  }
}
```

---

## Checklist Testing

- [ ] User gửi request magic link thành công
- [ ] Nhận email trong thời gian hợp lý
- [ ] Click link trên mobile tự mở app
- [ ] Deep link được parse đúng token
- [ ] Đổi token thành công lấy JWT
- [ ] Token được lưu an toàn (SecureStore)
- [ ] API calls có Authorization header
- [ ] Token refresh hoạt động khi hết hạn
- [ ] Link hết hạn hiện thông báo lỗi
- [ ] Link đã dùng hiện thông báo lỗi
- [ ] New user được tạo tự động
- [ ] Email được đánh dấu verified

---

## Security Notes

1. **HTTPS**: Luôn dùng HTTPS cho API calls
2. **Secure Storage**: Dùng `expo-secure-store` lưu JWT
3. **Short Expiry**: Magic token hết hạn 15 phút
4. **One-Time Use**: Token bị xóa sau khi đổi
5. **No Logs**: Không log token ra console

---

## Lỗi Thường Gặp

### Không nhận được email
- Kiểm tra spam/junk folder
- Verify đúng email
- Thử gửi lại

### Deep link không mở app
- Verify scheme trong `app.json`
- Build lại app sau khi config
- Check nút "Mở App Ngay" trên trang HTML

### Token exchange thất bại
- Link đã quá 15 phút
- Token đã được dùng
- Token bị sửa khi copy

---

## Resources

- [Swagger UI](http://localhost:8000/docs)
- [Backend Magic Login Design](./plans/2025-01-15-magic-login-design.md)
- [Expo Deep Link Docs](https://docs.expo.dev/guides/linking/)

---

**Phiên bản:** 1.0
**Cập nhật:** 2025-01-16
