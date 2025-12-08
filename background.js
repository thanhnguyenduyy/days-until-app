// --- CẤU HÌNH ICON NGẪU NHIÊN ---
const totalIcons = 11;
const iconUrls = [];

// Tạo mảng đường dẫn icon tự động: ['images/notification-icons/chrome_1.jpg', ..., 'images/chrome_11.jpg']
for (let i = 1; i <= totalIcons; i++) {
  iconUrls.push(`images/notification-icons/chrome_${i}.jpg`);
}

function getRandomIconUrl() {
  const randomIndex = Math.floor(Math.random() * iconUrls.length);
  return iconUrls[randomIndex];
}

// --- LẮNG NGHE SỰ KIỆN CHROME ---

// Lắng nghe khi extension được cài đặt hoặc cập nhật
chrome.runtime.onInstalled.addListener(() => {
    console.log('Event Countdown Extension installed');
    checkUpcomingEvents();
});

// Lắng nghe khi Chrome khởi động
chrome.runtime.onStartup.addListener(() => {
    console.log('Chrome started, checking events');
    checkUpcomingEvents();
});

// Kiểm tra sự kiện mỗi phút bằng Alarm
chrome.alarms.create('checkEvents', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'checkEvents') {
      checkUpcomingEvents();
    }
});

// Lắng nghe khi người dùng click vào thông báo
chrome.notifications.onClicked.addListener((notificationId) => {
    // Đóng thông báo
    chrome.notifications.clear(notificationId);

    // Mở popup (tùy chọn)
    chrome.action.openPopup();
});

// Lắng nghe message từ popup (nếu cần kích hoạt kiểm tra sự kiện thủ công)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scheduleNotification') {
      checkUpcomingEvents();
      sendResponse({ success: true });
    }
    return true;
});

// --- HÀM XỬ LÝ CHÍNH ---

// Hàm kiểm tra và gửi thông báo cho sự kiện
async function checkUpcomingEvents() {
    try {
      // Lấy danh sách sự kiện từ storage
      const result = await chrome.storage.local.get(['customEvents', 'notifiedEvents']);
      const events = result.customEvents || [];
      const notifiedEvents = result.notifiedEvents || {};

      const now = new Date();
      const nowTime = now.getTime();

      let isStorageUpdated = false;

      for (const event of events) {
        const eventTime = new Date(event.time).getTime();
        const timeDiff = eventTime - nowTime;

        // Nếu sự kiện đã đến (trong vòng 1 phút) và chưa thông báo
        if (timeDiff <= 60000 && timeDiff >= -60000 && !notifiedEvents[event.id]) {
          // Gửi thông báo
          await sendNotification(event);

          // Đánh dấu đã thông báo
          notifiedEvents[event.id] = true;
          isStorageUpdated = true;
        }

        // Xóa đánh dấu cho sự kiện quá 1 giờ
        if (timeDiff < -3600000 && notifiedEvents[event.id]) {
          delete notifiedEvents[event.id];
          isStorageUpdated = true;
        }
      }

      // Lưu storage chỉ khi có thay đổi
      if (isStorageUpdated) {
         await chrome.storage.local.set({ notifiedEvents });
      }

    } catch (error) {
      console.error('Error checking events:', error);
    }
}

// Hàm gửi thông báo (Sử dụng icon ngẫu nhiên và TỰ ĐÓNG sau 5 phút)
async function sendNotification(event) {
    const categoryEmoji = {
      'holiday': 'lễ hội 🎉',
      'personal': 'cá nhân 💻',
      'work': 'công việc 💼'
    };

    const emoji = categoryEmoji[event.category] || '📅';
    const notificationId = `event-${event.id}`;

    // Lấy icon ngẫu nhiên
    const randomIcon = getRandomIconUrl();

    try {
      await chrome.notifications.create(notificationId, {
        type: 'basic',
        iconUrl: randomIcon, // Icon ngẫu nhiên
        title: `Thông báo ${emoji}!`,
        message: `${event.name}`,
        priority: 2,
        requireInteraction: true // Thông báo sẽ không tự mất & có nút Close
      });

    } catch (error) {
      console.error('Error sending notification:', error);
    }
}