const fs = require('node:fs');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const ErrorResponse = require('./errorResponse');

/**
 * Parse CSV file
 * @param {string} filePath - Path to the CSV file
 * @returns {Promise<Array>} - Array of parsed objects
 */
const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        fs.unlinkSync(filePath); // Remove the file after parsing
        resolve(results);
      })
      .on('error', (error) => {
        fs.unlinkSync(filePath); // Clean up in case of error
        reject(new ErrorResponse('Error parsing CSV file', 400));
      });
  });
};

/**
 * Parse Excel file
 * @param {string} filePath - Path to the Excel file
 * @returns {Array} - Array of parsed objects
 */
const parseExcel = (filePath) => {
  try {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const results = xlsx.utils.sheet_to_json(worksheet);
    
    // Remove the file after parsing
    fs.unlinkSync(filePath);
    
    return results;
  } catch (error) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath); // Clean up in case of error
    }
    throw new ErrorResponse('Error parsing Excel file', 400);
  }
};

/**
 * Parse uploaded file based on its extension
 * @param {string} filePath - Path to the uploaded file
 * @returns {Promise<Array>} - Array of parsed objects
 */
const parseFile = async (filePath) => {
  const extension = filePath.split('.').pop().toLowerCase();
  
  switch (extension) {
    case 'csv':
      return await parseCSV(filePath);
    case 'xlsx':
    case 'xls':
      return parseExcel(filePath);
    default:
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      throw new ErrorResponse('Unsupported file format', 400);
  }
};

module.exports = parseFile;
