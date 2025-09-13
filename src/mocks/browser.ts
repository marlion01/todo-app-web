import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// Setup service worker for browser environment
export const worker = setupWorker(...handlers)