// ==========================================
// GANANG'S GREAT CASH FLOW - GAS BACKEND
// ==========================================

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE'; // Ganti dengan ID Spreadsheet Anda
const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY_HERE'; // Ganti dengan API Key Gemini Anda

// Fungsi yang dipanggil saat Frontend melakukan HTTP GET
function doGet(e) {
  const action = e.parameter.action;
  let result = {};

  try {
    if (action === 'get_transactions') {
      result = getSheetData('Transactions');
    } else if (action === 'get_inventory') {
      result = getSheetData('Tofu_Inventory');
    } else if (action === 'get_reports') {
      // Panggil Gemini API untuk menghasilkan insight laporan
      result = generateGeminiReport();
    } else {
      result = { error: "Unknown action" };
    }
  } catch (err) {
    result = { error: err.message };
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// Fungsi yang dipanggil saat Frontend melakukan HTTP POST
function doPost(e) {
  let result = {};
  try {
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;

    if (action === 'add_expense') {
      result = addRow('Transactions', [
        new Date(), postData.title, postData.amount, postData.category, 'Expense'
      ]);
    } else if (action === 'add_tofu_sale') {
      // Hitung profit bersih tahu: (Harga Jual - Harga Beli) * Jumlah
      // Harga Beli: Besar=9k, Putih=6k, Kuning=6k
      // Default Jual: Besar=12k, Putih=8k, Kuning=8k
      // Profit: Besar=3k, Putih=2k, Kuning=2k
      result = addRow('Tofu_Sales', [
        new Date(), postData.buyer, postData.besar, postData.putih, postData.kuning, postData.status
      ]);
    } else {
      result = { error: "Unknown action" };
    }
  } catch (err) {
    result = { error: err.message };
  }

  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// --- HELPER FUNCTIONS ---

function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
  if (!sheet) return { error: "Sheet not found" };
  
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  return rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index];
    });
    return obj;
  });
}

function addRow(sheetName, rowData) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
  if (!sheet) return { error: "Sheet not found" };
  sheet.appendRow(rowData);
  return { success: true };
}

// --- GEMINI AI INTEGRATION ---

function generateGeminiReport() {
  const expenses = getSheetData('Transactions'); // Ambil data
  const prompt = "Sebagai penasihat keuangan, berikan 2 kalimat insight singkat (dalam bahasa Inggris/Indonesia) tentang pengeluaran ini: " + JSON.stringify(expenses);
  
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }]
  };
  
  const options = {
    method: "POST",
    contentType: "application/json",
    payload: JSON.stringify(payload)
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    const json = JSON.parse(response.getContentText());
    const insightText = json.candidates[0].content.parts[0].text;
    return { insight: insightText };
  } catch (e) {
    return { error: "Failed to fetch from Gemini API", details: e.message };
  }
}

// Enable CORS Setup (Khusus Apps Script)
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*")
    .setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    .setHeader("Access-Control-Allow-Headers", "Content-Type");
}
