import { SyncData } from "./SyncData";

export interface SyncDeltaResponse {
  hasMore: boolean;
  data: SyncData;
  lastSyncTimestamp: string | null;
}
