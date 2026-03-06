import React from "react";
import { 
  Modal, 
  View, 
  TouchableOpacity, 
  TouchableWithoutFeedback 
} from "react-native";
import { Text } from "@/components/atoms/Text/Text";

export interface CustomModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** 
   * If true, confirm button will be red (destructive action). 
   * If false, confirm button will be primary color (safe action).
   */
  isDestructive?: boolean;
}

export function CustomModal({
  visible,
  title,
  message,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  onConfirm,
  onCancel,
  isDestructive = true,
}: CustomModalProps) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}
    >
      <TouchableWithoutFeedback onPress={onCancel}>
        <View className="flex-1 justify-center items-center bg-black/50">
          <TouchableWithoutFeedback>
            <View className="w-[85%] bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl">
              <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">
                {title}
              </Text>
              <Text className="text-base text-slate-600 dark:text-slate-300 mb-6 text-center">
                {message}
              </Text>
              
              <View className="flex-row justify-between gap-3">
                <TouchableOpacity
                  className="flex-1 py-3 rounded-xl items-center justify-center bg-slate-100 dark:bg-slate-700"
                  onPress={onCancel}
                >
                  <Text className="text-slate-700 dark:text-slate-50 font-semibold text-base">
                    {cancelText}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className={`flex-1 py-3 rounded-xl items-center justify-center ${
                    isDestructive 
                      ? "bg-red-100 dark:bg-[#451a1a]" 
                      : "bg-blue-100 dark:bg-blue-900"
                  }`}
                  onPress={onConfirm}
                >
                  <Text 
                    className={`font-semibold text-base ${
                      isDestructive 
                        ? "text-red-600 dark:text-red-300" 
                        : "text-blue-600 dark:text-blue-300"
                    }`}
                  >
                    {confirmText}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
