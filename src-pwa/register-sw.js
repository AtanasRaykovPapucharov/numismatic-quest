import { register } from 'register-service-worker'

// The new version takes over on the next visit; nothing interrupts reading.
register(import.meta.env.QUASAR_SERVICE_WORKER_FILE, { error (e) { console.warn('Offline mode is unavailable:', e) } })
