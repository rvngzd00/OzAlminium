// Keep network integration independent of the CMS publication / indexing gate.
export function isPresentation(mode, publicRelease) {
  return mode ? !['integration', 'production'].includes(mode) : !publicRelease
}
