import React from 'react';

interface Column<T> {
    header: string;
    accessor: keyof T | ((row: T) => React.ReactNode);
    className?: string;
}

interface TableProps<T> {
    data: T[];
    columns: Column<T>[];
    keyField: keyof T;
    isLoading?: boolean;
    emptyMessage?: string;
    onRowClick?: (row: T) => void;
}

const Table = <T extends object>({
    data,
    columns,
    keyField,
    isLoading = false,
    emptyMessage = 'No data available',
    onRowClick
}: TableProps<T>) => {
    if (isLoading) {
        return (
            <div className="w-full p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
                <div className="animate-spin inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full" role="status">
                    <span className="sr-only">Loading...</span>
                </div>
                <p className="mt-4 text-slate-500 font-medium">Loading data...</p>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="w-full p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-slate-400 font-medium">{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                    <thead className="bg-blue-50/50 border-b border-blue-100">
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={index}
                                    scope="col"
                                    className={`px-6 py-4 text-left text-xs font-bold text-primary uppercase tracking-wider ${column.className || ''}`}
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-50">
                        {data.map((row) => (
                            <tr
                                key={String(row[keyField])}
                                className={`hover:bg-blue-50/30 transition-colors group ${onRowClick ? 'cursor-pointer' : ''}`}
                                onClick={() => onRowClick && onRowClick(row)}
                            >
                                {columns.map((column, colIndex) => (
                                    <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                                        {typeof column.accessor === 'function'
                                            ? column.accessor(row)
                                            : (row[column.accessor] as React.ReactNode)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Table;
