// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors'); 
const app = express();
const PORT = 3000;

// Имя файла для хранения данных (имитация базы данных)
const DATA_FILE = path.join(__dirname, 'data.json');
// Папка, где находится ваш index.html
const PUBLIC_DIR = path.join(__dirname, 'public');

// --- Middleware ---
// 1. Включаем CORS для разрешения запросов с клиента (если они из разных портов)
app.use(cors()); 
// 2. Для парсинга JSON-тел запросов
app.use(express.json()); 

// 3. Обслуживание статических файлов 
// Убедитесь, что ваш index.html лежит в папке 'public'
app.use(express.static(PUBLIC_DIR)); 

// ------------------------------------------------------------------
// УТИЛИТЫ ДЛЯ ФАЙЛОВОЙ СИСТЕМЫ
// ------------------------------------------------------------------

function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            console.log('Файл data.json не найден. Инициализация пустой структуры.');
        } else {
             console.error('Ошибка чтения данных:', error);
        }
        // Возвращаем пустую структуру при первой загрузке или ошибке
        return { storage: [], nextId: 1000 };
    }
}

function writeData(data) {
    try {
        // Записываем данные в файл data.json в красивом формате (2 пробела)
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error('Ошибка записи данных:', error);
    }
}

// ------------------------------------------------------------------
// API ENDPOINTS
// ------------------------------------------------------------------

// 1. GET /api/storage: Загрузка всех данных
app.get('/api/storage', (req, res) => {
    const data = readData();
    res.json(data);
});

// 2. POST /api/storage: Сохранение всех данных (состояние клиента)
app.post('/api/storage', (req, res) => {
    const { storage, nextId } = req.body;
    
    // Простая валидация
    if (!storage || !Array.isArray(storage) || typeof nextId !== 'number') {
        return res.status(400).send({ message: 'Неверный формат данных. Требуются storage (array) и nextId (number).' });
    }

    // Сохраняем полученные данные в файл
    writeData({ storage, nextId }); 
    
    res.status(200).send({ message: 'Данные успешно сохранены на сервере.', status: 'OK' });
});

// --- Запуск сервера ---
app.listen(PORT, () => {
    console.log(`🚀 DeepSky Storage Server запущен на http://localhost:${PORT}`);
    console.log(`Клиентский интерфейс доступен: http://localhost:${PORT}/index.html`);
});