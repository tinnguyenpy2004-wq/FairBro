import AsyncStorage from "@react-native-async-storage/async-storage";
import uuid from "react-native-uuid";

const DEVICE_ID_KEY = "DEVICE_UNIQUE_ID";

export async function getDeviceId() {
  let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    deviceId = uuid.v4().toString();
    await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

export async function resetDeviceId() {
  const newId = uuid.v4().toString();
  await AsyncStorage.setItem(DEVICE_ID_KEY, newId);
  return newId;
}
