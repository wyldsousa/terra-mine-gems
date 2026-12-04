export interface PublicCoinMonthRow {
  month: string;
  currency: string;
  entradas: number | string;
  saidas: number | string;
}

// The public monthly RPC groups timestamps in the database's UTC calendar.
export function publicCoinMonth(now = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function untilNextCoinMonth(now = new Date()): number {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now.getTime();
}

export function currentPublicCoinReports(rows: readonly PublicCoinMonthRow[], month: string) {
  return rows.filter(row => row.month === month).map(row => ({
    currency: row.currency,
    entradas: Number(row.entradas),
    saidas: Number(row.saidas),
    saldo: Number(row.entradas) - Number(row.saidas),
  }));
}