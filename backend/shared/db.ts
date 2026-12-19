import {
  Driver,
  getCredentialsFromEnv,
  TypedValues,
  TypedData,
} from 'ydb-sdk'
import type { Ydb } from 'ydb-sdk'

/**
 * Единое подключение к YDB. Переиспользуется между вызовами «тёплой» функции.
 */
let driverPromise: Promise<Driver> | null = null

export function getDriver(): Promise<Driver> {
  if (!driverPromise) {
    driverPromise = (async () => {
      const endpoint = process.env.YDB_ENDPOINT
      const database = process.env.YDB_DATABASE
      if (!endpoint || !database) {
        throw new Error('YDB_ENDPOINT / YDB_DATABASE не заданы')
      }
      const driver = new Driver({
        endpoint,
        database,
        authService: getCredentialsFromEnv(),
      })
      const ok = await driver.ready(15000)
      if (!ok) throw new Error('YDB driver не готов')
      return driver
    })()
  }
  return driverPromise
}

/** Типизированные значения для параметров запроса. */
export const T = TypedValues

type Params = Record<string, Ydb.ITypedValue>

/**
 * Универсальный запрос. Возвращает список строк как нативные JS-объекты.
 */
export async function query<T = Record<string, unknown>>(
  yql: string,
  params: Params = {},
): Promise<T[]> {
  const driver = await getDriver()
  return driver.tableClient.withSession(async (session) => {
    const { resultSets } = await session.executeQuery(yql, params)
    const rows: T[] = []
    for (const rs of resultSets) {
      rows.push(...(TypedData.createNativeObjects(rs) as T[]))
    }
    return rows
  })
}

export { TypedValues }
