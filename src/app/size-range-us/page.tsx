import CleanPageLayout from '@/components/clean/CleanPageLayout';

export const metadata = {
  title: 'CLEAN size_range_us — Fast Cleaner',
  description: 'Nettoyage et validation des tailles US (size_range_us)',
};

export default function SizeRangeUsPage() {
  return (
    <CleanPageLayout
      type="size_range_us"
      title="CLEAN size_range_us"
      description="Nettoyage des tailles US avec détection automatique du genre (male/female/mixed/junior) et validation du format par catégorie."
      color="purple"
    />
  );
}
