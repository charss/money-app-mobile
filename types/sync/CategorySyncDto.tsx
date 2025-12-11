export interface CategorySyncDto {
  // The server's primary key (your serverId)
  id: string;

  // Core Business Data
  name: string;
  type: string;
  userId: string;
  transferAccountId: string | null;

  // Synchronization Metadata
  // Note: Java Instants are serialized as ISO strings in JSON
  createdAt: string;
  updatedAt: string;

  // We assume the server sends this field to handle soft deletes
  isDeleted?: boolean;
}
