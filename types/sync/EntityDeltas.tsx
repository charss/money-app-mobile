export interface EntityDeltas<T> {
  created: T[] | null;
  updated: T[] | null;
  deleted: string[] | null;
}
