/**
 * ! LOG UPDATE LIBRARY
 * * 2025-06-26 - Refactored by Gemini
 * - Grouped functions into logical objects (format, parse, calculate, string).
 * - Removed unnecessary async/await from all functions.
 * - Added robust input validation and error handling (returns null on failure).
 * - Improved function logic to handle edge cases (e.g., division by zero).
 * - Ensured calculation functions return numbers instead of formatted strings.
 * - Standardized naming conventions for clarity.
 * - Added 'nested' utility for grouping flat data.
 */

const clean = {
    toFloat: (value) => {
        if (!value || typeof value !== 'string') return null;
        const number = parseFloat(value.replace(',', '.'));
        return isNaN(number) ? null : number;
    },
    toInt: (value) => {
        if (!value) return null;
        const number = parseInt(value, 10);
        return isNaN(number) ? null : number;
    },
    trim: (value) => {
        return typeof value === 'string' ? value.trim() : value;
    }
};

/**
 * @namespace format
 * @description Kumpulan utilitas untuk memformat angka dan string.
 */
const format = {
    /**
     * Memformat angka dengan padding nol di depan (untuk bagian integer)
     * dan di belakang (untuk bagian desimal).
     * @param {number|string} number - Angka yang akan diformat.
     * @param {number} [integerLength=1] - Panjang minimum untuk bagian integer.
     * @param {number} [fractionLength=0] - Panjang minimum untuk bagian desimal.
     * @returns {string|null} String angka yang sudah diformat, atau null jika input tidak valid.
     * @example format.padNumber(7, 3) -> "007"
     * @example format.padNumber(12.5, 4, 3) -> "0012.500"
     */
    padNumber: (number, integerLength = 1, fractionLength = 0) => {
        if (number === null || number === undefined) return null;

        let [integer, fraction = ''] = String(number).split('.');
        let sign = '';

        if (integer.startsWith('-')) {
            integer = integer.slice(1);
            sign = '-';
        }

        const paddedInteger = integer.padStart(integerLength, '0');
        const paddedFraction = fractionLength > 0 ? '.' + fraction.padEnd(fractionLength, '0') : '';

        return `${sign}${paddedInteger}${paddedFraction}`;
    }
};

/**
 * @namespace parse
 * @description Kumpulan utilitas untuk mengonversi nilai menjadi tipe data tertentu.
 */
const parse = {
    /**
     * Mengonversi nilai menjadi integer (bilangan bulat).
     * @param {*} value - Nilai yang akan dikonversi.
     * @returns {number|null} Angka integer, atau null jika konversi gagal.
     */
    toInt: (value) => {
        if (value === null || value === undefined) return null;
        const number = parseInt(value, 10);
        return isNaN(number) ? null : number;
    },

    /**
     * Mengonversi nilai menjadi float (bilangan desimal).
     * Mengganti koma dengan titik untuk konsistensi.
     * @param {*} value - Nilai yang akan dikonversi.
     * @returns {number|null} Angka float, atau null jika konversi gagal.
     */
    toFloat: (value) => {
        if (value === null || value === undefined) return null;
        const stringValue = String(value).replace(',', '.');
        const number = parseFloat(stringValue);
        return isNaN(number) ? null : number;
    }
};

/**
 * @namespace calculate
 * @description Kumpulan utilitas untuk kalkulasi bisnis atau matematika.
 */
const calculate = {
    /**
     * Menghitung persentase margin dari harga pokok dan harga jual.
     * @param {number} costPrice - Harga pokok (beli).
     * @param {number} sellPrice - Harga penjualan (jual).
     * @returns {number} Persentase margin. Mengembalikan 0 jika harga jual 0 untuk menghindari pembagian dengan nol.
     */
    marginPercentage: (costPrice = 0, sellPrice = 0) => {
        const cost = parse.toFloat(costPrice) || 0;
        const sell = parse.toFloat(sellPrice) || 0;

        if (sell === 0) return 0; // Menghindari pembagian dengan nol

        return ((sell - cost) / sell) * 100;
    },

    /**
     * Menghitung nilai rupiah dari persentase pajak terhadap harga pokok.
     * @param {number} baseValue - Harga pokok atau nilai dasar.
     * @param {number} taxPercent - Persentase pajak (misal: 11 untuk PPN 11%).
     * @returns {number} Nilai pajak dalam rupiah.
     */
    taxValue: (baseValue = 0, taxPercent = 0) => {
        const base = parse.toFloat(baseValue) || 0;
        const tax = parse.toFloat(taxPercent) || 0;

        return (base * tax) / 100;
    }
};

/**
 * @namespace string
 * @description Kumpulan utilitas untuk manipulasi string.
 */
const string = {
    /**
     * Mengganti semua kemunculan substring dalam sebuah string.
     * @param {string} originalString - String asli.
     * @param {string} searchString - Substring yang akan dicari.
     * @param {string} replacementString - String pengganti.
     * @returns {string} String baru yang sudah diganti.
     */
    replaceAll: (originalString, searchString, replacementString) => {
        if (typeof originalString !== 'string') return originalString;
        // String.prototype.replaceAll() lebih modern, tapi RegExp adalah fallback yang bagus.
        return originalString.split(searchString).join(replacementString);
    }
};

/**
 * @namespace nested
 * @description Kumpulan utilitas untuk menangani data bersarang (nested data).
 */
const nested = {
    /**
     * Mengelompokkan data datar (flat array) menjadi struktur bersarang (nested).
     * @param {object} params - Parameter untuk pengelompokan.
     * @param {Array<object>} params.data - Array data datar yang akan diproses.
     * @param {Array<object>} params.levels - Array konfigurasi untuk setiap level kedalaman.
     * @returns {Array<object>} Array data yang sudah dikelompokkan dalam struktur bersarang.
     */
    group: ({ data, levels }) => {
        // Helper untuk mendapatkan objek dari path yang diberikan (e.g., row.posts.flag)
        const getObjectByPath = (obj, path) => path.reduce((acc, key) => acc && acc[key], obj);

        // Buat satu Map untuk setiap level untuk melacak item yang sudah dibuat.
        const maps = levels.map(() => new Map());

        // Iterasi melalui setiap baris data dari hasil query.
        for (const row of data) {
            // Iterasi melalui setiap level yang dikonfigurasi (user, post, flag, dst.).
            for (let i = 0; i < levels.length; i++) {
                const levelConfig = levels[i];

                // Dapatkan objek sumber dari baris data berdasarkan path yang ditentukan.
                const sourceObject = getObjectByPath(row, levelConfig.path);

                // Jika tidak ada objek sumber atau ID di level ini, lanjutkan ke baris berikutnya.
                if (!sourceObject || !sourceObject[levelConfig.key]) {
                    break; // Hentikan proses untuk baris ini jika ada level yang hilang
                }

                const levelId = sourceObject[levelConfig.key];
                const currentMap = maps[i];

                // Jika item ini belum ada di Map levelnya, buat item baru.
                if (!currentMap.has(levelId)) {
                    const newItem = {};

                    // Salin semua field yang ditentukan dalam konfigurasi.
                    for (const field of levelConfig.fields) {
                        newItem[field] = sourceObject[field];
                    }

                    // Jika level ini memiliki anak, siapkan array kosong untuk menampungnya.
                    if (levelConfig.childrenArray) {
                        newItem[levelConfig.childrenArray] = [];
                    }

                    // Simpan item yang baru dibuat ke dalam Map.
                    currentMap.set(levelId, newItem);

                    // Tempatkan item baru ini ke dalam array anak milik induknya.
                    if (i > 0) {
                        const parentLevelConfig = levels[i - 1];
                        const parentSourceObject = getObjectByPath(row, parentLevelConfig.path);
                        const parentId = parentSourceObject[parentLevelConfig.key];
                        const parentMap = maps[i - 1];
                        const parentItem = parentMap.get(parentId);

                        if (parentItem) {
                            parentItem[parentLevelConfig.childrenArray].push(newItem);
                        }
                    }
                }
            }
        }

        // Kembalikan semua nilai dari Map level teratas (root).
        return Array.from(maps[0].values());
    }
};


module.exports = {
    clean,
    format,
    parse,
    calculate,
    string,
    nested
};