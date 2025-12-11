// TODO: Revise this so server can sync back to application. Was working before but revised to prioritize app first

// import { SyncDeltaResponse } from "@/types/sync/SyncDeltaResponse";
// import apiService from "./ApiService";
// import { SyncData } from "@/types/sync/SyncData";
// import { bulkInsertAccounts } from "../AccountService";
// import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

// import * as schema from "@/db/schema";
// import { bulkInsertCategories } from "../CategoryService";
// import { resourceUsage } from "process";

// export const fetchUserData = async (db: ExpoSQLiteDatabase<typeof schema>) => {
//   try {
//     const response = await apiService.get("/v1/sync/deltas");
//     const data: SyncDeltaResponse = response.data;
//     const result: SyncData = data.data;

//     if (result.accounts?.created?.length) {
//       bulkInsertAccounts(db, result.accounts.created);
//     }

//     if (result.categories?.created?.length) {
//       bulkInsertCategories(db, result.categories.created);
//     }

//     return "OK";
//   } catch (err) {
//     console.error("Error fetching users");
//   }
// };
