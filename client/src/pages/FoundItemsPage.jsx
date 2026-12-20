import ItemListingView from '../components/items/ItemListingView';

const FoundItemsPage = () => {
  return (
    <ItemListingView
      type="found"
      title="Found Items"
      subtitle="Check items found and submitted by community members. Verify ownership details to recover yours."
      reportLabel="Report Found Item"
      reportPath="/report-found"
    />
  );
};

export default FoundItemsPage;
