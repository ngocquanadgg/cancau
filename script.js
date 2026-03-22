// ==========================================
// 1. HỆ THỐNG QUẢN LÝ GIỎ HÀNG THÔNG MINH
// ==========================================
function capNhatSoLuongGioHang() {
    let gioHang = JSON.parse(localStorage.getItem('cart')) || [];
    let tongSoLuong = 0;
    gioHang.forEach(sp => { tongSoLuong += (sp.quantity || 1); });
    let cacIconGioHang = document.querySelectorAll('.cart-count');
    cacIconGioHang.forEach(icon => { icon.innerText = tongSoLuong; });
}

function addToCart(id, name, price, image) {
    let gioHang = JSON.parse(localStorage.getItem('cart')) || [];
    let sanPhamDaCo = gioHang.find(sp => sp.id.toString() === id.toString());
    if(sanPhamDaCo) {
        sanPhamDaCo.quantity = (sanPhamDaCo.quantity || 1) + 1; 
    } else {
        gioHang.push({ id: id, name: name, price: parseInt(price), image: image, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(gioHang));
    capNhatSoLuongGioHang();
    alert('✅ Đã thêm "' + name + '" vào giỏ hàng!');
}


// ==========================================
// 2. HỆ THỐNG ĐĂNG NHẬP & LỊCH SỬ ĐƠN
// ==========================================
function handleLogin() {
    let user = document.getElementById('login-username').value;
    if(user) {
        localStorage.setItem('currentUser', user);
        alert("Đăng nhập thành công!");
        window.location.reload();
    } else { alert("Vui lòng nhập tên tài khoản!"); }
}

function handleRegister() {
    let user = document.getElementById('reg-username').value;
    if(user) {
        localStorage.setItem('currentUser', user);
        alert("Tạo tài khoản thành công! Đã tự động đăng nhập.");
        window.location.reload();
    } else { alert("Vui lòng nhập tên tài khoản!"); }
}

function kiemTraDangNhap() {
    let user = localStorage.getItem('currentUser');
    let authSection = document.getElementById('auth-section');
    if(user && authSection) {
        authSection.innerHTML = `
            <i class="fa-solid fa-user-check"></i> 
            <span style="color:#ffeb3b; font-weight:bold; margin-right:10px;">Chào ${user}</span> | 
            <a onclick="xemLichSu()" style="cursor:pointer; margin-left:5px; color:#fff; text-decoration:underline;"><i class="fa-solid fa-clock-rotate-left"></i> Lịch sử đơn</a> | 
            <a onclick="dangXuat()" style="cursor:pointer; margin-left:5px;">Đăng xuất</a>
        `;
    }
}

// KHÁCH HÀNG TỰ XEM LỊCH SỬ ĐƠN (BIẾT LÝ DO HỦY)
async function xemLichSu() {
    let user = localStorage.getItem('currentUser');
    if(!user) return;
    
    try {
        const response = await fetch('http://localhost:5000/api/lay-don-hang');
        const tatCaDon = await response.json();
        const donCuaToi = tatCaDon.filter(d => d.username === user);
        
        if(donCuaToi.length === 0) {
            alert("Bạn chưa có đơn hàng nào tại Đức Nghĩa Fishing!");
            return;
        }
        
        let thongBao = "📦 LỊCH SỬ ĐƠN HÀNG CỦA BẠN:\n\n";
        donCuaToi.reverse().forEach(d => {
            thongBao += `▪️ Mã đơn: ${d.id} (${d.ngayDat})\n`;
            thongBao += `   Tổng tiền: ${d.tongTien.toLocaleString()}đ\n`;
            
            if(d.trangThai === "Chờ duyệt") thongBao += `   Trạng thái: ⏳ Chờ shop duyệt\n`;
            if(d.trangThai === "Đã giao") thongBao += `   Trạng thái: ✅ Đã giao thành công\n`;
            if(d.trangThai === "Đã hủy") {
                thongBao += `   Trạng thái: ❌ ĐÃ BỊ HỦY\n`;
                thongBao += `   👉 LÝ DO: ${d.lyDoHuy}\n`; 
            }
            thongBao += `---------------------------\n`;
        });
        
        alert(thongBao);
        
    } catch (e) {
        alert("Lỗi kết nối máy chủ để lấy lịch sử đơn hàng!");
    }
}

function dangXuat() {
    if(confirm("Bạn muốn đăng xuất khỏi tài khoản này?")) {
        localStorage.removeItem('currentUser');
        window.location.reload();
    }
}


// ==========================================
// 3. HỆ THỐNG TÌM KIẾM TOÀN CẦU
// ==========================================
function kichHoatThanhTimKiem() {
    let oTimKiem = document.querySelector('.search-bar input');
    let nutTimKiem = document.querySelector('.search-bar button');

    if(oTimKiem && nutTimKiem) {
        const batDauTimKiem = () => {
            let tuKhoa = oTimKiem.value.trim();
            if(tuKhoa) {
                let duongDanHienTai = window.location.pathname;
                let thuMucGoc = (duongDanHienTai.includes('/danh-muc/') || duongDanHienTai.includes('/san-pham/')) ? '../' : '';
                window.location.href = thuMucGoc + 'tim-kiem.html?q=' + encodeURIComponent(tuKhoa);
            } else {
                alert("Ông chủ chưa nhập tên sản phẩm cần tìm kìa!");
            }
        };

        nutTimKiem.addEventListener('click', batDauTimKiem);
        oTimKiem.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') batDauTimKiem();
        });
    }
}


// ==========================================
// 4. TỰ ĐỘNG CHẠY KHI MỞ BẤT KỲ TRANG NÀO
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    capNhatSoLuongGioHang();
    kiemTraDangNhap();
    kichHoatThanhTimKiem(); 
});