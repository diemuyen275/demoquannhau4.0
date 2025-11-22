// File: src/App.tsx
import { useState, useEffect } from 'react';
import { 
  Lock, Menu, DollarSign, BarChart2, Users, Home, 
  Coffee, Smile, Frown, Meh, X, Trash2, Plus, LogOut, UtensilsCrossed
} from 'lucide-react';
import './App.css';

const API_URL = "http://localhost:5000/api";

// --- TYPE ---
type Sentiment = 'Positive' | 'Negative' | 'Neutral';
type Category = 'Food' | 'Service' | 'Space' | 'General';

interface ReviewEntity {
  id: number;
  foodId?: number;
  customerName: string;
  phone: string;
  text: string;
  date: string;
  sentiment: Sentiment; 
  category: Category; 
}

interface FoodItem {
  id: number;
  name: string;
  price: number;
  image: string;
  desc: string;
}

function App() {
  const [view, setView] = useState<'Guest' | 'Login' | 'Admin'>('Guest');
  const [adminTab, setAdminTab] = useState<'Dashboard' | 'Menu' | 'AI_Analysis'>('Dashboard');
  
  // KHỞI TẠO MẢNG RỖNG (Chứng minh không dùng dữ liệu ảo)
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [reviews, setReviews] = useState<ReviewEntity[]>([]);
  const [loading, setLoading] = useState(true);

  const [password, setPassword] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestText, setGuestText] = useState('');
  const [reviewingFoodId, setReviewingFoodId] = useState<number | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [selectedAiCategory, setSelectedAiCategory] = useState<Category | null>(null);

  // --- 1. GỌI API LẤY DỮ LIỆU THẬT ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Gọi Server lấy danh sách món
      const resFoods = await fetch(`${API_URL}/foods`);
      const dataFoods = await resFoods.json();
      setFoods(dataFoods);

      // Gọi Server lấy danh sách đánh giá
      const resReviews = await fetch(`${API_URL}/reviews`);
      const dataReviews = await resReviews.json();
      setReviews(dataReviews);
    } catch (error) {
      console.error("Lỗi:", error);
      alert("❌ KHÔNG KẾT NỐI ĐƯỢC SERVER!\nHãy chắc chắn bạn đã chạy lệnh 'node index.js' ở thư mục server.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSubmit = async () => {
    if (!guestName || !guestPhone || !guestText) return alert("Nhập đủ thông tin!");

    const payload = {
      foodId: reviewingFoodId,
      customerName: guestName,
      phone: guestPhone,
      text: guestText
    };

    try {
      const res = await fetch(`${API_URL}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const newReview = await res.json();
        setReviews([newReview, ...reviews]);
        setGuestText(''); setGuestName(''); setGuestPhone(''); setReviewingFoodId(null);
        alert("✅ Đánh giá thành công! Dữ liệu đã lưu vào Server.");
      }
    } catch (e) {
      alert("Lỗi kết nối server!");
    }
  };

  const handleDeleteFood = async (id: number) => {
    if (confirm("Xóa món này khỏi Server?")) {
      await fetch(`${API_URL}/foods/${id}`, { method: 'DELETE' });
      setFoods(foods.filter(f => f.id !== id));
    }
  };

  const handleLogin = () => {
    if (password === 'admin123') { setView('Admin'); setPassword(''); }
    else alert("Sai mật khẩu!");
  };

  const filteredReviews = reviews.filter(r => r.category === selectedAiCategory);
  const posCount = filteredReviews.filter(r => r.sentiment === 'Positive').length;
  const negCount = filteredReviews.filter(r => r.sentiment === 'Negative').length;
  const neuCount = filteredReviews.filter(r => r.sentiment === 'Neutral').length;

  if (loading) return <div style={{textAlign:'center', marginTop: 100}}><h2>⏳ Đang kết nối tới Server...</h2><p>Vui lòng đợi...</p></div>;

  return (
    <div className="app-root">
      {view === 'Guest' && (
        <div className="guest-layout">
          <nav className="guest-nav">
            <div className="brand"><UtensilsCrossed /> QUÁN NHẬU 4.0</div>
            <button className="btn-login-trigger" onClick={() => setView('Login')}><Lock size={16}/> Admin</button>
          </nav>
          <header className="guest-hero">
            <div className="hero-content"><h1>MỒI BÉN - BIA NGON</h1><p>Hệ thống nhà hàng thông minh ứng dụng Al</p></div>
          </header>
          <div className="container-wide">
             <h2 className="section-title">🔥 THỰC ĐƠN TỪ SERVER</h2>
             <div className="food-grid-large">
               {foods.map(f => (
                 <div key={f.id} className="food-card-large">
                   <div className="img-wrapper"><img src={f.image} alt={f.name} /><span className="price-badge">{f.price.toLocaleString()}đ</span></div>
                   <div className="card-content">
                     <h3>{f.name}</h3>
                     <p className="desc">{f.desc}</p>
                     <div className="mini-reviews">
                        <span>💬 Review gần nhất:</span>
                        <div className="review-scroll">
                            {reviews.filter(r => r.foodId === f.id).length === 0 ? <span className="no-review">Chưa có đánh giá</span> :
                                reviews.filter(r => r.foodId === f.id).slice(0, 2).map(r => (
                                    <div key={r.id} className="bubble"><strong>{r.customerName}:</strong> {r.text}</div>
                                ))
                            }
                        </div>
                        <button className="btn-rate-now" onClick={() => setReviewingFoodId(f.id)}>Đánh giá món này</button>
                     </div>
                   </div>
                 </div>
               ))}
             </div>
             <div className="general-feedback-area">
               <h3>📢 Góp ý Dịch Vụ</h3>
               <div className="feedback-form">
                 <div className="form-row">
                    <input placeholder="Tên..." value={guestName} onChange={e => setGuestName(e.target.value)} />
                    <input placeholder="SĐT..." value={guestPhone} onChange={e => setGuestPhone(e.target.value)} />
                 </div>
                 <textarea placeholder="Nhập góp ý..." value={guestText} onChange={e => setGuestText(e.target.value)} />
                 <button className="btn-send-feedback" onClick={() => { setReviewingFoodId(null); handleGuestSubmit(); }}>GỬI</button>
               </div>
            </div>
          </div>
        </div>
      )}

      {view === 'Login' && (
        <div className="login-overlay">
          <div className="login-box-large">
             <h2>QUẢN TRỊ</h2>
             <input type="password" placeholder="admin123" value={password} onChange={e => setPassword(e.target.value)}/>
             <button onClick={handleLogin} className="btn-login-submit">ĐĂNG NHẬP</button>
             <button onClick={() => setView('Guest')} className="btn-back-link">Quay lại</button>
          </div>
        </div>
      )}

      {view === 'Admin' && (
        <div className="admin-layout-fullscreen">
           <aside className="admin-sidebar">
             <div className="sidebar-header">ADMIN POS</div>
             <nav className="sidebar-menu">
               <button onClick={() => setAdminTab('Menu')} className={adminTab==='Menu'?'active':''}><Menu/> Quản Lý Món (Server)</button>
               <button onClick={() => setAdminTab('AI_Analysis')} className={adminTab==='AI_Analysis'?'active':''}><BarChart2/> Phân Tích AI</button>
             </nav>
             <div className="sidebar-footer"><button onClick={() => setView('Guest')}><LogOut/> Thoát</button></div>
           </aside>
           <main className="admin-main-content">
             {adminTab === 'Menu' && (
               <div className="menu-manage-view">
                 <h2>Danh sách món ăn (Lấy từ Database)</h2>
                 <table className="modern-table">
                    <thead><tr><th>Tên</th><th>Giá</th><th>Hành động</th></tr></thead>
                    <tbody>{foods.map(f => <tr key={f.id}><td>{f.name}</td><td>{f.price.toLocaleString()}</td><td><button className="icon-btn-delete" onClick={() => handleDeleteFood(f.id)}><Trash2/></button></td></tr>)}</tbody>
                 </table>
               </div>
             )}
             {adminTab === 'AI_Analysis' && (
               <div className="ai-dashboard-wrapper">
                 <h2><BarChart2/> TRUNG TÂM AI (REAL-TIME)</h2>
                 <div className="ai-category-selector">
                    <button className={`ai-btn ${selectedAiCategory==='Food'?'active':''}`} onClick={() => setSelectedAiCategory('Food')}><Coffee/> Món Ăn</button>
                    <button className={`ai-btn ${selectedAiCategory==='Service'?'active':''}`} onClick={() => setSelectedAiCategory('Service')}><Users/> Nhân Viên</button>
                    <button className={`ai-btn ${selectedAiCategory==='Space'?'active':''}`} onClick={() => setSelectedAiCategory('Space')}><Home/> Không Gian</button>
                 </div>
                 {selectedAiCategory && (
                   <div className="ai-report-content">
                     <h3>Kết quả: {selectedAiCategory} (Tổng: {filteredReviews.length})</h3>
                     <div className="kpi-grid">
                        <div className="kpi-card pos"><Smile size={40}/><span className="num">{posCount}</span><span>Tích cực</span></div>
                        <div className="kpi-card neu"><Meh size={40}/><span className="num">{neuCount}</span><span>Trung tính</span></div>
                        <div className="kpi-card neg"><Frown size={40}/><span className="num">{negCount}</span><span>Tiêu cực</span></div>
                     </div>
                     <table className="modern-table">
                        <thead><tr><th>Khách</th><th>Nội dung</th><th>AI Gắn nhãn</th></tr></thead>
                        <tbody>{filteredReviews.map(r => <tr key={r.id}><td>{r.customerName}</td><td>{r.text}</td><td>{r.sentiment}</td></tr>)}</tbody>
                     </table>
                   </div>
                 )}
               </div>
             )}
           </main>
        </div>
      )}

      {reviewingFoodId && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Đánh giá</h3>
            <input placeholder="Tên" value={guestName} onChange={e => setGuestName(e.target.value)}/>
            <input placeholder="SĐT" value={guestPhone} onChange={e => setGuestPhone(e.target.value)}/>
            <textarea placeholder="Nội dung" value={guestText} onChange={e => setGuestText(e.target.value)}/>
            <div style={{display:'flex', gap:10, marginTop:10}}>
              <button className="btn-submit-modal" onClick={handleGuestSubmit}>Gửi</button>
              <button className="btn-submit-modal" style={{background:'#777'}} onClick={() => setReviewingFoodId(null)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;