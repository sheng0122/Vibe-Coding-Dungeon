/**
 * Airplane - 廣告飛機系統
 * 從 index.html:3200-3300 提取
 * 定期飛過畫面拉布條宣傳
 */

export class Airplane {
    constructor(game) {
        this.game = game;
        this.x = -100; // 從畫面左側外開始
        this.y = 30; // 固定在上方30像素處

        this.width = 80;
        this.height = 60;
        this.speed = 100; // 飛行速度（像素/秒）

        // 載入圖片
        this.image = new Image();
        this.image.src = 'public/assets/images/items/airplane.png';

        this.active = true;

        // 文字設置
        this.text = "《像素地下城簡報模板熱賣中》";
        this.textOffset = 5; // 文字緊貼飛機後面
    }

    update(deltaTime) {
        if (!this.active) return;

        // 從左向右飛行
        this.x += this.speed * deltaTime;

        // 計算文字的實際寬度（估計文字寬度約為350像素）
        const textWidth = 350;

        // 當文字完全離開右側畫面時，標記為非活動
        if (this.x - this.textOffset - textWidth > this.game.canvas.width) {
            this.active = false;

            // 記錄文字消失的時間，並設定下次出現時間（至少20秒後）
            const currentTime = Date.now() / 1000;
            const nextDelay = Math.random() * 5 + 20; // 20-25秒隨機
            this.game.nextAirplaneTime = currentTime + nextDelay;

            console.log(`飛機文字已完全消失，將在 ${Math.floor(nextDelay)} 秒後再次出現`);
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.save();

        // 繪製跟隨文字（在飛機後面）
        const textX = this.x - this.textOffset;
        const textY = this.y + this.height / 2;

        ctx.fillStyle = '#FFD700';
        ctx.font = '14px "Press Start 2P"';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        // 文字描邊
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(this.text, textX, textY);

        // 填充文字
        ctx.fillText(this.text, textX, textY);

        // 繪製飛機圖片
        if (this.image.complete && this.image.width > 0) {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
        } else {
            // 備用：繪製簡單的飛機形狀
            ctx.fillStyle = '#CCCCCC';
            ctx.fillRect(this.x, this.y + 20, 60, 20);
            ctx.fillRect(this.x + 50, this.y + 10, 30, 10);
            ctx.fillRect(this.x + 20, this.y, 20, 40);
        }

        ctx.restore();
    }
}
