import { sql, SQL } from "drizzle-orm";

export const getNormalizedDateSQL = (column: any, offset: number): SQL<string> => {
  return sql<string>`
    CASE 
      WHEN ${column} LIKE '%Z' 
      THEN datetime(unixepoch(${column}) + ${offset}, 'unixepoch')
      ELSE datetime(${column})
    END
  `.mapWith(String); // This is the key fix
};