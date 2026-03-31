const Message = require('../schemas/messages');
const mongoose = require('mongoose');

// GET "/:userID" - Lấy toàn bộ message giữa user hiện tại và userID
exports.getMessagesWithUser = async (req, res) => {
    try {
        const currentUserId = "69c2702f02fec8a6dabbc202"; 
        const targetUserId = req.params.userID;

        const messages = await Message.find({
            $or: [
                { from: currentUserId, to: targetUserId },
                { from: targetUserId, to: currentUserId }
            ]
        }).sort({ createdAt: 1 }); // Sắp xếp từ cũ đến mới

        res.status(200).json({ success: true, data: messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST "/" - Gửi tin nhắn mới
exports.sendMessage = async (req, res) => {
    try {
        const currentUserId = "69c2702f02fec8a6dabbc202";
        const { to, text } = req.body;
        
        let msgType = 'text';
        let msgText = text;

        if (req.file) {
            msgType = 'file';
            msgText = req.file.path; // Lưu đường dẫn file
        }

        const newMessage = new Message({
            from: currentUserId,
            to: to,
            messageContent: {
                type: msgType,
                text: msgText
            }
        });

        await newMessage.save();
        res.status(201).json({ success: true, data: newMessage });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET "/" - Lấy message cuối cùng 
exports.getLatestMessages = async (req, res) => {
    try {
        const currentUserId = "69c2702f02fec8a6dabbc202";
        const userObjId = new mongoose.Types.ObjectId(currentUserId);

        const latestMessages = await Message.aggregate([
            {
                $match: {
                    $or: [{ from: userObjId }, { to: userObjId }]
                }
            },
            {
                $sort: { createdAt: -1 } 
            },
            {
                $group: {
                    _id: {
                        $cond: [
                            { $eq: ["$from", userObjId] },
                            "$to",   
                            "$from"  
                        ]
                    },
                    latestMessage: { $first: "$$ROOT" } 
                }
            },
            {
                $replaceRoot: { newRoot: "$latestMessage" }
            },
            {
                $sort: { createdAt: -1 }
            }
        ]);

        res.status(200).json({ success: true, data: latestMessages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};