import SortItem from "./SortItem";
export default function Sort({ selected, onSelect }) {
  const sortOptions = ["New", "Price ascending", "Price descending", "Rating"];

  return (
    <div className="flex flex-col gap-2">
      <p className="mb-1 font-semibold">Sort by</p>
      <div className="flex flex-col items-start gap-2 min-[470px]:flex-row">
        {sortOptions.map((label) => (
          <SortItem
            key={label}
            label={label}
            selected={selected === label}
            onSelect={() => onSelect(label)}
          />
        ))}
      </div>
    </div>
  );
}
