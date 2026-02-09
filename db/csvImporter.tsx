import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';
import { db } from "@/db";
import { accounts, categories, transactions } from "@/db/schema";

const parseCSV = (csvString: string) => {
  if (!csvString) return [];
  const lines = csvString.trim().split("\n");
  const headers = lines[0].split(",");

  return lines.slice(1).map((line) => {
    const values = line.split(",");
    return headers.reduce((obj, header, index) => {
      const key = header.trim();
      let val: any = values[index]?.trim();

      if (val === "" || val === undefined) {
        val = null;
      } else if (val.toLowerCase() === "true") {
        val = 1;
      } else if (val.toLowerCase() === "false") {
        val = 0;
      } else if (!isNaN(val) && val !== "") {
        val = Number(val);
      }
      
      obj[key] = val;
      return obj;
    }, {} as any);
  });
};

async function getAssetContent(module: any): Promise<string> {
  const asset = Asset.fromModule(module);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error("Asset failed to load");
  return await FileSystem.readAsStringAsync(asset.localUri);
}

export const importFromAssets = async (files: {
  acc: any,
  cat: any,
  tra: any
}) => {
  try {
    const accRaw = await getAssetContent(files.acc);
    const catRaw = await getAssetContent(files.cat);
    const traRaw = await getAssetContent(files.tra);

    const parsedAccounts = parseCSV(accRaw);
    const parsedCategories = parseCSV(catRaw);
    const parsedTransactions = parseCSV(traRaw);

    await db.transaction(async (tx) => {
      if (parsedAccounts.length > 0) {
        await tx.insert(accounts).values(parsedAccounts).onConflictDoNothing();
      }
      if (parsedCategories.length > 0) {
        await tx.insert(categories).values(parsedCategories).onConflictDoNothing();
      }
      if (parsedTransactions.length > 0) {
        await tx.insert(transactions).values(parsedTransactions).onConflictDoNothing();
      }
    });
    console.log("✅ CSV Asset Migration Successful");
  } catch (error) {
    console.error("❌ CSV Asset Migration Failed:", error);
    throw error;
  }
};