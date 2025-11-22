// File: server/index.js
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors()); // Cho phép Frontend gọi vào
app.use(express.json()); // Đọc dữ liệu JSON

// --- DỮ LIỆU THẬT TRÊN SERVER (DATABASE GIẢ LẬP TRONG RAM) ---
// Frontend sẽ KHÔNG có dữ liệu này, mà phải xin từ đây
let foods = [
  { id: 1, name: "Bò Nướng Tảng Sốt Tiêu", price: 180000, desc: "Bò mềm tan, sốt tiêu đen cay nồng.", image: "https://images.unsplash.com/photo-1558030006-450675393462?w=800" },
  { id: 2, name: "Sụn Gà Chiên Nước Mắm", price: 89000, desc: "Giòn sần sật, mặn ngọt bắt bia.", image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800" },
  { id: 3, name: "Lẩu Thái Hải Sản (Lớn)", price: 350000, desc: "Tôm mực tươi rói, nước lẩu chua cay.", image: "https://images.unsplash.com/photo-1546241072-48010ad2862c?w=800" },
  { id: 4, name: "Bia Tháp Tươi (3L)", price: 199000, desc: "Bia tươi mát lạnh, giải nhiệt cực đã.", image: "https://images.unsplash.com/photo-1582294970634-9270438c823f?w=800" },
  { id: 5, name: "Nộm Sứa Xoài Xanh", price: 75000, desc: "Sứa giòn, xoài chua, khai vị chuẩn bài.", image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800" },
  { id: 6, name: "Hàu Nướng Mỡ Hành", price: 90000, desc: "Hàu sữa béo múp, mỡ hành giòn rụm.", image: "https://images.unsplash.com/photo-1625944525533-472f052326b0?w=800" },
];

let reviews = [
  { id: 1, foodId: 1, customerName: "Minh Server", phone: "0901xxx", text: "Dữ liệu này lấy từ Server nha!", date: "2023-11-20", sentiment: 'Positive', category: 'Food' },
];

// --- LOGIC AI ---
const analyzeSentiment = (text) => {
  const lower = text.toLowerCase();
  let cat = 'General';
  if (lower.includes('nhân viên') || lower.includes('phục vụ')) cat = 'Service';
  else if (lower.includes('không gian') || lower.includes('bàn')) cat = 'Space';
  else if (lower.includes('ngon') || lower.includes('dở') || lower.includes('món')) cat = 'Food';

  let sent = 'Neutral';
  const posWords = ['ngon', 'tốt', 'tuyệt', 'thích', 'nhanh', 'ok'];
  const negWords = ['dở', 'tệ', 'chán', 'lâu', 'bẩn', 'đắt'];
  
  if (posWords.some(w => lower.includes(w))) sent = 'Positive';
  else if (negWords.some(w => lower.includes(w))) sent = 'Negative';

  return { sentiment: sent, category: cat };
};

// --- API ENDPOINTS ---

// 1. Route trang chủ để test server (Sửa lỗi Cannot GET /)
app.get('/', (req, res) => {
    res.send("<h1>✅ SERVER ĐANG CHẠY NGON LÀNH!</h1><p>Bạn hãy quay lại trang web Frontend (Port 5173) để xem kết quả.</p>");
});

app.get('/api/foods', (req, res) => res.json(foods));
app.get('/api/reviews', (req, res) => res.json(reviews));

app.post('/api/reviews', (req, res) => {
  const { foodId, customerName, phone, text } = req.body;
  const analysis = analyzeSentiment(text);
  const finalCategory = foodId ? 'Food' : analysis.category;

  const newReview = {
    id: Date.now(),
    foodId, customerName, phone, text,
    date: new Date().toLocaleDateString('vi-VN'),
    sentiment: analysis.sentiment,
    category: finalCategory
  };

  reviews.unshift(newReview);
  res.json(newReview);
});

app.delete('/api/foods/:id', (req, res) => {
  const id = parseInt(req.params.id);
  foods = foods.filter(f => f.id !== id);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ SERVER ĐANG CHẠY TẠI: http://localhost:${PORT}`);
});