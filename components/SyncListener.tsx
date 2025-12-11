import { useEffect } from "react";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { SyncManager } from "@/services/online/SyncManagerClass";

export const SIMULATE_OFFLINE = false;

export default function SyncListener() {
  useEffect(() => {
    // Run sync immediately when user is logged in
    if (!SIMULATE_OFFLINE) {
      SyncManager.syncAll().catch(() => {});
    }

    const unsub = NetInfo.addEventListener((state: NetInfoState) => {
      // If simulation flag is on, override state to act offline
      const isConnected = SIMULATE_OFFLINE ? false : state.isConnected;
      const isInternetReachable = SIMULATE_OFFLINE
        ? false
        : state.isInternetReachable;

      if (isConnected && isInternetReachable !== false) {
        SyncManager.syncAll().catch((e) => console.warn("Sync Failed", e));
      }
    });

    return () => unsub();
  }, []);

  return null;
}
