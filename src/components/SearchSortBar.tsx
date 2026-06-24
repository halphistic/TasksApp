import type { SortMode } from "../hooks/useMemos";

interface Props {
  query: string;
  onQueryChange: (q: string) => void;
  sortMode: SortMode;
  onSortModeChange: (m: SortMode) => void;
  allTags: string[];
  filterTags: string[];
  onFilterTagsChange: (tags: string[]) => void;
}

export function SearchSortBar({
  query,
  onQueryChange,
  sortMode,
  onSortModeChange,
  allTags,
  filterTags,
  onFilterTagsChange,
}: Props) {
  return (
    <div className="search-sort-bar">
      <div className="search-row">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          placeholder="メモを検索..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
        {query && (
          <button className="search-clear" onClick={() => onQueryChange("")}>
            ✕
          </button>
        )}
      </div>

      <div className="sort-row">
        <select
          className="sort-select"
          value={sortMode}
          onChange={(e) => onSortModeChange(e.target.value as SortMode)}
        >
          <option value="updated">更新順</option>
          <option value="created">作成順</option>
          <option value="title">タイトル順</option>
        </select>

        {allTags.length > 0 && (
          <div className="tag-filters">
            {allTags.map((tag) => (
              <button
                key={tag}
                className={`tag-filter-pill ${filterTags.includes(tag) ? "active" : ""}`}
                onClick={() => {
                  onFilterTagsChange(
                    filterTags.includes(tag)
                      ? filterTags.filter((t) => t !== tag)
                      : [...filterTags, tag]
                  );
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
