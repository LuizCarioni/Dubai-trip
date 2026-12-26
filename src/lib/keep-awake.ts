type QueryError = { code?: string; message: string } | null

/** Postgres "insufficient privilege": the query reached the database, which is what matters here. */
const DENIED = "42501"

/**
 * Reads the database a few times. Supabase pauses a free project that gets too little database activity
 * over 7 days, and suggests a few requests a day.
 * Returns how many queries the database answered; throws if any did not get through.
 */
export async function pingDatabase(query: () => PromiseLike<{ error: QueryError }>, times = 3): Promise<number> {
  for (let i = 0; i < times; i++) {
    const { error } = await query()
    if (error && error.code !== DENIED) throw new Error(error.message || "sem resposta do banco")
  }
  return times
}

/** Vercel sends `Authorization: Bearer <CRON_SECRET>` when that variable exists. Without it the route is open. */
export function cronAllowed(authorization: string | null, secret: string | undefined): boolean {
  return !secret || authorization === `Bearer ${secret}`
}
