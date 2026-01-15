// import { useEffect, useState } from "react";
// import { ActivityIndicator, View, StyleSheet } from "react-native";
// import { getGroups, Group } from "@/services/api/group.api";
// import { GroupListTemplate } from "@/components/templates/GroupListTemplate";

// export function GroupListScreen() {
//   const [groups, setGroups] = useState<Group[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     let mounted = true; // 👈 chặn memory leak

//     const loadGroups = async () => {
//       console.log("🚀 loadGroups start");

//       try {
//         const res = await Promise.race([
//           getGroups("ACCESS_TOKEN"),
//           new Promise<Group[]>((_, reject) =>
//             setTimeout(() => reject("TIMEOUT"), 5000)
//           ),
//         ]);

//         console.log("✅ API success", res);
//         if (mounted) setGroups(res);
//       } catch (err) {
//         console.log("❌ API fail → dùng MOCK", err);

//         if (mounted) {
//           setGroups([
//             {
//               id: "g1",
//               name: "Da Lat Trip 2024",
//               group_type: "trip",
//               role: "owner",
//               member_count: 4,
//               your_balance: 150000,
//               currency: "VND",
//             },
//             {
//               id: "g2",
//               name: "Tiền nhà tháng 1",
//               group_type: "home",
//               role: "member",
//               member_count: 2,
//               your_balance: -2000000,
//               currency: "VND",
//             },
//           ]);
//         }
//       } finally {
//         console.log("🧹 setLoading(false)");
//         if (mounted) setLoading(false);
//       }
//     };

//     loadGroups();

//     return () => {
//       mounted = false;
//     };
//   }, []);

//   if (loading) {
//     console.log("⏳ loading...");
//     return (
//       <View style={styles.loading}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   const totalBalance = groups.reduce(
//     (sum, g) => sum + g.your_balance,
//     0
//   );

//   return (
//     <GroupListTemplate
//       groups={groups}
//       totalBalance={totalBalance}
//     />
//   );
// }

// const styles = StyleSheet.create({
//   loading: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
// });
import { View, StyleSheet } from "react-native";
import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { Group } from "@/services/api/group.api";

export function GroupListScreen() {
  const groups: Group[] = [
    {
      id: "g1",
      name: "Da Lat Trip 2024",
      group_type: "trip",
      role: "owner",
      member_count: 4,
      your_balance: 150000,
      currency: "VND",
    },
    {
      id: "g2",
      name: "Tiền nhà tháng 1",
      group_type: "home",
      role: "member",
      member_count: 2,
      your_balance: -2000000,
      currency: "VND",
    },
  ];

  const totalBalance = groups.reduce(
    (sum, g) => sum + g.your_balance,
    0
  );

  return (
    <View style={styles.container}>
      <GroupListTemplate
        groups={groups}
        totalBalance={totalBalance}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,                 // 🔥 BẮT BUỘC
    backgroundColor: "#F8FAFC",
  },
});
