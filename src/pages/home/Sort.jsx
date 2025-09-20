import SortItem from "./SortItem";
export default function Sort() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="mb-1 font-semibold">Sort by</p>
        <div className="flex flex-col items-start gap-2 min-[470px]:flex-row">
          <SortItem label="New"></SortItem>
          <SortItem label="Price ascending"></SortItem>
          <SortItem label="Price descending"></SortItem>
          <SortItem label="Rating"></SortItem>
        </div>
      </div>
    </>
  );
}
