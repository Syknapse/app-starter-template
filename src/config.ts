// The app's settings, from app.config.json at the top of the project.
import config from '../app.config.json'

export const APP_NAME: string = config.name
/** The only account let in. Must match ownerEmail() in firestore.rules (a test checks). */
export const OWNER_EMAIL: string = config.ownerEmail
export const ACCENT: string = config.colour
