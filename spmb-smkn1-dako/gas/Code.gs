/**
 * ============================================================
 * Google Apps Script - Backend API SPMB SMKN 1 Dako Pemean
 * ============================================================
 * Deploy sebagai Web App:
 * 1. Buka spreadsheet Google
 * 2. Klik Extensions > Apps Script
 * 3. Tempel seluruh kode ini ke Code.gs
 * 4. Klik Deploy > New deployment
 * 5. Pilih type: Web app
 * 6. Execute as: Me
 * 7. Who has access: Anyone
 * 8. Klik Deploy, salin URL-nya
 * 9. Tempel URL tersebut ke js/api.js pada variabel BASE_URL
 * ============================================================
 */

// Nama sheet di spreadsheet yang berisi data kelulusan
const SHEET_NAME = 'Kelulusan';

/**
 * Handler utama untuk request GET
 * Parameter URL yang didukung:
 *   - (tanpa parameter) : mengembalikan semua data
 *   - ?kode=ATP        : filter berdasarkan kode jurusan
 *   - ?kode=ATU        : filter berdasarkan kode jurusan
 *   - ?kode=APPL       : filter berdasarkan kode jurusan
 *
 * Contoh respons:
 * {
 *   "success": true,
 *   "data": [
 *     {
 *       "no": 1,
 *       "nama": "Ahmad Fauzi",
 *       "asalSekolah": "SMP Negeri 1 Dako",
 *       "jurusan": "Agribisnis Tanaman Perkebunan",
 *       "kodeJurusan": "ATP"
 *     }
 *   ],
 *   "total": 1
 * }
 */
function doGet(e) {
  try {
    // Ambil parameter kode dari URL
    var kode = e.parameter.kode;
    var data;

    if (kode) {
      // Jika ada parameter kode, filter berdasarkan jurusan
      data = filterByDepartment(kode);
    } else {
      // Jika tidak ada parameter, kembalikan semua data
      data = getStudents();
    }

    // Buat respons JSON
    var response = {
      success: true,
      data: data,
      total: data.length,
      timestamp: new Date().toISOString()
    };

    return ContentService
      .createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    // Handle error dan kembalikan respons error
    var errorResponse = {
      success: false,
      error: error.toString(),
      timestamp: new Date().toISOString()
    };

    return ContentService
      .createTextOutput(JSON.stringify(errorResponse))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Mengambil semua data siswa dari sheet "Kelulusan"
 *
 * Format sheet yang diharapkan (baris pertama = header):
 * | No | Nama | Asal Sekolah | Jurusan | Kode Jurusan |
 * | 1  | Ahmad ... | SMP Negeri 1 ... | Agribisnis ... | ATP |
 *
 * @returns {Array<Object>} Array berisi objek data setiap siswa
 */
function getStudents() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error('Sheet "' + SHEET_NAME + '" tidak ditemukan. Pastikan nama sheet sesuai.');
  }

  var dataRange = sheet.getDataRange();
  var values = dataRange.getValues();

  // Pastikan ada data selain header
  if (values.length <= 1) {
    return [];
  }

  var headers = values[0];
  var result = [];

  // Mulai dari baris kedua (index 1), abaikan header
  for (var i = 1; i < values.length; i++) {
    var row = values[i];

    // Lewati baris kosong (kolom No kosong)
    if (!row[0] || row[0].toString().trim() === '') {
      continue;
    }

    result.push({
      no: parseInt(row[0]) || i,
      nama: row[1] ? row[1].toString().trim() : '',
      asalSekolah: row[2] ? row[2].toString().trim() : '',
      jurusan: row[3] ? row[3].toString().trim() : '',
      kodeJurusan: row[4] ? row[4].toString().trim().toUpperCase() : ''
    });
  }

  return result;
}

/**
 * Filter data siswa berdasarkan kode jurusan
 * @param {string} kode - Kode jurusan (ATP, ATU, APPL)
 * @returns {Array<Object>} Array siswa yang sesuai dengan kode jurusan
 */
function filterByDepartment(kode) {
  var allStudents = getStudents();
  var normalizedKode = kode.toString().toUpperCase().trim();

  return allStudents.filter(function(student) {
    return student.kodeJurusan === normalizedKode;
  });
}

/**
 * (Opsional) Fungsi untuk dijalankan secara manual dari editor Apps Script
 * untuk menguji apakah data bisa dibaca dengan benar.
 * Jalankan: Run > testConnection
 */
function testConnection() {
  var data = getStudents();
  Logger.log('Total siswa ditemukan: ' + data.length);
  Logger.log('Contoh data (3 pertama):');
  for (var i = 0; i < Math.min(3, data.length); i++) {
    Logger.log(JSON.stringify(data[i]));
  }

  // Test filter
  var atp = filterByDepartment('ATP');
  Logger.log('Siswa ATP: ' + atp.length);
}
