import { PlatformProvider } from '@/components/platform';
import Product from '@/components/product';
export default function HomePage() {
  return (
    <PlatformProvider>
      <Product />
    </PlatformProvider>
  );
}
