const image = (name, alt) => ({
  src: `assets/img/${name}-1200.webp`,
  srcset: `assets/img/${name}-720.webp 720w, assets/img/${name}-1200.webp 1200w, assets/img/${name}-1672.webp 1672w`,
  width: 1672,
  height: 941,
  alt,
});

const ivory = image('marfil', 'Mandala en marfil sobre un muro bañado por la luz de un ventanal.');
const black = image('negro', 'Mandala negra sobre una pared clara junto a una escalera.');
const detail = image('detalle', 'Detalle de los perfiles curvos en una mandala en marfil.');

export const catalog = {
  featured: 'movimiento',
  collections: {
    movimiento: {
      name: 'Movimiento',
      hero: [{ image: ivory, position: '76% center' }, { image: black, position: '76% center' }],
      // Cada elemento puede tener una imagen fija (image) y un GIF (gif)
      // o un video (video). Para presentarlos junto a la imagen se requiere un título.
      gallery: [
        { order: 1, title: 'Espiral en negro', label: 'Visualización de ambiente', image: black, position: '77% center' },
        { order: 2, title: 'Espiral en marfil', label: 'Detalle de la visualización', image: detail, position: '57% center' },
      ],
      interiors: [
        { order: 1, title: 'Marfil en luz natural', label: 'Visualización de ambiente', image: ivory, position: '76% center' },
        { order: 2, title: 'Negro sobre muro claro', label: 'Visualización de ambiente', image: black, position: '80% center' },
      ],
      // Pendiente: reemplaza null por { title, label, image, video } o
      // { title, label, image, gif } cuando exista una grabación de la pieza.
      movement: null,
      products: [
        {
          id: '30-mdf', order: 1, available: true, name: 'Mandala cinética',
          diameter: 30, finish: 'MDF crudo', price: { from: 60000 },
        },
        {
          id: '80-pintado', order: 2, available: true, name: 'Mandala cinética',
          diameter: 80, finish: 'Acabado pintado', price: { from: 600000, to: 1000000 },
          note: 'Según diseño y acabado.',
        },
      ],
    },
  },
};
