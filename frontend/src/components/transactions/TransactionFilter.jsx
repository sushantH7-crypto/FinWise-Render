
function TransactionFilter({ search, setSearch, filter, setFilter }) {
  return (
    <div className="transaction-filter">
      <div className="transaction-search">
        <span aria-hidden="true">⌕</span>

        <input
          type="search"
          placeholder="Search by name or category..."
          aria-label="Search transactions by name or category"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <select
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        aria-label="Filter transaction type"
      >
        <option value="All">All Transactions</option>
        <option value="Income">Income Only</option>
        <option value="Expense">Expenses Only</option>
      </select>
    </div>
  );
}

export default TransactionFilter;
