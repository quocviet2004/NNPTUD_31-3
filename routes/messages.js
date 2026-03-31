const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messages');

// 1. Khai báo multer để xử lý form-data chứa file
const multer = require('multer');
// Cấu hình nơi lưu file tạm 
const upload = multer({ dest: 'uploads/' }); 

// GET "/" - Lấy message cuối cùng của mỗi user
router.get('/', messageController.getLatestMessages);

// GET "/:userID" - Lấy toàn bộ message với 1 user cụ thể
router.get('/:userID', messageController.getMessagesWithUser);

// POST "/" - Gửi message 
router.post('/', upload.single('file'), messageController.sendMessage);

module.exports = router;