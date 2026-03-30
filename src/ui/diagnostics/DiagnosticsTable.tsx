import React from 'react';
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { DiagnosticsResultSection } from '#types/diagnostics';

interface DiagnosticsTableProps {
  section: DiagnosticsResultSection;
}

const DiagnosticsTable: React.FC<DiagnosticsTableProps> = ({ section }) => {
  if (!section.columns || !section.rows) {
    return null;
  }

  if (section.rows.length === 0) {
    return (
      <Box sx={{ py: 2 }}>
        <Typography variant='body2' color='text.secondary'>
          No rows returned for this scope.
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
      <Table size='small' stickyHeader>
        <TableHead>
          <TableRow>
            {section.columns.map(column => (
              <TableCell key={column.key} sx={{ fontWeight: 700 }}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {section.rows.map(row => (
            <TableRow key={row.id} hover>
              {section.columns!.map(column => (
                <TableCell key={`${row.id}-${column.key}`}>
                  {row.values[column.key] || '—'}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DiagnosticsTable;
