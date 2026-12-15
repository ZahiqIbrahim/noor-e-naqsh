import { services } from './services'

const overview = {
  text: 'Drag to look around, or select a service on the scene.',
  position: [0.08, -0.17, 2.72],
  target: [0.02, -0.31, -0.34],
}

const serviceStops = {
  'digital-marketing': {
    anchor: [0.31, 0.29, -0.69], position: [0.85, 0.24, 1.46], target: [0.70, -0.17, -0.86],
  },
  'content-production': {
    anchor: [-0.22, -0.34, 0.20], position: [0.12, -0.37, 2.43], target: [0.12, -0.37, 0.56],
  },
  'software-development': {
    anchor: [-1.79, -0.33, -0.77], mobileAnchor: [-0.90, -0.59, -0.77],
    position: [-1.68, -0.15, 1.12], target: [-1.43, -0.63, -0.72],
  },
  'ai-solutions': {
    anchor: [2.01, -0.33, -0.77], mobileAnchor: [0.94, -0.59, -0.77],
    position: [1.72, -0.12, 1.15], target: [1.66, -0.13, -0.77],
  },
}

export const sections = [overview, ...services.map(service => ({ ...service, ...serviceStops[service.id] }))]
