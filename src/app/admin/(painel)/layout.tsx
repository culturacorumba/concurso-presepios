import { MolduraPainel } from "@/components/admin/MolduraPainel";

export const metadata = { robots: { index: false, follow: false } };

export default function LayoutPainel({ children }: { children: React.ReactNode }) {
  return <MolduraPainel>{children}</MolduraPainel>;
}
