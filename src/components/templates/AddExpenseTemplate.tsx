import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  Alert,
  useColorScheme,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Text } from "../atoms/Text/Text";
import { Button } from "../atoms/Button/Button";
import { Input } from "../atoms/Input/Input";
import { PickerRow } from "../molecules/PickerRow/PickerRow";
import { Colors } from "../../constants/Colors";
import { CustomModal } from "@/components/molecules/CustomModal/CustomModal";
import { GroupMember } from "@/domain/models/Group";
import { useLanguageStore } from "@/services/store/language.store";
import { useAuthStore } from "@/services/store/auth.store";
import { Category } from "@/domain/models/Category";
import { Transaction, TransactionPayload } from "@/domain/models/Expense";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";

interface Props {
  groupId: string;
  expenses: Transaction[];
  members: GroupMember[];
  currency: string;
  categories: Category[];
  onAddTransaction: (payload: TransactionPayload) => Promise<void>;
  images: ImagePicker.ImagePickerAsset[];
  onPickLibrary: () => void;
  onPickCamera: () => void;
  onPreviewImage: (uri: string) => void;
  onRemoveImage: (uri: string) => void;
  initialData?: any;
}

type SplitType = "equal" | "custom" | "parts";

// Helper to format currency input
const formatNumber = (num: string) => {
  if (!num) return "";
  const cleaned = num.replace(/\D/g, "");
  return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const parseNumber = (formatted: string) => {
  return formatted.replace(/,/g, "");
};

// ... (helpers)

export function AddExpenseTemplate({
  members: allMembers,
  currency,
  categories,
  onAddTransaction,
  images,
  onPickLibrary,
  onPickCamera,
  onPreviewImage,
  onRemoveImage,
  initialData,
}: Props) {
  const theme = useColorScheme() || "dark";
  const isDark = theme === "dark";
  const color = Colors[theme];
  // Revert specific background colors to match original design or theme
  const bgColor = color.background;
  const cardColor = color.card;
  const textColor = color.text;
  const subTextColor = color.subText;

  const t = useLanguageStore((s) => s.t);

  const isEditMode = !!initialData;
  const members = useMemo(() => {
    return allMembers.filter(
      (m) =>
        m.is_active !== false ||
        (isEditMode &&
          (initialData?.payer_id === m.user.id ||
            initialData?.payer?.id === m.user.id ||
            initialData?.splits?.some(
              (s: any) => (s.user_id || s.id) === m.user.id
            )))
    );
  }, [allMembers, initialData, isEditMode]);

  // STATE
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState(""); // Stores formatted string
  const [payerId, setPayerId] = useState<string>("");
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
  const [isAdding, setIsAdding] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);

  // SPLIT LOGIC STATE
  const [splitType, setSplitType] = useState<SplitType>("equal");
  // Store values for each user: boolean (for equal), number (for parts/amount)
  const [memberSplits, setMemberSplits] = useState<
    Record<string, { selected: boolean; value: string }>
  >({});

  // INITIAL LOAD
  useEffect(() => {
    // Default Payer
    if (!payerId && members.length > 0) {
      setPayerId(members[0].user.id);
    }

    // Default Splits
    if (members.length > 0 && Object.keys(memberSplits).length === 0) {
      const initialSplits: Record<string, any> = {};
      members.forEach((m) => {
        initialSplits[m.user.id] = { selected: true, value: "1" }; // Default 1 part
      });
      setMemberSplits(initialSplits);
    }

    // Load Initial Data (Edit Mode)
    if (initialData) {
      setTitle(initialData.title || "");
      setAmount(
        initialData.amount
          ? formatNumber(String(parseFloat(initialData.amount)))
          : "",
      );
      if (initialData.payer_id || initialData.payer?.id) {
        setPayerId(initialData.payer_id || initialData.payer?.id);
      }
      if (initialData.category_id) setCategoryId(initialData.category_id);

      // Load Split Data
      if (initialData.split_type) {
        setSplitType(initialData.split_type as SplitType);
        const newSplits: Record<string, any> = {};
        // Initialize all members first
        members.forEach(
          (m) => (newSplits[m.user.id] = { selected: false, value: "0" }),
        );

        if (initialData.splits) {
          initialData.splits.forEach((s: any) => {
            const uid = s.user_id || s.id;
            newSplits[uid] = {
              selected: true,
              value: s.share_amount
                ? String(s.share_amount)
                : initialData.split_type === "parts"
                  ? "1"
                  : "0",
            };
          });
        }
        setMemberSplits(newSplits);
      }
    }
  }, [members, initialData]);

  // Handle Split Value Change
  const handleSplitChange = (userId: string, val: string) => {
    // For 'parts', we want integer usually, but let's allow string input. For 'custom' amounts, format it.
    let cleanVal = val;
    if (splitType === "custom") {
      cleanVal = parseNumber(val);
    }
    setMemberSplits((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], value: cleanVal, selected: true },
    }));
  };

  const handleToggleMember = (userId: string) => {
    setMemberSplits((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], selected: !prev[userId].selected },
    }));
  };

  // Select All / Deselect All
  const isAllSelected = members.every((m) => memberSplits[m.user.id]?.selected);
  const handleSelectAll = () => {
    const newState = !isAllSelected;
    setMemberSplits((prev) => {
      const next = { ...prev };
      members.forEach((m) => {
        if (next[m.user.id]) {
          next[m.user.id] = { ...next[m.user.id], selected: newState };
        }
      });
      return next;
    });
  };

  // Stepper for Parts
  const stepPart = (userId: string, delta: number) => {
    setMemberSplits((prev) => {
      const currentVal = parseFloat(prev[userId]?.value || "0") || 0;
      const newVal = Math.max(0, currentVal + delta);
      return {
        ...prev,
        [userId]: {
          ...prev[userId],
          value: String(newVal),
          selected: newVal > 0, // Auto-select if > 0, deselect if 0? Or just keep selection logic independent?
          // User asked for "like Tricount", usually if count > 0 it is included.
          // But let's keep "selected" as the primary inclusion flag for now to be safe, or sync them.
          // Let's stick to "selected" checkbox being the master switch, but + increments value.
          // Actually, better UX: if I press +, it should auto-check.
        },
      };
    });
  };

  // CALCULATE DISPLAY AMOUNTS
  const calculatedSplits = useMemo(() => {
    const totalAmount = parseFloat(parseNumber(amount)) || 0;
    const result: Record<string, number> = {};

    const activeMembers = members.filter(
      (m) => memberSplits[m.user.id]?.selected,
    );

    if (splitType === "equal") {
      if (activeMembers.length === 0) return {};
      const share = totalAmount / activeMembers.length;
      activeMembers.forEach((m) => {
        result[m.user.id] = share;
      });
    } else if (splitType === "parts") {
      let totalParts = 0;
      activeMembers.forEach((m) => {
        totalParts += parseFloat(memberSplits[m.user.id]?.value || "0") || 0;
      });
      if (totalParts === 0) return {};
      activeMembers.forEach((m) => {
        const part = parseFloat(memberSplits[m.user.id]?.value || "0") || 0;
        result[m.user.id] = (totalAmount * part) / totalParts;
      });
    } else if (splitType === "custom") {
      members.forEach((m) => {
        if (memberSplits[m.user.id]?.selected) {
          result[m.user.id] =
            parseFloat(memberSplits[m.user.id]?.value || "0") || 0;
        }
      });
    }
    return result;
  }, [amount, splitType, memberSplits, members]);

  // SUBMIT
  const handleSubmit = async () => {
    if (!title.trim()) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Nhập tên khoản chi",
      });
      return;
    }
    const numAmount = parseFloat(parseNumber(amount));
    if (isNaN(numAmount) || numAmount <= 0) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Nhập số tiền hợp lệ",
      });
      return;
    }

    const finalSplits = Object.entries(calculatedSplits)
      .map(([uid, share]) => ({
        user_id: uid,
        share_amount: share,
      }))
      .filter((s) => s.share_amount > 0);

    if (finalSplits.length === 0) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Chọn ít nhất 1 người chia tiền",
      });
      return;
    }

    if (splitType === "custom") {
      const sum = finalSplits.reduce((acc, curr) => acc + curr.share_amount, 0);
      if (Math.abs(sum - numAmount) > 100) {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: `Tổng chia (${sum.toLocaleString("en-US")}) không khớp tổng tiền (${numAmount.toLocaleString("en-US")})`,
        });
        return;
      }
    }

    setIsAdding(true);
    try {
      await onAddTransaction({
        title: title.trim(),
        amount: numAmount,
        currency,
        payer_id: payerId,
        category_id: categoryId,
        transaction_date: new Date().toISOString(),
        split_type: splitType,
        splits: finalSplits,
      });
    } finally {
      setIsAdding(false);
    }
  };

  const insets = useSafeAreaInsets();

  /* 
     Fix for keyboard covering input:
     - On Android, we enable 'padding' but with 0 offset. 
     - This works with the OS's native adjustResize to ensure the input is pushed up just enough, 
     - without adding the extra header height gap causing the 'large white space'.
  */
  // Helper to translate category
  const t_category = (name: string) => {
    const key = name.toLowerCase().replace(/ & /g, "_").replace(/ /g, "_"); // e.g. "Food & Drink" -> "food_drink", "Transportation" -> "transportation"
    // Simple mapping attempt
    // try specific keys first
    if (key.includes("transport") || key.includes("taxi"))
      return t.category?.transportation || name;
    if (key.includes("food") || key.includes("eat") || key.includes("drink"))
      return t.category?.food || name;
    if (
      key.includes("shop") ||
      key.includes("grocer") ||
      key.includes("market")
    )
      return t.category?.shopping || name;
    if (key.includes("entertain") || key.includes("movie"))
      return t.category?.entertainment || name;
    if (key.includes("home") || key.includes("rent") || key.includes("house"))
      return t.category?.home || name;
    if (key.includes("util") || key.includes("bill"))
      return t.category?.utilities || name;
    if (key.includes("travel") || key.includes("trip"))
      return t.category?.travel || name;
    if (
      key.includes("health") ||
      key.includes("doctor") ||
      key.includes("pharmacy")
    )
      return t.category?.health || name;
    if (key.includes("other")) return t.category?.other || name;

    return name;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: bgColor }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16, paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {/* INPUT FORM WITHOUT CARD */}
        <Input
          placeholder={t.group_detail.expense_content_placeholder}
          value={title}
          onChangeText={setTitle}
          containerStyle="mb-3" 
          style={{
            color: textColor,
          }}
          placeholderTextColor={subTextColor}
        />

        <View style={styles.amountBox}>
          <Text style={[styles.currencyLabel, { color: color.primary }]}>
            {currency === "VND" ? "₫" : "$"}
          </Text>
          <TextInput
            style={[styles.amountInput, { color: textColor }]}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={subTextColor}
            value={amount}
            onChangeText={(t) => setAmount(formatNumber(t))}
          />
        </View>

        <View style={styles.categoryRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 4 }}
            keyboardShouldPersistTaps="handled"
          >
            {categories.map((item) => {
              const selected = item.id === categoryId;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setCategoryId(item.id)}
                  style={[
                    styles.categoryItem,
                    { 
                      backgroundColor: selected ? color.primary : (isDark ? color.input : cardColor),
                      ...(selected || isDark ? {} : {
                         shadowColor: "#000",
                         shadowOffset: { width: 0, height: 1 },
                         shadowOpacity: 0.05,
                         shadowRadius: 2,
                         elevation: 2,
                      })
                    },
                  ]}
                >
                  <Text style={styles.categoryIcon}>{item.icon}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
        {categoryId && (
          <Text
            style={{
              marginBottom: 12,
              color: subTextColor,
              fontSize: 13,
              marginLeft: 4,
            }}
          >
            {categories?.find((c) => c.id === categoryId)?.name
              ? t_category(categories.find((c) => c.id === categoryId)!.name)
              : ""}
          </Text>
        )}

        {/* The rest of the component... */}

        <Text style={[styles.label, { color: textColor }]}>
          {t.group_detail.receipt_image}
        </Text>
        <View style={styles.imageRow}>
          <TouchableOpacity
            style={[
              styles.imagePicker,
              { 
                backgroundColor: isDark ? color.input : cardColor, 
                borderColor: color.border,
                ...(isDark ? {} : {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 2,
                })
              },
            ]}
            onPress={() => {
              /*
              const user = useAuthStore.getState().user;
              if (user?.subscription_tier === "pro") {
                setShowImageModal(true);
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Tính năng FairBro Pro',
                  text2: 'Vui lòng nâng cấp Pro để đính kèm hóa đơn/ảnh.',
                });
              }
              */
              setShowImageModal(true);
            }}
          >
            <MaterialCommunityIcons
              name="camera-plus"
              size={26}
              color={subTextColor}
            />
            <Text style={[styles.imageText, { color: subTextColor }]}>
              {t.upload?.add_image}
            </Text>
          </TouchableOpacity>

          {images.map((img) => (
            <View key={img.uri} style={styles.imageWrapper}>
              <TouchableOpacity onPress={() => onPreviewImage(img.uri)}>
                <Image source={{ uri: img.uri }} style={styles.imagePreview} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.removeBtn, { backgroundColor: cardColor }]}
                onPress={() => setImageToDelete(img.uri)}
              >
                <MaterialCommunityIcons
                  name="close-circle"
                  size={24}
                  color="#ef4444"
                />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={[styles.rowPicker, { borderTopColor: color.border }]}>
          <PickerRow
            label={t.group_detail.payer}
            icon="account-outline"
            value={members.find((m) => m.user.id === payerId)?.user.name || ""}
            options={members.map((m) => ({
              id: m.user.id,
              label: m.user.name,
            }))}
            onSelect={(id) => setPayerId(id as string)}
            selectedIds={[payerId]}
          />

          {/* SPLIT TYPE PICKER & SELECT ALL CHECKBOX */}
          <View style={{ marginTop: 20 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <TouchableOpacity
                  onPress={handleSelectAll}
                  style={{ flexDirection: "row", alignItems: "center" }}
                >
                  <MaterialCommunityIcons
                    name={
                      isAllSelected
                        ? "checkbox-marked"
                        : "checkbox-blank-outline"
                    }
                    size={24}
                    color={color.primary}
                  />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 16,
                      fontWeight: "600",
                      color: textColor,
                    }}
                  >
                    {t.group_detail.split}
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  backgroundColor: color.input,
                  borderRadius: 8,
                  padding: 4,
                }}
              >
                {(["equal", "parts", "custom"] as SplitType[]).map((type) => {
                  let typeLabel = t.group_detail.split_type_equal;
                  if (type === "parts")
                    typeLabel = t.group_detail.split_type_parts;
                  if (type === "custom")
                    typeLabel = t.group_detail.split_type_custom;

                  return (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setSplitType(type)}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 6,
                        backgroundColor:
                          splitType === type ? color.card : "transparent",
                        ...(splitType === type && !isDark ? {
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.1,
                          shadowRadius: 1,
                          elevation: 1,
                        } : {})
                      }}
                    >
                      <Text
                        style={{
                          color: splitType === type ? textColor : subTextColor,
                          fontWeight: splitType === type ? "bold" : "normal",
                          fontSize: 12,
                          textTransform: "capitalize",
                        }}
                      >
                        {typeLabel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        <View
          style={{
            backgroundColor: cardColor,
            borderRadius: 16,
            overflow: "hidden",
            shadowColor: isDark ? "transparent" : "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: isDark ? 0 : 0.05,
            shadowRadius: 2,
            elevation: isDark ? 0 : 2,
            borderWidth: isDark ? 1 : 0,
            borderColor: color.border,
          }}
        >
          {members.map((member, index) => {
            const splitData = memberSplits[member.user.id] || {
              selected: false,
              value: "0",
            };
            const isSelected = splitData.selected;
            const share = calculatedSplits[member.user.id] || 0;

            return (
              <View
                key={member.user.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 16,
                  borderBottomWidth: index !== members.length - 1 ? 1 : 0,
                  borderBottomColor: color.border,
                }}
              >
                <TouchableOpacity
                  onPress={() => handleToggleMember(member.user.id)}
                >
                  <MaterialCommunityIcons
                    name={
                      isSelected ? "checkbox-marked" : "checkbox-blank-outline"
                    }
                    size={24}
                    color={isSelected ? color.primary : subTextColor}
                  />
                </TouchableOpacity>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontWeight: "600", color: textColor }}>
                    {member.user.name}
                  </Text>
                </View>

                {/* CONTROLS */}
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  {/* EQUAL MODE */}
                  {splitType === "equal" && (
                    <Text
                      style={{ color: isSelected ? textColor : subTextColor, paddingVertical: 4 }}
                    >
                      {isSelected
                        ? `${Math.round(share).toLocaleString("en-US")} ${currency === "VND" ? "₫" : currency}`
                        : "-"}
                    </Text>
                  )}

                  {/* PARTS MODE */}
                  {splitType === "parts" && (
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <View style={{ marginRight: 12, alignItems: "flex-end" }}>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: "bold",
                            color: textColor,
                            paddingVertical: 4,
                          }}
                        >
                          {splitData.value}x
                        </Text>
                        <Text style={{ fontSize: 10, color: subTextColor, paddingVertical: 2 }}>
                          {Math.round(share)
                            .toLocaleString("en-US")}{" "}
                          {currency === "VND" ? "₫" : currency}
                        </Text>
                      </View>
                      <View
                        style={{
                          flexDirection: "row",
                          backgroundColor: color.input,
                          borderRadius: 8,
                          alignItems: "center",
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => stepPart(member.user.id, -1)}
                          style={{ padding: 8 }}
                        >
                          <MaterialCommunityIcons
                            name="minus"
                            size={20}
                            color={textColor}
                          />
                        </TouchableOpacity>
                        <View
                          style={{
                            width: 1,
                            height: 16,
                            backgroundColor: subTextColor,
                          }}
                        />
                        <TouchableOpacity
                          onPress={() => stepPart(member.user.id, 1)}
                          style={{ padding: 8 }}
                        >
                          <MaterialCommunityIcons
                            name="plus"
                            size={20}
                            color={textColor}
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {/* CUSTOM AMOUNT MODE */}
                  {splitType === "custom" && (
                    <TextInput
                      style={{
                        color: textColor,
                        fontSize: 16,
                        textAlign: "right",
                        minWidth: 100,
                        padding: 8,
                        backgroundColor: color.input,
                        borderRadius: 8,
                      }}
                      value={
                        splitData.value ? formatNumber(splitData.value) : ""
                      }
                      onChangeText={(t) => handleSplitChange(member.user.id, t)}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={subTextColor}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Spacer to push button to bottom if content is short */}
        <View style={{ height: 20 }} />

        {/* BUTTON INSIDE SCROLLVIEW */}
        <Button
          title={
            isAdding
              ? "..."
              : initialData
                ? t.group_detail?.save || "Save"
                : t.group_detail?.add_expense_btn || "Add Transaction"
          }
          onPress={handleSubmit}
          style={{ backgroundColor: color.primary }}
          disabled={isAdding}
        />
      </ScrollView>

      {/* IMAGE SOURCE MODAL */}
      <Modal visible={showImageModal} transparent animationType="fade">
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
          onPress={() => setShowImageModal(false)}
          activeOpacity={1}
        >
          <View
            style={{
              backgroundColor: isDark ? "#1E293B" : "white",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 24,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "bold",
                color: textColor,
                marginBottom: 20,
                textAlign: "center",
              }}
            >
              {t.upload?.add_image}
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginBottom: 20,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setShowImageModal(false);
                  onPickCamera();
                }}
                style={{ alignItems: "center" }}
              >
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: "#F97316",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                  }}
                >
                  <MaterialCommunityIcons
                    name="camera"
                    size={32}
                    color="white"
                  />
                </View>
                <Text style={{ color: textColor, fontWeight: "500" }}>
                  Camera
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setShowImageModal(false);
                  onPickLibrary();
                }}
                style={{ alignItems: "center" }}
              >
                <View
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: "#3B82F6",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 8,
                  }}
                >
                  <MaterialCommunityIcons
                    name="image"
                    size={32}
                    color="white"
                  />
                </View>
                <Text style={{ color: textColor, fontWeight: "500" }}>
                  Photos
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      <CustomModal
        visible={!!imageToDelete}
        title={t.upload?.delete_confirm || "Xóa ảnh?"}
        message={t.upload?.delete_desc || "Bạn có chắc muốn xóa ảnh này?"}
        confirmText={t.upload?.delete || "Xóa"}
        cancelText={t.upload?.cancel || "Hủy"}
        onCancel={() => setImageToDelete(null)}
        onConfirm={() => {
          if (imageToDelete) {
            onRemoveImage(imageToDelete);
            setImageToDelete(null);
          }
        }}
        isDestructive={true}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },
  currencyLabel: {
    fontSize: 24,
    fontWeight: "bold",
    marginRight: 10,
  },
  amountInput: { fontSize: 32, fontWeight: "bold", flex: 1, paddingVertical: 10, lineHeight: 40 },
  categoryRow: {
    marginBottom: 16,
  },
  categoryItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 20,
  },
  categoryIcon: {
    fontSize: 25,
    textAlign: "center",
  },
  label: { marginTop: 10, fontWeight: "600" },
  imageRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    flexWrap: "wrap",
  },
  imagePicker: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  imageText: {
    fontSize: 11,
    marginTop: 4,
  },
  imageWrapper: {
    position: "relative",
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  removeBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    borderRadius: 12,
  },
  rowPicker: { borderTopWidth: 1, paddingTop: 10, marginBottom: 15 },
});
