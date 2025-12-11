import { SyncOperationType } from "@/types/sync/SyncOperationType";
import AsyncStorage from "@react-native-async-storage/async-storage";
const KEY = "SYNC_QUEUE_V1";

export type QueuedOp = {
  id: string;
  type: SyncOperationType;
  payload: any;
  attempts?: number;
  createdAt: string;
};

export async function getQueue(): Promise<QueuedOp[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as QueuedOp[]) : [];
}

export async function pushOp(op: QueuedOp) {
  const q = await getQueue();
  q.push(op);
  await AsyncStorage.setItem(KEY, JSON.stringify(q));
}

export async function replaceQueue(newQ: QueuedOp[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(newQ));
}

export async function popOp(): Promise<QueuedOp | null> {
  const q = await getQueue();
  if (q.length === 0) return null;
  const op = q.shift()!;
  await AsyncStorage.setItem(KEY, JSON.stringify(q));
  return op;
}
