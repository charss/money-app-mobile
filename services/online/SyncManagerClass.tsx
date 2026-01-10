import { api, canReachServer } from "@/api/apiClient";
import { getQueue, pushOp, QueuedOp, replaceQueue } from "@/api/persistQueue";
import { updateLocalRecord } from "@/repositories/localRepository";
import { v4 as uuidv4 } from "uuid";
import * as schema from "@/db/schema";
import { db } from "@/db";
import * as SecureStore from "expo-secure-store";
import { LAST_SYNC_KEY } from "@/constants/storageKeys";
import { syncAccounts } from "../AccountService";

class SyncManagerClass {
  private syncing = false;
  private hasSynced = false;

  async isOnline() {
    return await canReachServer();
  }

  async enqueue(type: QueuedOp["type"], payload: any) {
    const op: QueuedOp = {
      id: uuidv4(),
      type,
      payload,
      attempts: 0,
      createdAt: new Date().toISOString(),
    };

    await pushOp(op);
    this.trySync().catch(() => {});
  }

  async trySync() {
    if (this.syncing) return;
    this.syncing = true;
    try {
      const online = await this.isOnline();
      if (!online) return;
      let q = await getQueue();
      if (q.length === 0) return;

      const newQ: QueuedOp[] = [];
      for (const op of q) {
        try {
          await this.processOp(op);
        } catch (err) {
          op.attempts = (op.attempts || 0) + 1;
          if (op.attempts >= 5) {
            console.warn("Dropping op after several attemps", op);
          } else {
            newQ.push(op);
          }
        }
      }
      await replaceQueue(newQ);
    } catch (err) {
      console.error(err);
    } finally {
      this.syncing = false;
    }
  }

  private async processOp(op: QueuedOp) {
    switch (op.type) {
      case "CREATE_ACCOUNT": {
        const res = await api("/api/v1/accounts", {
          method: "POST",
          body: JSON.stringify(op.payload),
        });
        if (!res.ok) throw new Error(res.error || "create failed");

        updateLocalRecord(
          schema.accounts,
          schema.accounts.id,
          op.payload.id,
          { _localOnly: false },
          db
        );

        updateLocalRecord(
          schema.categories,
          schema.categories.id,
          op.payload.category.id,
          { _localOnly: false },
          db
        );

        return;
      }
      // case "UPDATE_TX": {
      //   // const res = await api(`/transactions/${op.payload.id}`, {
      //   //   method: 'PUT',
      //   //   body: JSON.stringify(op.payload),
      //   // });
      //   // if (!res.ok) throw new Error(res.error || 'update failed');
      //   return;
      // }
      case "DELETE_ACCOUNT": {
        const res = await api(`/transactions/${op.payload.id}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error(res.error || "delete failed");
        return;
      }
      default:
        throw new Error("Unknown op type: " + op.type);
    }
  }

  async syncAll() {
    if (this.hasSynced) return;
    this.hasSynced = true;

    let newDate = new Date().toISOString();
    await SecureStore.setItemAsync(LAST_SYNC_KEY, newDate);

    await this.trySync();
    await this.pullUpdates();
  }

  async pullUpdates() {
    let lastSyncAt = await SecureStore.getItemAsync(LAST_SYNC_KEY);
    console.log(lastSyncAt);
    const res: any = await api(`/api/v1/sync/deltas?since=${lastSyncAt}`, { method: 'GET' });
    // const res: any = await api(`/api/v1/sync/deltas`, { method: 'GET' });

    if (res.ok) {
      const { accounts } = res.data.data;

      await syncAccounts(accounts);
      console.log("Pulled", (res.data as any[]).length, "transactions");
    }
  }

  async pushUpdatesBatch() {
    

  }
}

export const SyncManager = new SyncManagerClass();
