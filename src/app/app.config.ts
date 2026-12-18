export const appConfig = {
  name: 'OpinMind',
  product: 'Marketing intelligence workspace',
  navigation: [
    { label: 'Overview', href: '/', icon: 'LayoutDashboard' },
    { label: 'OpenMind Bot', href: '/openmind-bot', icon: 'Sparkles' },
    { label: 'Campaigns', href: '/campaigns', icon: 'Megaphone' },
    { label: 'Analytics', href: '/analytics', icon: 'ChartNoAxesCombined' },
    { label: 'Settings', href: '/settings', icon: 'Settings2' },
  ],
} as const
