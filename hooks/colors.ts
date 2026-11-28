import { makeColors } from './make-colors.js'

// Service Guard brand palette (from serviceguardwarranty.com):
// ink #0C121D, navy #1E3A5F, navy-deep #0F2038, footer #0A1628,
// accent #2B6CB0, accent-light #6FA8DC, cream #F4F0EB, green #2B8A3E, red #C53030, amber #C98512.
export const { theme, problems } = makeColors({
  label: 'Service Guard Skyline',
  roles: { accent: '#2B6CB0', danger: '#C53030', success: '#2B8A3E', warning: '#C98512', pro: '#5B5FB0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#EEEAE3',
        'surface-1': '#F4F0EB',
        'surface-2': '#FAF8F5',
        'text-primary': '#0C121D',
        'text-secondary': '#263142',
        'text-muted': '#4A5568',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0A1628',
        'surface-1': '#0F1E34',
        'surface-2': '#13243D',
        'surface-3': '#172943',
        'text-primary': '#F4F0EB',
        'text-secondary': '#CFD5DE',
        'text-muted': '#A3AEBF',
      },
    },
    roles: { accent: '#6FA8DC' },
  },
})
