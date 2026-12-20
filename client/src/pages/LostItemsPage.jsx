import ItemListingView from '../components/items/ItemListingView';

const LostItemsPage = () => {
  return (
    <ItemListingView
      type="lost"
      title="Lost Items"
      subtitle="Browse recently reported lost belongings. If you found one, open its details to help return it."
      reportLabel="Report Lost Item"
      reportPath="/report-lost"
    />
  );
};

export default LostItemsPage;
