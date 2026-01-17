export const translations = {
  vi: {
    navigation: {
      expenses: "Hóa đơn",
      balance: "Số dư",
      photos: "Ảnh",
      settings: "Cài đặt",
      create_group: "Tạo nhóm",
    },
    settings: {
      title: "Cài đặt",
      sign_in_email: "Đăng nhập bằng Email",
      notifications: "Thông báo",
      dark_mode: "Chế độ tối",
      language: "Ngôn ngữ",
      guest_continue: "Tiếp tục với tư cách Khách",
      logout: "Đăng xuất",
      select_language: "Chọn ngôn ngữ",
      cancel: "Hủy",
      edit_profile: "Chỉnh sửa thông tin",
      full_name: "Họ và tên",
      save_changes: "Lưu thay đổi",
      delete_account: "Xóa tài khoản",
      delete_confirmation_title: "Xóa tài khoản?",
      delete_confirmation_message: "Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa tài khoản không?",
    },
    balance: {
      title: "Số dư",
      total_balance: "Tổng số dư",
      you_owe: "Bạn nợ",
      owe_you: "Bạn được trả",
      details: "Chi tiết",
    },
    common: {
      guest: "Khách",
      not_logged_in: "Chưa đăng nhập",
    }
  },
  en: {
    navigation: {
      expenses: "Expenses",
      balance: "Balance",
      photos: "Photos",
      settings: "Settings",
      create_group: "Create Group",
    },
    settings: {
      title: "Settings",
      sign_in_email: "Sign in with Email",
      notifications: "Notifications",
      dark_mode: "Dark Mode",
      language: "Language",
      guest_continue: "Continue as Guest",
      logout: "Logout",
      select_language: "Select Language",
      cancel: "Cancel",
      edit_profile: "Edit Profile",
      full_name: "Full Name",
      save_changes: "Save Changes",
      delete_account: "Delete Account",
      delete_confirmation_title: "Delete Account?",
      delete_confirmation_message: "This action cannot be undone. Are you sure you want to delete your account?",
    },
    balance: {
      title: "Balance",
      total_balance: "Total Balance",
      you_owe: "You owe",
      owe_you: "Owe you",
      details: "Details",
    },
    common: {
      guest: "Guest",
      not_logged_in: "Not signed in",
    }
  }
};

export type Language = 'vi' | 'en';
export type TranslationKey = keyof typeof translations.en;
