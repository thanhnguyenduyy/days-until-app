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

// Generate default events for the calendar
function generateDefaultEvents() {
  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;

  return [
    { id: 1, name: `Tết Dương lịch ${nextYear}`, time: `${nextYear}-01-01T00:00`, category: 'holiday', fixed: true, img: "./images/tet2026.gif" },
    { id: 2, name: "Valentine", time: `${currentYear}-02-14T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/valentine.jpg" },
    { id: 3, name: "Quốc tế Phụ nữ 8/3", time: `${currentYear}-03-08T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/woman_day.jpg" },
    { id: 4, name: "Giỗ Tổ Hùng Vương", time: `${currentYear}-04-18T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/hungvuong.jpg" },
    { id: 5, name: "Ngày Giải phóng Miền Nam 30/4", time: `${currentYear}-04-30T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/giaiphongmiennam.png" },
    { id: 6, name: "Ngày Quốc tế Lao động 1/5", time: `${currentYear}-05-01T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/quoctelaodong.jpg" },
    { id: 8, name: "Ngày Quốc tế Thiếu nhi 1/6", time: `${currentYear}-06-01T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/quoctethieunhi.jpg" },
    { id: 10, name: "Quốc khánh 2/9", time: `${currentYear}-09-02T00:00`, category: 'holiday', fixed: true, img: "./images/holidays//quockhanh.jpg" },
    { id: 11, name: "Ngày Phụ nữ Việt Nam 20/10", time: `${currentYear}-10-20T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/woman_day.jpg" },
    { id: 12, name: "Halloween", time: `${currentYear}-10-31T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/haloween.jpg" },
    { id: 13, name: "Ngày Nhà giáo Việt Nam 20/11", time: `${currentYear}-11-20T00:00`, category: 'holiday', fixed: true, img: "./images/holidays/nhagiaovn.jpg" },
    { id: 14, name: "Giáng sinh (Noel)", time: `${currentYear}-12-25T00:00`, category: 'holiday', fixed: true, img: "./images/noel.gif" },
    { id: 15, name: "Lương về", time: `${currentYear}-12-10T09:00`, category: 'work', fixed: true, img: "./images/salary.gif" }
  ];
}

const gifList = {
  1: "./images/weekdays/th2.gif",
  2: "./images/weekdays/th3.gif",
  3: "./images/weekdays/th4.gif",
  4: "./images/weekdays/th5.gif",
  5: "./images/weekdays/th6.gif",
  6: "./images/weekdays/th7.gif",
  7: "./images/weekdays/cn.gif"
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
      events = generateDefaultEvents();
      saveEvents();
    }
    renderEvents();
  });
}

function saveEvents() {
  chrome.storage.local.set({ customEvents: events }, () => {
    console.log('Events saved:', events.length);
    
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

  const filtered = events.filter(e => {
    if (selectedCategory !== 'all' && e.category !== selectedCategory) {
      return false;
    }

    if (!e.fixed) {
      return true;
    }

    if (e.name.toLowerCase().includes('tết dương lịch') ||
        e.name.toLowerCase().includes('tết âm lịch')) {
      return true;
    }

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

  const eventDate = new Date(time);
  if (isNaN(eventDate.getTime())) {
      alert('Thời gian không hợp lệ!');
      return;
  }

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

function deleteEventById(id) {
  const eventId = parseInt(id);
  events = events.filter(e => e.id !== eventId);
  saveEvents();
  renderEvents();
}

function editEvent(id) {
  const event = events.find(e => e.id === id);
  if (!event) return;

  document.getElementById('eventName').value = event.name;
  document.getElementById('eventTime').value = event.time;
  document.getElementById('eventCategory').value = event.category;

  const submitBtn = document.querySelector('#eventForm button[type="submit"]');
  submitBtn.textContent = 'Cập nhật sự kiện';
  submitBtn.style.background = '#FF9800';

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