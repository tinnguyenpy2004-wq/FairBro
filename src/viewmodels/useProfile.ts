import { useColorScheme } from "nativewind";

export const useProfile = () => {
  const { colorScheme, toggleColorScheme } = useColorScheme();

  const user = {
    name: "Nguyễn Văn A",
    email: "nguyenvana@example.com",
    avatar: "https://i.pravatar.cc/300", // Placeholder
    groupsCount: 5,
    balance: 250000,
  };

  const onLogout = () => {
    console.log("Logout pressed");
    // Implement logout logic here
  };

  const onEditProfile = () => {
    console.log("Edit Profile pressed");
  };

  return {
    user,
    colorScheme,
    toggleColorScheme,
    onLogout,
    onEditProfile,
  };
};
