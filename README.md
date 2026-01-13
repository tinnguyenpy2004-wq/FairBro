# Sharing Money Frontend

Ứng dụng mobile Sharing Money, xây dựng bằng **React Native**, áp dụng **Atomic Design**, **MVVM** và **Domain-driven design** nhằm đảm bảo khả năng mở rộng, testable và maintainable cho dự án dài hạn.

[![React Native](https://img.shields.io/badge/React%20Native-0.74+-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)
[![Architecture](https://img.shields.io/badge/Architecture-Atomic%20Design-green.svg)]()

---

## 🚀 Quick Start

```bash
# 1. Cài dependencies
npm install

# 2. Chạy Metro
npm start

# 3. Chạy Android
npm run android

# 4. Chạy iOS
npm run ios
```
Yêu cầu môi trường:
- Node.js 18+
- Android Studio / Xcode
- React Native CLI

---

## 📁 Project Structure

```
src/
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   ├── templates/
│   └── screens/
│
├── viewmodels/
├── services/
│   ├── api/
│   └── store/
│
├── domain/
│   ├── models/
│   └── logic/
│
├── constants/
└── navigation/
```

**Kiến trúc:**
```
Screen
  ↓
ViewModel
  ↓
Service / Store
  ↓
Domain Logic
```
---

## ⚠ Nguyên tắc

- UI không chứa logic nghiệp vụ
- ViewModel không render UI
- Domain không phụ thuộc React Native
- API không quản lý state
- Business logic test độc lập

Xem chi tiết: [Atomic Design](PatternDesign_ATOMIC-DESIGN.txt)

---

## 🔱 MVVM implementation

| Layer      | Trách nhiệm                                   |
|------------|-----------------------------------------------|
| Screen     | Bind navigation + ViewModel                   |
| ViewModel  | Quản lý state, gọi API, xử lý logic            |
| Service    | Giao tiếp backend / store                     |
| Domain     | Business logic thuần                          |


Mỗi `Screen` bắt buộc có `ViewModel` tương ứng.

---

## 🛠️ Tech Stack

| Component     | Technology                          |
|---------------|-------------------------------------|
| Framework     | React Native                        |
| Language      | TypeScript                          |
| Navigation    | React Navigation                    |
| State         | Zustand                             |
| API           | Axios / Fetch                       |
| Architecture  | Atomic Design + MVVM                |
| Formatting    | ESLint + Prettier                   |

---

## 🔄 Git Workflow (GitFlow)

```
main (protected)
└── dev (protected)
    ├── feat/ui-group-list
    ├── feat/add-expense
    └── fix/balance-calc
```

**Quy trình phát triển:**

```bash
# 1. Tạo branch từ dev
git checkout dev
git pull origin dev
git checkout -b feat/ten-tinh-nang

# 2. Code và commit
git add .
git commit -m "feat: add feature"

# 3. Push và tạo PR
git push -u origin feat/ten-tinh-nang
# Tạo PR: feat/ten-tinh-nang → dev
```
**Quy tắc:**
- ✅ Luôn tạo branch từ `dev`
- ✅ PR phải qua review của lead
- ✅ Chạy `make test` và `make lint` trước khi push
- ❌ Không push trực tiếp lên `main` hoặc `dev`

Chi tiết: [docs/git-workflow.md](docs/git-workflow.md)

---

## 🤝 Contributing

1. **Đọc tài liệu** – README và Architecture
2. **Tuân thủ kiến trúc** – Atomic Design + MVVM
3. **Code** – Rõ ràng, đúng conventions
4. **Cấu trúc** – Không phá vỡ structure hiện tại
5. **PR** – Tạo Pull Request vào `dev`

**Checklist trước khi PR:**
- [ ] Không gọi API trong UI
- [ ] Mỗi Screen có ViewModel tương ứng
- [ ] Logic nằm đúng layer (UI / ViewModel / Domain)
- [ ] Code đã được format chuẩn

---

## 📄 License

MIT
