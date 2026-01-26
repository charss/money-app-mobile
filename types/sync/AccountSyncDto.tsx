import { AccountType } from "../AccountTypes";

export interface AccountSyncDto {
  // The server's primary key (your serverId)
  id: string;

  // Core Business Data
  name: string;
  type: AccountType,
  goal?: number,
  creditLimit?: number,
  inTotalBalance: boolean;
  description?: string;
  friendshipId?: string;

  // balance: number;
  // accountType: string;
  // isFaveAccount?: boolean;

  // // Synchronization Metadata
  // // Note: Java Instants are serialized as ISO strings in JSON
  // createdAt: string;
  // updatedAt: string;

  // // We assume the server sends this field to handle soft deletes
  // isDeleted?: boolean;
}
