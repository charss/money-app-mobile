import { AccountSyncDto } from "./AccountSyncDto";
import { CategorySyncDto } from "./CategorySyncDto";
import { EntityDeltas } from "./EntityDeltas";

export interface SyncData {
  accounts: EntityDeltas<AccountSyncDto> | null;
  categories: EntityDeltas<CategorySyncDto> | null;
}
