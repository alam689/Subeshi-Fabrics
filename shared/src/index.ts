export * from './types'
export * from './money'
export * from './search'
export * from './rules'
export * from './data/catalog'
export * from './data/palette'
export * from './data/brands'
export * from './data/photos'
export * from './data/locations'
export { DEMO_OTP, type PlaceOrderInput } from './customerApi'
export { can, PERMISSIONS, type Area, type CustomerRow, type DashboardData, type TailorJob } from './adminApi'

import { adminApi as localAdminApi } from './adminApi'
import { customerApi as localCustomerApi } from './customerApi'
import { remoteApi } from './remote'

/**
 * With VITE_API_URL set (e.g. /api) the apps call the API server. Without it (today: frontend
 * only) the same logic runs in the browser and keeps its data in localStorage.
 */
const API_URL: string | undefined = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_URL
export const usingServer = !!API_URL
export const customerApi: typeof localCustomerApi = API_URL ? remoteApi(API_URL, 'customer') : localCustomerApi
export const adminApi: typeof localAdminApi = API_URL ? remoteApi(API_URL, 'admin') : localAdminApi
