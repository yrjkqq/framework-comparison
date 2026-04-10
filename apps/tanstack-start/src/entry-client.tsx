import { hydrateRouter, StartClient } from '@tanstack/react-start/client'
import { hydrateRoot } from 'react-dom/client'
import { createRouter } from './router'

const router = createRouter()

hydrateRouter({ router })

hydrateRoot(document, <StartClient router={router} />)
