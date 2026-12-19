// Illustrative only. Keep study materials separate from the approved finish catalogue.
export const finishes = [
  ['Təbii anodlaşdırılmış', 'Natural anodised', '#c3cbd2', 0.89, 0.32, 0.28],
  ['Fırçalanmış', 'Brushed', '#c7c7c6', 0.92, 0.36, 0.78],
  ['Satin', 'Satin', '#e0ded7', 0.76, 0.46, 0.15],
  ['Mat ağ', 'Matt white', '#f1eee8', 0.09, 0.62, 0],
  ['Qrafit', 'Graphite', '#343a41', 0.49, 0.4, 0.14],
  ['Bürünc', 'Bronze', '#ab7650', 0.85, 0.33, 0.32],
]
export const study = {
  file: '/section-study.glb',
  parts: [
    [
      'outer',
      [1.48, 0, 0],
      'Xarici profil',
      'Outer frame',
      'Kəsikdə alüminium profilin daxili kameraları və şüşə üçün nəzərdə tutulan yuva görünür.',
      'The cut edge reveals the hollow chambers and the seat for the glazing.',
    ],
    [
      'inner',
      [-1.48, 0, 0],
      'Daxili profil',
      'Inner frame',
      'Daxili alüminium profil şüşənin digər tərəfində yerləşir.',
      'The inner extrusion mirrors the outer section on the room side of the glass.',
    ],
    [
      'bridge',
      [0, -0.52, 0],
      'Termik ayırıcı',
      'Thermal break',
      'İki profil arasındakı zolaqlar metal səthləri bir-birindən ayırır.',
      'Two insulating strips connect the profiles while keeping the metal surfaces apart.',
    ],
    [
      'gaskets',
      [0, 0.12, 1.25],
      'Kipləşdiricilər',
      'Glazing seals',
      'Elastik hissələr şüşə ilə profil arasında yerləşir.',
      'The flexible seals sit between the glazing and the aluminium on either side.',
    ],
    [
      'glazing',
      [0, 1.12, -0.36],
      'Şüşə paketi',
      'Glazing',
      'İki şüşə lövhəsinin kənarları profilin yuvasına daxil olur.',
      'The edges of two glass panes sit inside the frame channel.',
    ],
    [
      'spacer',
      [0, 0, 1.65],
      'Ara çərçivə',
      'Spacer',
      'Şüşə lövhələri arasındakı boşluğu saxlayır.',
      'The spacer maintains a gap between the panes along their edge.',
    ],
  ].map(([node, axis, az, en, a, b]) => ({
    node,
    axis,
    label: { az, en },
    description: { az: a, en: b },
    serviceId: 'aluminum-windows-and-doors',
  })),
}
