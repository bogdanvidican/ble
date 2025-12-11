import { useEffect, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";

export function useBLEPermissions() {
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>("checking");

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    if (Platform.OS === "web") {
      setPermissionStatus("not_supported");
      setHasPermission(false);
      return;
    }

    if (Platform.OS === "ios") {
      setHasPermission(true);
      setPermissionStatus("granted");
      return;
    }

    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
        setHasPermission(isGranted);
        setPermissionStatus(isGranted ? "granted" : "denied");
      } catch (error) {
        console.error("Permission error:", error);
        setPermissionStatus("error");
        setHasPermission(false);
      }
    }
  };

  const requestPermission = async () => {
    await checkPermissions();
  };

  return {
    hasPermission,
    requestPermission,
    permissionStatus,
  };
}
