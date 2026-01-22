import React from "react";
import { View, ScrollView } from "react-native";
import AppText from "@/components/atoms/Text/Text";
import ExpenseItem from "@/components/molecules/ExpenseItem/ExpenseItem";

export default function GroupDetailScreen() {
  const expenses = [
    {
      id: "24c5d010-e63c-4a2e-bfd2-ee9c0a9f61ce",
      title: "Ăn tối",
      paidBy: "Long",
      amount: 50000,
      date: "Hôm nay",
    },
    {
      id: "fb92e7d1-0767-447b-92c9-c4882ecadb07",
      title: "Taxi",
      paidBy: "Nam",
      amount: 80000,
      date: "Hôm nay",
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        <AppText size="lg" weight="bold" style={{ marginBottom: 12 }}>
          Recent Expenses
        </AppText>

        {expenses.map((item) => (
          <ExpenseItem
            key={item.id}
            title={item.title}
            paidBy={item.paidBy}
            amount={item.amount}
            date={item.date}
            onPressUpload={() => {
              console.log("🔥 OPEN UPLOAD FOR expenseId:", item.id);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}
