import React from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Text,
  Box,
  useColorModeValue,
  Spinner,
  Center,
  Badge,
  ButtonGroup,
  IconButton
} from '@chakra-ui/react';
import { EditIcon, DeleteIcon } from '@chakra-ui/icons';

const DataTable = ({
  columns,
  data,
  keyField = 'id',
  isLoading = false,
  emptyState = null,
  onEdit,
  onDelete,
  rowActions = null,
  ...props
}) => {
  const hoverBg = useColorModeValue('gray.50', 'gray.700');
  
  if (isLoading) {
    return (
      <Center p={10}>
        <Spinner size="xl" />
      </Center>
    );
  }

  if (!data || data.length === 0) {
    return emptyState || (
      <Box textAlign="center" p={10}>
        <Text color="gray.500">No data available</Text>
      </Box>
    );
  }


  return (
    <Box overflowX="auto">
      <TableContainer>
        <Table variant="simple" {...props}>
          <Thead>
            <Tr>
              {columns.map((column) => (
                <Th 
                  key={column.key} 
                  whiteSpace="nowrap"
                  {...column.headerProps}
                >
                  {column.header}
                </Th>
              ))}
              {(onEdit || onDelete || rowActions) && <Th>Actions</Th>}
            </Tr>
          </Thead>
          <Tbody>
            {data.map((item) => (
              <Tr 
                key={item[keyField]} 
                _hover={{ bg: hoverBg }}
                transition="background-color 0.2s"
              >
                {columns.map((column) => {
                  const cellContent = column.render 
                    ? column.render(item[column.key], item)
                    : item[column.key];
                  
                  return (
                    <Td 
                      key={`${item[keyField]}-${column.key}`}
                      {...column.cellProps}
                    >
                      {cellContent}
                    </Td>
                  );
                })}
                
                {(onEdit || onDelete || rowActions) && (
                  <Td>
                    <ButtonGroup size="sm" isAttached>
                      {onEdit && (
                        <IconButton 
                          icon={<EditIcon />} 
                          aria-label="Edit" 
                          onClick={() => onEdit(item)}
                          variant="ghost"
                        />
                      )}
                      {onDelete && (
                        <IconButton 
                          icon={<DeleteIcon />} 
                          aria-label="Delete" 
                          onClick={() => onDelete(item)}
                          variant="ghost"
                          colorScheme="red"
                        />
                      )}
                      {rowActions ? rowActions(item) : null}
                    </ButtonGroup>
                  </Td>
                )}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default DataTable;
