import { FC } from 'react';

type Row = Record<string, string | number | boolean>;

type Column = {
  header: string;
  accessor: string;
};

interface DataTableProps {
  columns: Column[];
  data: Row[];
}

export const DataTable: FC<DataTableProps> = ({ columns, data }) => {
  return (
    <table className="min-w-full border-collapse">
      <thead>
        <tr className="bg-table-header-bg text-table-header-fg">
          {columns.map(col => (
            <th key={col.accessor} className="p-2 text-left border">
              {col.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} className="odd:bg-table-odd-bg even:bg-table-even-bg">
            {columns.map(col => (
              <td key={col.accessor} className="p-2 border">
                {String(row[col.accessor])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
