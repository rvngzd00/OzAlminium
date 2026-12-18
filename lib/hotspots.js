export const zones = [
  ['aluminium-facade', [-2.2, 0.3, 2]],
  ['aluminum-windows-and-doors', [0.1, -1.62, 2.1]],
  ['sun-breakers', [2.45, 0.52, 2.45]],
  ['skylight', [-0.2, 2.97, -0.5]],
  ['acp-works', [4, 0, 0]],
].map(([serviceId, position]) => ({
  serviceId,
  node: serviceId,
  position,
  status: 'illustrative-application',
}))
export const profile = [
  {
    serviceId: 'decorative-box-profiles',
    node: 'decorative-box-profiles',
    position: [0, 0, 3.55],
    status: 'illustrative-application',
  },
]
