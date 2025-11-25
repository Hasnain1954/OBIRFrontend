/**
 * Data Table Component
 * Reusable table component for displaying list data with badges and actions
 */
import React from 'react';
import styles from './DataTable.module.css';

export interface TableColumn {
  key: string;
  label: string;
  width?: string;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface TableAction {
  icon: React.ReactNode;
  title: string;
  onClick: (rowData: any) => void;
  label?: string;
}

export interface DataTableProps {
  columns: TableColumn[];
  data: any[];
  actions?: TableAction[];
  heading?: string;
  rowCount?: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  actions,
  heading,
  rowCount = true,
}) => {
  return (
    <div className={styles['table-section']}>
      {heading && (
        <h2 className={styles['table-heading']}>
          {heading} {rowCount && `(${data.length})`}
        </h2>
      )}
      <div className={styles['table-wrapper']}>
        <table className={styles['data-table']}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
              {actions && actions.length > 0 && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column) => (
                  <td key={column.key}>
                    {column.render ? column.render(row[column.key], row) : row[column.key]}
                  </td>
                ))}
                {actions && actions.length > 0 && (
                  <td className={styles['actions']}>
                    {actions.map((action, actionIndex) => (
                      <button
                        key={actionIndex}
                        className={styles['action-btn']}
                        title={action.title}
                        onClick={() => action.onClick(row)}
                      >
                        {action.icon}
                        {action.label && <span>{action.label}</span>}
                      </button>
                    ))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
