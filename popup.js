// ===== DATA =====
const tetDates = {
  2025: "2025-01-29", 2026: "2026-02-17", 2027: "2027-02-06",
  2028: "2028-01-26", 2029: "2029-02-13", 2030: "2030-02-03",
  2031: "2031-01-23", 2032: "2032-02-11", 2033: "2033-01-31",
  2034: "2034-02-19", 2035: "2035-02-08", 2036: "2036-01-28",
  2037: "2037-02-15", 2038: "2038-02-04", 2039: "2039-01-24",
  2040: "2040-02-12", 2041: "2041-02-01", 2042: "2042-01-22",
  2043: "2043-02-10", 2044: "2044-01-30", 2045: "2045-02-17",
  2046: "2046-02-07", 2047: "2047-01-26", 2048: "2048-02-14",
  2049: "2049-02-03", 2050: "2050-01-23"
};

// Hàm tạo default events với năm hiện tại
function generateDefaultEvents() {
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  
  // Lấy ngày Tết Nguyên Đán năm tiếp theo
  const tetDate = tetDates[nextYear] || `${nextYear}-02-01`;
  
  return [
    // Tháng 1
    { id: 1, name: `Tết Dương lịch ${nextYear}`, time: `${nextYear}-01-01T00:00`, category: 'holiday', fixed: true, img: "./images/tet2026.gif" },
    
    // Tháng 2
    { id: 2, name: `Tết Nguyên Đán ${nextYear}`, time: `${tetDate}T00:00`, category: 'holiday', fixed: true, img: "./images/tet2026.gif" },
    { id: 3, name: "Valentine", time: `${currentYear}-02-14T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 3
    { id: 4, name: "Quốc tế Phụ nữ 8/3", time: `${currentYear}-03-08T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 4
    { id: 5, name: "Giỗ Tổ Hùng Vương", time: `${currentYear}-04-18T00:00`, category: 'holiday', fixed: true, img: "" },
    { id: 6, name: "Ngày Giải phóng Miền Nam 30/4", time: `${currentYear}-04-30T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 5
    { id: 7, name: "Ngày Quốc tế Lao động 1/5", time: `${currentYear}-05-01T00:00`, category: 'holiday', fixed: true, img: "" },
    { id: 8, name: "Lễ Phật Đản", time: `${currentYear}-05-24T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 6
    { id: 9, name: "Ngày Quốc tế Thiếu nhi 1/6", time: `${currentYear}-06-01T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 7
    { id: 10, name: "Ngày Thương binh Liệt sĩ 27/7", time: `${currentYear}-07-27T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 8
    { id: 11, name: "Tết Trung thu", time: `${currentYear}-09-05T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 9
    { id: 12, name: "Quốc khánh 2/9", time: `${currentYear}-09-02T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 10
    { id: 13, name: "Ngày Phụ nữ Việt Nam 20/10", time: `${currentYear}-10-20T00:00`, category: 'holiday', fixed: true, img: "" },
    { id: 14, name: "Halloween", time: `${currentYear}-10-31T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 11
    { id: 15, name: "Ngày Nhà giáo Việt Nam 20/11", time: `${currentYear}-11-20T00:00`, category: 'holiday', fixed: true, img: "" },
    
    // Tháng 12
    { id: 16, name: "Giáng sinh (Noel)", time: `${currentYear}-12-25T00:00`, category: 'holiday', fixed: true, img: "./images/santa-pulled-by-reindeer.gif" },
    { id: 17, name: "Lương về", time: `${currentYear}-12-10T09:00`, category: 'work', fixed: true, img: "./images/output-onlinegiftools (2).gif" }
  ];
}

const gifList = {
  1: "./images/th2.gif",
  2: "./images/th3.gif",
  3: "./images/th4.gif",
  4: "./images/th5.gif",
  5: "./images/th6.gif",
  6: "./images/cn.gif",
  7: "./images/cn.gif"
};

// ===== STATE =====
let events = [];
let selectedCategory = 'all';
let currentPage = 1;
const eventsPerPage = 3;
let editingEventId = null;

// ===== INIT =====
function init() {
  loadEvents();
  updateTetCountdown();
  updateWeekProgress();
  insertTodayGif();

  setInterval(() => {
      updateTetCountdown();
      updateWeekProgress();
      renderEvents();
  }, 1000);

  // Event Listeners
  document.getElementById('showEventBtn').addEventListener('click', toggleEventPanel);
  document.getElementById('eventForm').addEventListener('submit', addEvent);
  document.getElementById('prevBtn').addEventListener('click', () => changePage(-1));
  document.getElementById('nextBtn').addEventListener('click', () => changePage(1));

  // Category buttons
  document.querySelectorAll('.category-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
          document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
          selectedCategory = e.target.dataset.category;
          currentPage = 1;
          renderEvents();
      });
  });
}

// ===== LOAD/SAVE EVENTS =====
function loadEvents() {
  chrome.storage.local.get(['customEvents'], (result) => {
    if (result.customEvents && result.customEvents.length > 0) {
      events = result.customEvents;
    } else {
      events = generateDefaultEvents(); // Sử dụng hàm generate
      saveEvents();
    }
    renderEvents();
  });
}

function saveEvents() {
  chrome.storage.local.set({ customEvents: events }, () => {
    console.log('Events saved:', events.length);
    
    // Thông báo cho background script
    chrome.runtime.sendMessage({ action: 'scheduleNotification' }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error sending message:', chrome.runtime.lastError.message);
      } else {
        console.log('Background notified:', response);
      }
    });
  });
}

// ===== TET COUNTDOWN =====
function updateTetCountdown() {
  const now = new Date();
  const nextYear = Object.keys(tetDates)
      .map(y => parseInt(y))
      .find(y => new Date(tetDates[y]) > now);

  if (!nextYear) {
      document.getElementById('countdown').textContent = "Không có dữ liệu Tết sau 2050.";
      return;
  }

  const tet = new Date(tetDates[nextYear]);
  const diff = tet - now;

  if (diff <= 0) {
      document.getElementById('countdown').textContent = "🎉 Chúc mừng năm mới!";
      return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById('countdown').textContent =
      `${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây đến Tết âm lịch ${nextYear}!`;
}

// ===== WEEK PROGRESS =====
function updateWeekProgress() {
  const today = new Date().getDay();
  const dayIndex = today === 0 ? 7 : today;
  const percent = (dayIndex / 7) * 100;

  document.getElementById('week-bar-fill').style.width = percent + '%';
}

function insertTodayGif() {
  const today = new Date();
  let d = today.getDay();
  const dayIndex = (d === 0) ? 7 : d;

  const weekDays = document.getElementById('week-days');
  if (!weekDays) return;

  const items = weekDays.children;
  if (items.length < dayIndex) return;

  const img = document.createElement("img");
  img.src = gifList[dayIndex];
  img.id = "todayGif";
  img.onerror = function() {
      console.error('GIF not found:', this.src);
  };

  weekDays.replaceChild(img, items[dayIndex - 1]);
}

// ===== EVENT COUNTDOWN =====
function getEventCountdown(eventTime, eventName) {
  const now = new Date();
  const target = new Date(eventTime);
  const diff = Math.abs(target - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const isPast = target < now;
  const fullText = isPast
      ? `"${eventName}" đã diễn ra ${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây trước`
      : `${days} ngày ${hours} giờ ${minutes} phút ${seconds} giây đến ${eventName}`;

  return { isPast, fullText };
}

// ===== RENDER EVENTS & ATTACH LISTENERS =====
function renderEvents() {
  const now = new Date();
  const currentMonth = now.getMonth(); // 0-11
  
  console.log('=== DEBUG RENDER ===');
  console.log('Current month:', currentMonth, '(tháng ' + (currentMonth + 1) + ')');
  console.log('Total events:', events.length);
  
  events.forEach(e => {
    const eventDate = new Date(e.time);
    console.log(`Event: ${e.name}, Month: ${eventDate.getMonth()} (tháng ${eventDate.getMonth() + 1}), Fixed: ${e.fixed}`);
  });

  // Lọc sự kiện theo logic mới
  const filtered = events.filter(e => {
    // Nếu đang lọc theo category và không phải "all"
    if (selectedCategory !== 'all' && e.category !== selectedCategory) {
      return false;
    }

    // Sự kiện người dùng thêm (không fixed) luôn hiển thị
    if (!e.fixed) {
      return true;
    }

    // Tết âm lịch và Tết dương lịch luôn hiển thị
    if (e.name.toLowerCase().includes('tết nguyên đán') || 
        e.name.toLowerCase().includes('tết dương lịch') ||
        e.name.toLowerCase().includes('tết âm lịch')) {
      return true;
    }

    // Các ngày lễ fixed khác chỉ hiển thị trong tháng đó (không quan tâm năm)
    const eventDate = new Date(e.time);
    const eventMonth = eventDate.getMonth();
    console.log(`Checking ${e.name}: eventMonth=${eventMonth} vs currentMonth=${currentMonth}`);
    return eventMonth === currentMonth;
  });
  
  console.log('Filtered events:', filtered.length);
  console.log('===');

  const sorted = filtered.sort((a, b) => new Date(a.time) - new Date(b.time));

  const totalPages = Math.ceil(sorted.length / eventsPerPage);

  if (currentPage > totalPages && totalPages > 0) {
      currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * eventsPerPage;
  const paginated = sorted.slice(startIndex, startIndex + eventsPerPage);

  const listEl = document.getElementById('eventList');
  if (!listEl) return;

  if (paginated.length === 0) {
      listEl.innerHTML = '<p>Chưa có sự kiện</p>';
      document.getElementById('pagination').style.display = 'none';
      return;
  }

  listEl.innerHTML = paginated.map(event => {
      const cd = getEventCountdown(event.time, event.name);
      const deleteBtn = event.fixed ? '' : `<button class="delete-btn" data-id="${event.id}">×</button>`;
      const editBtn = event.fixed ? '' : `<button class="edit-btn" data-id="${event.id}">✎</button>`;

      const imgHtml = event.img
          ? `<img src="${event.img}" class="event-img" alt="${event.name}" onerror="this.style.display='none'">`
          : '';

      return `
          <div class="event-item ${cd.isPast ? 'past' : 'future'}">
            <div class="event-content">
              ${imgHtml}
              <div class="event-text">
                <div class="event-name">${event.name}</div>
                <div class="event-time">${cd.isPast ? '🎉' : '⏰'} ${cd.fullText}</div>
              </div>
            </div>
            <div class="event-actions">
              ${editBtn}
              ${deleteBtn}
            </div>
          </div>
      `;
  }).join('');

  attachDeleteListeners();
  attachEditListeners();

  // Update pagination
  const paginationEl = document.getElementById('pagination');
  if (totalPages > 1) {
      paginationEl.style.display = 'flex';
      document.getElementById('pageInfo').textContent = `${currentPage} / ${totalPages}`;
      document.getElementById('prevBtn').disabled = currentPage === 1;
      document.getElementById('nextBtn').disabled = currentPage === totalPages;
  } else {
      paginationEl.style.display = 'none';
  }
}

function attachDeleteListeners() {
  document.querySelectorAll('#eventList .delete-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const eventId = parseInt(e.currentTarget.dataset.id);
      deleteEventById(eventId);
    });
  });
}

function attachEditListeners() {
  document.querySelectorAll('#eventList .edit-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const eventId = parseInt(e.currentTarget.dataset.id);
      editEvent(eventId);
    });
  });
}

// ===== ADD EVENT =====
function addEvent(e) {
  e.preventDefault();

  const name = document.getElementById('eventName').value.trim();
  const time = document.getElementById('eventTime').value;
  const category = document.getElementById('eventCategory').value;
  const fileInput = document.getElementById('eventImg');
  const file = fileInput.files[0];

  if (!name || !time) {
      alert('Vui lòng nhập đầy đủ tên và thời gian sự kiện!');
      return;
  }

  // Kiểm tra thời gian hợp lệ
  const eventDate = new Date(time);
  if (isNaN(eventDate.getTime())) {
      alert('Thời gian không hợp lệ!');
      return;
  }

  // Nếu đang ở chế độ chỉnh sửa
  if (editingEventId !== null) {
      updateEvent(editingEventId, name, time, category, file);
      return;
  }

  if (file) {
      const reader = new FileReader();
      reader.onload = function() {
          const imgData = reader.result;
          const newEvent = {
              id: Date.now(),
              name: name,
              time: time,
              category: category,
              fixed: false,
              img: imgData
          };

          events.push(newEvent);
          saveEvents();
          currentPage = 1;
          renderEvents();
          document.getElementById('eventForm').reset();

          showSuccessMessage('Đã thêm sự kiện và lên lịch thông báo!');
          console.log('Event added:', newEvent);
      };
      reader.readAsDataURL(file);
  } else {
      const newEvent = {
          id: Date.now(),
          name: name,
          time: time,
          category: category,
          fixed: false,
          img: ''
      };

      events.push(newEvent);
      saveEvents();
      currentPage = 1;
      renderEvents();
      document.getElementById('eventForm').reset();

      showSuccessMessage('Đã thêm sự kiện và lên lịch thông báo!');
      console.log('Event added:', newEvent);
  }
}

// ===== DELETE EVENT =====
function deleteEventById(id) {
  const eventId = parseInt(id);
  events = events.filter(e => e.id !== eventId);
  saveEvents();
  renderEvents();
}

// ===== EDIT EVENT =====
function editEvent(id) {
  const event = events.find(e => e.id === id);
  if (!event) return;

  // Điền thông tin vào form
  document.getElementById('eventName').value = event.name;
  document.getElementById('eventTime').value = event.time;
  document.getElementById('eventCategory').value = event.category;

  // Đổi text button
  const submitBtn = document.querySelector('#eventForm button[type="submit"]');
  submitBtn.textContent = 'Cập nhật sự kiện';
  submitBtn.style.background = '#FF9800';

  // Thêm nút hủy
  let cancelBtn = document.getElementById('cancelEditBtn');
  if (!cancelBtn) {
    cancelBtn = document.createElement('button');
    cancelBtn.id = 'cancelEditBtn';
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Hủy';
    cancelBtn.style.cssText = 'background: #f44336; margin-top: 5px;';
    cancelBtn.addEventListener('click', cancelEdit);
    submitBtn.parentNode.appendChild(cancelBtn);
  }

  editingEventId = id;
}

function updateEvent(id, name, time, category, file) {
  const event = events.find(e => e.id === id);
  if (!event) return;

  if (file) {
    const reader = new FileReader();
    reader.onload = function() {
      event.name = name;
      event.time = time;
      event.category = category;
      event.img = reader.result;

      saveEvents();
      renderEvents();
      cancelEdit();
      showSuccessMessage('Đã cập nhật sự kiện!');
    };
    reader.readAsDataURL(file);
  } else {
    event.name = name;
    event.time = time;
    event.category = category;

    saveEvents();
    renderEvents();
    cancelEdit();
    showSuccessMessage('Đã cập nhật sự kiện!');
  }
}

function cancelEdit() {
  editingEventId = null;
  document.getElementById('eventForm').reset();
  
  const submitBtn = document.querySelector('#eventForm button[type="submit"]');
  submitBtn.textContent = 'Thêm sự kiện';
  submitBtn.style.background = '';

  const cancelBtn = document.getElementById('cancelEditBtn');
  if (cancelBtn) {
    cancelBtn.remove();
  }
}

// ===== PAGINATION =====
function changePage(direction) {
  const filtered = selectedCategory === 'all'
      ? events
      : events.filter(e => e.category === selectedCategory);
  const totalPages = Math.ceil(filtered.length / eventsPerPage);

  currentPage += direction;
  if (currentPage < 1) currentPage = 1;
  if (currentPage > totalPages) currentPage = totalPages;

  renderEvents();
}

// ===== TOGGLE PANEL =====
function toggleEventPanel() {
  const panel = document.getElementById('event');
  if (panel.style.display === 'none' || panel.style.display === '') {
      panel.style.display = 'block';
  } else {
      panel.style.display = 'none';
  }
}

// ===== SUCCESS MESSAGE (Trong popup) =====
function showSuccessMessage(message) {
  const msg = document.createElement('div');
  msg.textContent = message;
  msg.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #4CAF50;
    color: white;
    padding: 10px 15px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: bold;
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    z-index: 9999;
  `;

  document.body.appendChild(msg);

  setTimeout(() => {
    msg.remove();
  }, 3000);
}

// ===== START =====
document.addEventListener('DOMContentLoaded', init);