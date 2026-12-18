export const dual = (l) => (az, en) => (l === 'az' ? az : en)
export const number = (n) => String(n).padStart(2, '0')
export const brief = (l, id = '') =>
  '/' + l + '/contact?form=project' + (id ? '&service=' + id : '') + '#form'
export const types = (l) =>
  dual(l)(
    ['Yaşayış', 'Kommersiya', 'Ofis', 'Sənaye', 'Fərdi ev'],
    ['Residential', 'Commercial', 'Office', 'Industrial', 'Private house'],
  )
