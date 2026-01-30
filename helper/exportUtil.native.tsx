import { Platform, Alert } from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { db } from "@/db";
import * as schema from "@/db/schema";

function toCsv(rows: Record<string, any>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (value: any) => {
    if (value === null || value === undefined) return "";
    const str = String(value);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  return [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\n");
}

export async function saveEverythingToPhone() {
  if (Platform.OS === 'web') return;

  const date = new Date().toISOString().split('T')[0];
  const folderName = `MoneyApp_Backup_${date}`;
  const downloadDir = ReactNativeBlobUtil.fs.dirs.DownloadDir;
  const finalPath = `${downloadDir}/${folderName}`;

  try {
    if (!(await ReactNativeBlobUtil.fs.exists(finalPath))) {
      await ReactNativeBlobUtil.fs.mkdir(finalPath);
    }

    const tablesMap: Record<string, any> = {
      accounts: schema.accounts,
      transactions: schema.transactions,
      categories: schema.categories,
    };

    for (const [name, tableSchema] of Object.entries(tablesMap)) {
      const rows = await db.select().from(tableSchema);
      if (rows.length > 0) {
        const csvData = toCsv(rows as Record<string, any>[]);
        const filePath = `${finalPath}/${name}.csv`;

        await ReactNativeBlobUtil.fs.writeFile(filePath, csvData, 'utf8');

        if (Platform.OS === 'android') {
          await ReactNativeBlobUtil.android.addCompleteDownload({
            title: `${name}.csv`,
            description: `MoneyApp Database Export: ${name}`,
            mime: 'text/csv',
            path: filePath,
            showNotification: true,
          });
        }
      }
    }

    Alert.alert("Success", `Backup files registered in Downloads/${folderName}`);
  } catch (error: any) {
    console.error("Samsung Save Error:", error);
    Alert.alert("Error", "Could not save to Samsung storage.");
  }
}