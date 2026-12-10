/**
 * The single seam between the storefront and the backend. Today it runs the shared in-browser
 * demo backend; with VITE_API_URL set it calls the API server with the same methods.
 */
import { customerApi } from '@sf/shared'

export const api = customerApi
export type Api = typeof customerApi
