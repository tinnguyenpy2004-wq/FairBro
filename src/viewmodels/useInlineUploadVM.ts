import { useState } from "react";
import { pickImage } from "@/domain/logic/image.logic";
import { uploadTransactionAttachmentsApi } from "@/services/api/upload.api";
import { Attachment } from "@/domain/models/attachment.model";

interface UseInlineUploadVMResult {
  imageUri: string | null;
  loading: boolean;
  result: Attachment | null;
  pickImageFromDevice: () => Promise<void>;
  uploadImage: () => Promise<void>;
  reset: () => void;
}

export function useInlineUploadVM(
  groupId: string,
  transactionId?: string | null,
): UseInlineUploadVMResult {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Attachment | null>(null);

  /** chọn ảnh */
  const pickImageFromDevice = async () => {
    try {
      const image = await pickImage();
      if (image?.uri) {
        setImageUri(image.uri);
      }
    } catch (err) {
      console.error("Pick image error:", err);
    }
  };

  /** upload ảnh */
  const uploadImage = async () => {
    if (!imageUri || !groupId) return;

    try {
      setLoading(true);

      const resFn = await uploadTransactionAttachmentsApi(
          groupId, 
          transactionId || "", 
          [{ uri: imageUri }]
      );
      const res = resFn[0]; // Take first result

      setResult(res);
    } catch (err) {
      console.error("Upload image error:", err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImageUri(null);
    setResult(null);
    setLoading(false);
  };

  return {
    imageUri,
    loading,
    result,
    pickImageFromDevice,
    uploadImage,
    reset,
  };
}
