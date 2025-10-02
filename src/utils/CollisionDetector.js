/**
 * CollisionDetector - 碰撞檢測系統
 * 從 index.html GameEngine 提取
 */

export class CollisionDetector {
    /**
     * AABB (Axis-Aligned Bounding Box) 碰撞檢測
     * 從 GameEngine.isColliding (index.html:296-301) 提取
     *
     * @param {Object} a - 物體A {x, y, width, height}
     * @param {Object} b - 物體B {x, y, width, height}
     * @returns {boolean} 是否發生碰撞
     */
    static isColliding(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    /**
     * 點與矩形碰撞檢測
     * 用於滑鼠/觸控點擊判定
     *
     * @param {number} px - 點的 X 座標
     * @param {number} py - 點的 Y 座標
     * @param {Object} rect - 矩形 {x, y, width, height}
     * @returns {boolean} 點是否在矩形內
     */
    static pointInRect(px, py, rect) {
        return px >= rect.x &&
               px <= rect.x + rect.width &&
               py >= rect.y &&
               py <= rect.y + rect.height;
    }

    /**
     * 圓形碰撞檢測
     * 用於投射物與角色的碰撞
     *
     * @param {Object} a - 圓形A {x, y, radius}
     * @param {Object} b - 圓形B {x, y, radius}
     * @returns {boolean} 是否發生碰撞
     */
    static circleCollision(a, b) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < a.radius + b.radius;
    }

    /**
     * 圓形與矩形碰撞檢測
     * 用於粒子與實體的碰撞
     *
     * @param {Object} circle - 圓形 {x, y, radius}
     * @param {Object} rect - 矩形 {x, y, width, height}
     * @returns {boolean} 是否發生碰撞
     */
    static circleRectCollision(circle, rect) {
        // 找到矩形上最接近圓心的點
        const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

        // 計算距離
        const dx = circle.x - closestX;
        const dy = circle.y - closestY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        return distance < circle.radius;
    }

    /**
     * 計算兩個矩形的重疊面積
     * 用於判定碰撞強度
     *
     * @param {Object} a - 矩形A {x, y, width, height}
     * @param {Object} b - 矩形B {x, y, width, height}
     * @returns {number} 重疊面積（平方像素）
     */
    static getOverlapArea(a, b) {
        const xOverlap = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
        const yOverlap = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
        return xOverlap * yOverlap;
    }

    /**
     * 獲取碰撞的方向
     * 用於擊退效果
     *
     * @param {Object} a - 物體A {x, y, width, height}
     * @param {Object} b - 物體B {x, y, width, height}
     * @returns {Object} {x: -1|0|1, y: -1|0|1} 碰撞方向
     */
    static getCollisionDirection(a, b) {
        const aCenterX = a.x + a.width / 2;
        const aCenterY = a.y + a.height / 2;
        const bCenterX = b.x + b.width / 2;
        const bCenterY = b.y + b.height / 2;

        const dx = bCenterX - aCenterX;
        const dy = bCenterY - aCenterY;

        return {
            x: dx === 0 ? 0 : dx / Math.abs(dx),
            y: dy === 0 ? 0 : dy / Math.abs(dy)
        };
    }

    /**
     * 獲取兩點之間的距離
     * 用於 AI 決策
     *
     * @param {Object} a - 點A {x, y}
     * @param {Object} b - 點B {x, y}
     * @returns {number} 距離
     */
    static getDistance(a, b) {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
     * 檢查實體是否在畫面內
     * 用於剔除畫面外的物體
     *
     * @param {Object} entity - 實體 {x, y, width, height}
     * @param {number} canvasWidth - 畫布寬度
     * @param {number} canvasHeight - 畫布高度
     * @returns {boolean} 是否在畫面內
     */
    static isOnScreen(entity, canvasWidth, canvasHeight) {
        return entity.x + entity.width > 0 &&
               entity.x < canvasWidth &&
               entity.y + entity.height > 0 &&
               entity.y < canvasHeight;
    }

    /**
     * 檢查實體是否在角落
     * 用於 Boss AI 角落逃脫機制
     * 從 MimicBoss.detectCornerStuck (index.html:~3700) 提取
     *
     * @param {Object} entity - 實體 {x, y, width, height}
     * @param {number} canvasWidth - 畫布寬度
     * @param {number} margin - 角落判定邊距（預設 100）
     * @returns {boolean} 是否卡在角落
     */
    static isInCorner(entity, canvasWidth, margin = 100) {
        const leftCorner = entity.x < margin;
        const rightCorner = entity.x + entity.width > canvasWidth - margin;
        return leftCorner || rightCorner;
    }
}
