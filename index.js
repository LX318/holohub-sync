const express = require('express');
const app = express();
app.use(express.json());

// 存储所有玩家数据的内存对象
let players = {};

// 接口：更新位置
app.post('/update', (req, res) => {
    const { name, cf, visible, jobId } = req.body;
    if (!name) return res.status(400).send("Missing Name");
    
    // 存入数据，并记录最后活跃时间
    players[name] = {
        cf: cf,
        visible: visible,
        jobId: jobId,
        lastSeen: Date.now()
    };
    res.send({ status: "ok" });
});

// 接口：获取同房间的所有玩家位置
app.get('/players/:jobId', (req, res) => {
    const { jobId } = req.params;
    const now = Date.now();
    let roomPlayers = {};

    for (let name in players) {
        // 自动清理：如果玩家超过 10 秒没更新，视为下线，直接删除
        if (now - players[name].lastSeen > 10000) {
            delete players[name];
            continue;
        }
        // 只筛选出处于同一个 JobId（游戏房间）的玩家
        if (players[name].jobId === jobId) {
            roomPlayers[name] = players[name];
        }
    }
    res.json(roomPlayers);
});

// 绑定端口（Render 会自动分配端口）
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`HoloHub Backend Live on ${PORT}`));
