import { Link } from 'react-router-dom'
import { ProductGrid } from '../components/ProductCard'
import { Empty } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useCatalog } from '../state/catalog'
import { useWishlist } from '../state/wishlist'

export default function Wishlist() {
  const { t } = useI18n()
  const { ids } = useWishlist()
  const { byId } = useCatalog()
  const products = ids.flatMap((id) => byId.get(id) ?? [])
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t('wishlist.title')}</h1>
      <div className="zari-rule mt-3 mb-8 w-24" />
      {products.length ? (
        <ProductGrid products={products} />
      ) : (
        <Empty
          action={
            <Link to="/products" className="btn-primary">
              {t('cart.startShopping')}
            </Link>
          }
        >
          {t('wishlist.empty')}
        </Empty>
      )}
    </div>
  )
}
