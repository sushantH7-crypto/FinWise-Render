
import CategoryIcon from './CategoryIcon';

function TransactionTable({
  transactions = [],
  onEdit,
  onDelete,
  currency,
}) {
  if (transactions.length === 0) {
    return (
      <div className="transaction-empty">
        <div className="empty-icon">⇄</div>
        <h3>No transactions found</h3>
        <p>Add a transaction or change your search filters.</p>
      </div>
    );
  }

  return (
    <div className="transaction-table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>TYPE</th>
            <th>AMOUNT</th>
            <th>ACTIONS</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((item) => {
            const isIncome = item.type?.toLowerCase() === 'income';

            return (
              <tr key={item.id}>
                <td>
                  <div className="transaction-name-cell">
                    <CategoryIcon category={item.category} />
                    <div>
                      <strong>{item.title || 'Untitled transaction'}</strong>
                      {item.note && <small>{item.note}</small>}
                    </div>
                  </div>
                </td>

                <td>{item.category || 'Other'}</td>
                <td>{item.date || '—'}</td>

                <td>
                  <span
                    className={`transaction-type ${
                      isIncome ? 'income' : 'expense'
                    }`}
                  >
                    {item.type || 'Expense'}
                  </span>
                </td>

                <td className={isIncome ? 'amount-income' : 'amount-expense'}>
                  {isIncome ? '+' : '-'}
                  {typeof currency === 'function'
                    ? currency(Number(item.amount) || 0)
                    : `₹${(Number(item.amount) || 0).toFixed(2)}`}
                </td>

                <td>
                  <div className="table-actions">
                    <button
                      type="button"
                      title="Edit"
                      aria-label={`Edit ${item.title || 'transaction'}`}
                      onClick={() => onEdit(item)}
                    >
                      ✎
                    </button>

                    <button
                      type="button"
                      title="Delete"
                      aria-label={`Delete ${item.title || 'transaction'}`}
                      onClick={() => onDelete(item.id)}
                    >
                      ×
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
