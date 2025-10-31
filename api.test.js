// Impor library yang dibutuhkan
const axios = require('axios');
require('dotenv').config(); // Memuat token dari file .env

// Siapkan base URL dan token
const BASE_URL = 'https://gorest.co.in/public/v2/users';
const TOKEN = process.env.GOREST_TOKEN;
const headers = { 'Authorization': `Bearer ${TOKEN}` };

// Variabel untuk menyimpan user ID yang baru dibuat
let newUserId;

describe('GoRest API Automation Tests', () => {

    // Test Case a: Create a new user (Positive) 
    test('a. Should create a new user (POST)', async () => {
        const newUser = {
            name: 'Test User ' + Date.now(),
            email: 'testuser' + Date.now() + '@example.com',
            gender: 'male',
            status: 'active'
        };

        try {
            const response = await axios.post(BASE_URL, newUser, { headers });
            
            // Assertion [cite: 22]
            expect(response.status).toBe(201); // 201 = Created
            expect(response.data).toHaveProperty('id');
            expect(response.data.name).toBe(newUser.name);

            // Simpan ID untuk tes berikutnya
            newUserId = response.data.id; 

        } catch (error) {
            // Menampilkan error jika gagal
            console.error(error.response.data);
            throw error;
        }
    });

    // Test Case a: Create a new user (Negative - email sudah dipakai)
    test('a. Should NOT create a user with duplicate email (POST Negative)', async () => {
        const duplicateUser = {
            name: 'Duplicate Test',
            email: 'testuser@example.com', // Asumsi email ini sudah ada
            gender: 'female',
            status: 'active'
        };

        try {
            await axios.post(BASE_URL, duplicateUser, { headers });
        } catch (error) {
            // Assertion [cite: 22]
            expect(error.response.status).toBe(422); // Unprocessable Entity
            expect(error.response.data[0].field).toBe('email');
            expect(error.response.data[0].message).toContain('has already been taken');
        }
    });

    // Lanjutkan untuk tes b, c, dan d...
    
    // Test Case b: Get user details [cite: 15]
    test('b. Should get user details (GET)', async () => {
        // Pastikan newUserId sudah didapat dari tes 'a'
        expect(newUserId).toBeDefined(); 
        
        const response = await axios.get(`${BASE_URL}/${newUserId}`, { headers });
        
        // Assertion [cite: 22]
        expect(response.status).toBe(200);
        expect(response.data.id).toBe(newUserId);
    });

    // Test Case c: Update user details [cite: 16]
    test('c. Should update user details (PUT)', async () => {
        const updatedInfo = { name: 'Nama Sudah Diupdate' };
        
        const response = await axios.put(`${BASE_URL}/${newUserId}`, updatedInfo, { headers });
        
        // Assertion [cite: 22]
        expect(response.status).toBe(200);
        expect(response.data.name).toBe(updatedInfo.name);
    });

    // Test Case d: Delete user [cite: 17]
    test('d. Should delete user (DELETE)', async () => {
        const response = await axios.delete(`${BASE_URL}/${newUserId}`, { headers });
        
        // Assertion [cite: 22]
        expect(response.status).toBe(204); // No Content
    });


    test('NEGATIVE POST: Seharusnya GAGAL membuat user dengan format email yang salah', async () => {
    
            // Data yang sengaja disalahkan
            const invalidUser = {
                name: 'Test Invalid',
                email: 'ini.bukan.email.com', // Format email salah
                gender: 'male',
                status: 'active'
            };

            try {
                // Kita *mengharapkan* baris ini GAGAL dan melempar error
                await axios.post(BASE_URL, invalidUser, { headers });

                // Jika kode sampai di sini, tesnya GAGAL karena server tidak melempar error
                throw new Error('Server seharusnya menolak request ini, tapi malah berhasil.');

            } catch (error) {
                
                // --- Ini adalah ASSERTION (pengecekan) kita ---

                // 1. Pastikan error-nya ada
                expect(error.response).toBeDefined();
                
                // 2. Pastikan status code-nya 422 (Unprocessable Entity)
                expect(error.response.status).toBe(422);

                // 3. Pastikan pesan error-nya spesifik tentang 'email'
                //    (Struktur response gorest mungkin berbeda, tapi ini umumnya)
                expect(error.response.data[0].field).toBe('email');
                expect(error.response.data[0].message).toContain('is invalid');
            }
        });

        test('NEGATIVE GET: Seharusnya GAGAL mendapatkan user dengan ID yang tidak ada', async () => {
    
                const nonExistentUserId = '0'; // ID 0 dijamin tidak ada

                try {
                    // Kita *mengharapkan* baris ini GAGAL
                    await axios.get(`${BASE_URL}/${nonExistentUserId}`, { headers });
                    
                    // Jika kode sampai di sini, tesnya GAGAL
                    throw new Error('Server seharusnya merespons 404, tapi malah menemukan user.');

                } catch (error) {
                    
                    // --- Ini adalah ASSERTION (pengecekan) kita ---

                    // 1. Pastikan error-nya ada
                    expect(error.response).toBeDefined();

                    // 2. Pastikan status code-nya 404 (Not Found)
                    expect(error.response.status).toBe(404);

                    // 3. Pastikan pesan error-nya sesuai
                    expect(error.response.data.message).toContain('Resource not found');
                }
            });

});