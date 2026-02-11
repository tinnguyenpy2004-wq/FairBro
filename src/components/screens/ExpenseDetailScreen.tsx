import { View, Image, TouchableOpacity } from "react-native";
import AppText from "@/components/atoms/Text/AppText";
import { useRoute } from "@react-navigation/native";
import { useState } from "react";
import { pickImage } from "src/utils/pickImage";

export default function ExpenseDetailScreen() {
  const route = useRoute<any>();
  const { expenseId } = route.params;

  const [image, setImage] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handlePick = async () => {
    const result = await pickImage();
    if (result) setImage(result);
  };

  const handleUpload = async () => {
    setLoading(true);

    // TODO: gọi API upload
    console.log("Upload cho expense:", expenseId);
    console.log(image);

    setLoading(false);
  };

  return (
    <View className="flex-1 bg-white p-4">
      <AppText className="font-bold text-lg mb-4">Upload ảnh hoá đơn</AppText>

      <TouchableOpacity
        onPress={handlePick}
        className="border border-dashed border-slate-400 h-40 rounded-xl items-center justify-center"
      >
        {image ? (
          <Image
            source={{ uri: image.uri }}
            className="w-full h-full rounded-xl"
          />
        ) : (
          <AppText className="text-slate-500">Chọn ảnh</AppText>
        )}
      </TouchableOpacity>

      {image && (
        <TouchableOpacity
          onPress={handleUpload}
          disabled={loading}
          className="bg-blue-500 mt-4 py-3 rounded-xl items-center"
        >
          <AppText className="text-white font-bold">
            {loading ? "Đang tải..." : "Tải ảnh lên"}
          </AppText>
        </TouchableOpacity>
      )}
    </View>
  );
}
