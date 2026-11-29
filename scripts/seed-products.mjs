import pg from 'pg'

const SIZES = ['S', 'M', 'L']

const products = [
  // Corsets
  { name: 'Corset de satén', category: 'Corsets', price: 129, image: 'corset-satin', customizable: true, featured: true, colors: [['Vino', '#6B1F2E'], ['Negro', '#111111']], description: 'Corset de satén con varillas flexibles y cierre de broches. Estiliza la cintura y combina con faldas o jeans.' },
  { name: 'Corset de encaje negro', category: 'Corsets', price: 139, image: 'corset-encaje-negro', customizable: true, featured: true, colors: [['Negro', '#111111']], description: 'Encaje floral sobre forro suave, con varillas visibles y espalda con cordones ajustables.' },
  { name: 'Corset de brocado dorado', category: 'Corsets', price: 159, image: 'corset-brocado-dorado', customizable: true, colors: [['Dorado', '#C9A24A']], description: 'Brocado con brillo sutil y escote corazón. Ideal para fiestas y ocasiones especiales.' },
  { name: 'Corset denim', category: 'Corsets', price: 119, image: 'corset-denim', colors: [['Celeste', '#8FB1D6'], ['Azul', '#2F4E7A']], description: 'Corset de denim con cierre frontal. Un básico de diario con estructura.' },
  { name: 'Corset de terciopelo verde', category: 'Corsets', price: 145, image: 'corset-terciopelo-verde', customizable: true, colors: [['Esmeralda', '#0F5B3E'], ['Vino', '#6B1F2E']], description: 'Terciopelo suave con tirantes finos y escote recto. Abriga y luce elegante.' },

  // Vestidos
  { name: 'Vestido midi', category: 'Vestidos', price: 169, image: 'vestido-midi', customizable: true, featured: true, colors: [['Negro', '#111111'], ['Beige', '#D8C3A5']], description: 'Vestido midi de caída fluida con cintura marcada. Para el día o la noche.' },
  { name: 'Vestido largo de satén', category: 'Vestidos', price: 219, image: 'vestido-satin-largo', customizable: true, featured: true, colors: [['Champagne', '#E5CBA8'], ['Plata', '#BFC1C2']], description: 'Vestido lencero de satén al tobillo, con tirantes regulables y corte al bies.' },
  { name: 'Vestido floral corto', category: 'Vestidos', price: 139, image: 'vestido-floral-corto', colors: [['Floral rojo', '#C0392B']], description: 'Vestido corto con mangas abullonadas y estampado de flores pequeñas. Fresco para el verano.' },
  { name: 'Vestido camisero de lino', category: 'Vestidos', price: 179, image: 'vestido-lino-camisero', colors: [['Arena', '#D8C3A5'], ['Blanco', '#F4F4F0']], description: 'Lino natural con botones al frente y cinturón del mismo tejido.' },
  { name: 'Vestido de noche negro', category: 'Vestidos', price: 259, image: 'vestido-noche-negro', customizable: true, colors: [['Negro', '#111111']], description: 'Vestido largo de hombros descubiertos para eventos de gala. Confeccionado a tu medida.' },

  // Tops
  { name: 'Top de encaje', category: 'Tops', price: 79, image: 'top-encaje', featured: true, colors: [['Marfil', '#F2EBDD'], ['Negro', '#111111']], description: 'Top corto de encaje con tirantes finos y borde festoneado.' },
  { name: 'Crop top de punto', category: 'Tops', price: 69, image: 'top-crop-punto', colors: [['Lila', '#B9A6D3'], ['Crema', '#EFE6D6']], description: 'Punto acanalado elástico de manga corta. Cómodo y fácil de combinar.' },
  { name: 'Top halter de satén', category: 'Tops', price: 89, image: 'top-halter-satin', colors: [['Vino', '#6B1F2E'], ['Champagne', '#E5CBA8']], description: 'Top de satén con cuello halter y espalda descubierta.' },
  { name: 'Blusa de volantes', category: 'Tops', price: 85, image: 'top-volantes', colors: [['Blanco', '#F4F4F0']], description: 'Blusa de algodón con escote de volantes que puede usarse sobre los hombros.' },

  // Boleros
  { name: 'Bolero tejido', category: 'Boleros', price: 75, image: 'bolero-tejido', colors: [['Crema', '#EFE6D6'], ['Rosa', '#E8B4B8']], description: 'Bolero tejido a mano, ligero y perfecto sobre vestidos de tirantes.' },
  { name: 'Bolero de terciopelo', category: 'Boleros', price: 99, image: 'bolero-terciopelo', colors: [['Azul noche', '#1B2A4A'], ['Negro', '#111111']], description: 'Chaqueta corta de terciopelo con manga larga. Elegante para la noche.' },
  { name: 'Bolero de pelo sintético', category: 'Boleros', price: 119, image: 'bolero-pelo-sintetico', colors: [['Marfil', '#F2EBDD']], description: 'Bolero suave de pelo sintético, ideal para novias y eventos de invierno.' },
  { name: 'Bolero de satén', category: 'Boleros', price: 89, image: 'bolero-saten', customizable: true, colors: [['Rosa viejo', '#C99A9A'], ['Champagne', '#E5CBA8']], description: 'Bolero de satén con mangas abullonadas cortas. Completa cualquier vestido de fiesta.' },

  // Chales
  { name: 'Chal de gasa', category: 'Chales', price: 59, image: 'chal-gasa', sizes: ['Única'], colors: [['Nude', '#E3C6B4'], ['Negro', '#111111']], description: 'Chal ligero de gasa semitransparente para cubrir los hombros con delicadeza.' },
  { name: 'Pashmina de lana', category: 'Chales', price: 89, image: 'chal-cachemira', sizes: ['Única'], featured: true, colors: [['Camel', '#B5835A'], ['Gris', '#8E8E8E']], description: 'Pashmina suave y abrigadora, de tacto sedoso. Un clásico para todo el año.' },
  { name: 'Chal de crochet con flecos', category: 'Chales', price: 79, image: 'chal-flecos', sizes: ['Única'], colors: [['Negro', '#111111'], ['Crema', '#EFE6D6']], description: 'Tejido a crochet con flecos largos. Aporta textura y movimiento.' },
  { name: 'Chal de alpaca', category: 'Chales', price: 129, image: 'chal-alpaca', sizes: ['Única'], colors: [['Gris y crema', '#A7A39A']], description: 'Lana de alpaca peruana a rayas, cálida y muy ligera.' },

  // Polos
  { name: 'Polo básico', category: 'Polos', price: 45, image: 'polo-basico', colors: [['Blanco', '#F4F4F0'], ['Negro', '#111111'], ['Rosa', '#E8B4B8']], description: 'Polo de algodón entallado de manga corta. El básico que siempre necesitas.' },
  { name: 'Polo a rayas', category: 'Polos', price: 55, image: 'polo-rayas', colors: [['Azul y blanco', '#1B2A4A']], description: 'Rayas marineras en algodón suave, con cuello redondo.' },
  { name: 'Polo manga larga', category: 'Polos', price: 59, image: 'polo-manga-larga', colors: [['Salvia', '#9CAF88'], ['Blanco', '#F4F4F0']], description: 'Algodón stretch de manga larga, ajustado al cuerpo.' },
  { name: 'Polo cuello alto sin mangas', category: 'Polos', price: 52, image: 'polo-cuello-alto', colors: [['Negro', '#111111'], ['Beige', '#D8C3A5']], description: 'Punto fino con cuello alto y sisa americana. Elegante y minimalista.' },

  // Faldas
  { name: 'Falda plisada', category: 'Faldas', price: 95, image: 'falda-plisada', customizable: true, colors: [['Negro', '#111111'], ['Beige', '#D8C3A5']], description: 'Falda midi plisada de tiro alto con cierre lateral invisible.' },
  { name: 'Falda lápiz', category: 'Faldas', price: 89, image: 'falda-lapiz', customizable: true, colors: [['Gris carbón', '#3A3A3A'], ['Negro', '#111111']], description: 'Falda lápiz de tiro alto con abertura trasera. Ideal para la oficina.' },
  { name: 'Falda midi de satén', category: 'Faldas', price: 109, image: 'falda-satin-midi', colors: [['Oliva', '#6B6B3A'], ['Champagne', '#E5CBA8']], description: 'Satén cortado al bies con caída suave y cintura elástica.' },
  { name: 'Falda de tul', category: 'Faldas', price: 119, image: 'falda-tul', customizable: true, colors: [['Rosa pálido', '#F1D3D3'], ['Negro', '#111111']], description: 'Varias capas de tul suave hasta media pierna. Romántica y con mucho volumen.' },
]

const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const client = await pool.connect()

let created = 0
try {
  await client.query('BEGIN')
  for (const p of products) {
    const slug = slugify(p.name)
    const { rows } = await client.query(
      `INSERT INTO products (name, slug, category, description, "priceCents", "imageUrl", customizable, featured, active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [p.name, slug, p.category, p.description, p.price * 100, `/images/${p.image}.png`, Boolean(p.customizable), Boolean(p.featured)],
    )
    if (rows.length === 0) continue
    created++
    const productId = rows[0].id
    for (const size of p.sizes ?? SIZES) {
      for (const [color, hex] of p.colors) {
        await client.query(
          `INSERT INTO product_variants ("productId", size, color, "colorHex", stock) VALUES ($1, $2, $3, $4, $5)`,
          [productId, size, color, hex, 3 + Math.floor(Math.random() * 8)],
        )
      }
    }
  }
  await client.query('COMMIT')
  console.log(`Productos creados: ${created} de ${products.length}`)
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
  await pool.end()
}
