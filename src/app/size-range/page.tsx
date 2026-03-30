import CleanPageLayout from '@/components/clean/CleanPageLayout';

export const metadata = {
  title: 'CLEAN size_range — Fast Cleaner',
  description: 'Nettoyage et validation des tailles produits (size_range)',
};

export default function SizeRangePage() {
  return (
    <CleanPageLayout
      type="size_range"
      title="CLEAN size_range"
      description="Nettoyage et validation des tailles produits : dimensions, tailles lettres, pointures chaussures, âges, vitesses, pouces et sacs de couchage."
      color="blue"
    />
  );
}
