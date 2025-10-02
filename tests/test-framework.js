/**
 * 簡易瀏覽器測試框架
 * 專為 HTML5 Canvas 遊戲設計，支援視覺快照測試
 */

class TestFramework {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            total: 0
        };
        this.currentSuite = null;
    }

    /**
     * 定義測試套件
     */
    describe(suiteName, callback) {
        this.currentSuite = suiteName;
        console.group(`📦 ${suiteName}`);
        callback();
        console.groupEnd();
        this.currentSuite = null;
    }

    /**
     * 定義單個測試
     */
    it(testName, callback) {
        this.results.total++;
        const fullName = this.currentSuite ? `${this.currentSuite} > ${testName}` : testName;

        try {
            callback();
            this.results.passed++;
            console.log(`✅ ${testName}`);
            this.logResult(fullName, 'PASS');
        } catch (error) {
            this.results.failed++;
            console.error(`❌ ${testName}`);
            console.error(`   Error: ${error.message}`);
            if (error.stack) {
                console.error(`   Stack: ${error.stack}`);
            }
            this.logResult(fullName, 'FAIL', error.message);
        }
    }

    /**
     * 非同步測試
     */
    async itAsync(testName, callback) {
        this.results.total++;
        const fullName = this.currentSuite ? `${this.currentSuite} > ${testName}` : testName;

        try {
            await callback();
            this.results.passed++;
            console.log(`✅ ${testName}`);
            this.logResult(fullName, 'PASS');
        } catch (error) {
            this.results.failed++;
            console.error(`❌ ${testName}`);
            console.error(`   Error: ${error.message}`);
            this.logResult(fullName, 'FAIL', error.message);
        }
    }

    /**
     * 記錄測試結果到 DOM
     */
    logResult(testName, status, errorMessage = '') {
        const resultsDiv = document.getElementById('test-results');
        if (!resultsDiv) return;

        const resultItem = document.createElement('div');
        resultItem.className = `test-result ${status.toLowerCase()}`;
        resultItem.innerHTML = `
            <span class="status">${status === 'PASS' ? '✅' : '❌'}</span>
            <span class="name">${testName}</span>
            ${errorMessage ? `<div class="error">${errorMessage}</div>` : ''}
        `;
        resultsDiv.appendChild(resultItem);
    }

    /**
     * 顯示測試摘要
     */
    showSummary() {
        const { passed, failed, total } = this.results;
        const passRate = ((passed / total) * 100).toFixed(1);

        console.log('\n' + '='.repeat(50));
        console.log('📊 測試結果摘要');
        console.log('='.repeat(50));
        console.log(`總測試數: ${total}`);
        console.log(`✅ 通過: ${passed} (${passRate}%)`);
        console.log(`❌ 失敗: ${failed}`);
        console.log('='.repeat(50) + '\n');

        // 更新 DOM
        const summaryDiv = document.getElementById('test-summary');
        if (summaryDiv) {
            summaryDiv.innerHTML = `
                <h2>測試摘要</h2>
                <div class="summary-stats">
                    <div class="stat">
                        <span class="label">總計</span>
                        <span class="value">${total}</span>
                    </div>
                    <div class="stat pass">
                        <span class="label">通過</span>
                        <span class="value">${passed}</span>
                    </div>
                    <div class="stat fail">
                        <span class="label">失敗</span>
                        <span class="value">${failed}</span>
                    </div>
                    <div class="stat rate">
                        <span class="label">通過率</span>
                        <span class="value">${passRate}%</span>
                    </div>
                </div>
            `;
        }
    }
}

/**
 * 斷言工具
 */
class Assert {
    static equal(actual, expected, message = '') {
        if (actual !== expected) {
            throw new Error(
                message || `Expected ${expected}, but got ${actual}`
            );
        }
    }

    static notEqual(actual, expected, message = '') {
        if (actual === expected) {
            throw new Error(
                message || `Expected not to equal ${expected}`
            );
        }
    }

    static deepEqual(actual, expected, message = '') {
        const actualJSON = JSON.stringify(actual);
        const expectedJSON = JSON.stringify(expected);
        if (actualJSON !== expectedJSON) {
            throw new Error(
                message || `Objects not equal:\nActual: ${actualJSON}\nExpected: ${expectedJSON}`
            );
        }
    }

    static true(value, message = '') {
        if (value !== true) {
            throw new Error(message || `Expected true, but got ${value}`);
        }
    }

    static false(value, message = '') {
        if (value !== false) {
            throw new Error(message || `Expected false, but got ${value}`);
        }
    }

    static truthy(value, message = '') {
        if (!value) {
            throw new Error(message || `Expected truthy value, but got ${value}`);
        }
    }

    static falsy(value, message = '') {
        if (value) {
            throw new Error(message || `Expected falsy value, but got ${value}`);
        }
    }

    static throws(fn, expectedError, message = '') {
        let didThrow = false;
        try {
            fn();
        } catch (error) {
            didThrow = true;
            if (expectedError && !(error instanceof expectedError)) {
                throw new Error(
                    message || `Expected error of type ${expectedError.name}, but got ${error.constructor.name}`
                );
            }
        }
        if (!didThrow) {
            throw new Error(message || 'Expected function to throw an error');
        }
    }

    static doesNotThrow(fn, message = '') {
        try {
            fn();
        } catch (error) {
            throw new Error(
                message || `Expected function not to throw, but got: ${error.message}`
            );
        }
    }

    static approximately(actual, expected, delta = 0.01, message = '') {
        const diff = Math.abs(actual - expected);
        if (diff > delta) {
            throw new Error(
                message || `Expected ${expected} ± ${delta}, but got ${actual} (diff: ${diff})`
            );
        }
    }

    static greaterThan(actual, expected, message = '') {
        if (actual <= expected) {
            throw new Error(
                message || `Expected ${actual} to be greater than ${expected}`
            );
        }
    }

    static lessThan(actual, expected, message = '') {
        if (actual >= expected) {
            throw new Error(
                message || `Expected ${actual} to be less than ${expected}`
            );
        }
    }

    static isType(value, type, message = '') {
        const actualType = typeof value;
        if (actualType !== type) {
            throw new Error(
                message || `Expected type ${type}, but got ${actualType}`
            );
        }
    }

    static isInstanceOf(value, constructor, message = '') {
        if (!(value instanceof constructor)) {
            throw new Error(
                message || `Expected instance of ${constructor.name}, but got ${value.constructor.name}`
            );
        }
    }

    static arrayContains(array, element, message = '') {
        if (!Array.isArray(array)) {
            throw new Error('First argument must be an array');
        }
        if (!array.includes(element)) {
            throw new Error(
                message || `Array does not contain ${element}`
            );
        }
    }

    static arrayLength(array, expectedLength, message = '') {
        if (!Array.isArray(array)) {
            throw new Error('First argument must be an array');
        }
        if (array.length !== expectedLength) {
            throw new Error(
                message || `Expected array length ${expectedLength}, but got ${array.length}`
            );
        }
    }
}

/**
 * Canvas 測試工具
 */
class CanvasTestUtils {
    /**
     * 建立測試用 Canvas
     */
    static createTestCanvas(width = 800, height = 400) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
    }

    /**
     * 建立 Mock Canvas Context
     */
    static createMockContext() {
        const calls = [];

        const mockContext = {
            // 記錄所有呼叫
            _calls: calls,

            // 繪圖方法
            fillRect: function(x, y, w, h) {
                calls.push({ method: 'fillRect', args: [x, y, w, h] });
            },
            strokeRect: function(x, y, w, h) {
                calls.push({ method: 'strokeRect', args: [x, y, w, h] });
            },
            clearRect: function(x, y, w, h) {
                calls.push({ method: 'clearRect', args: [x, y, w, h] });
            },
            drawImage: function(...args) {
                calls.push({ method: 'drawImage', args: [...args] });
            },

            // 路徑方法
            beginPath: function() {
                calls.push({ method: 'beginPath', args: [] });
            },
            closePath: function() {
                calls.push({ method: 'closePath', args: [] });
            },
            moveTo: function(x, y) {
                calls.push({ method: 'moveTo', args: [x, y] });
            },
            lineTo: function(x, y) {
                calls.push({ method: 'lineTo', args: [x, y] });
            },
            arc: function(x, y, radius, startAngle, endAngle, anticlockwise) {
                calls.push({ method: 'arc', args: [x, y, radius, startAngle, endAngle, anticlockwise] });
            },
            fill: function() {
                calls.push({ method: 'fill', args: [] });
            },
            stroke: function() {
                calls.push({ method: 'stroke', args: [] });
            },

            // 狀態方法
            save: function() {
                calls.push({ method: 'save', args: [] });
            },
            restore: function() {
                calls.push({ method: 'restore', args: [] });
            },

            // 變換方法
            translate: function(x, y) {
                calls.push({ method: 'translate', args: [x, y] });
            },
            rotate: function(angle) {
                calls.push({ method: 'rotate', args: [angle] });
            },
            scale: function(x, y) {
                calls.push({ method: 'scale', args: [x, y] });
            },

            // 屬性
            fillStyle: '#000000',
            strokeStyle: '#000000',
            lineWidth: 1,
            globalAlpha: 1,
            font: '10px sans-serif',
            textAlign: 'start',
            textBaseline: 'alphabetic',
            imageSmoothingEnabled: true,

            // 文字方法
            fillText: function(text, x, y) {
                calls.push({ method: 'fillText', args: [text, x, y] });
            },
            strokeText: function(text, x, y) {
                calls.push({ method: 'strokeText', args: [text, x, y] });
            },

            // 工具方法
            createLinearGradient: function(x0, y0, x1, y1) {
                return {
                    addColorStop: function() {}
                };
            },

            // 清除記錄
            _clearCalls: function() {
                calls.length = 0;
            },

            // 檢查是否呼叫過某方法
            _wasCalled: function(methodName) {
                return calls.some(call => call.method === methodName);
            },

            // 取得某方法的呼叫次數
            _getCallCount: function(methodName) {
                return calls.filter(call => call.method === methodName).length;
            }
        };

        return mockContext;
    }

    /**
     * 捕捉 Canvas 快照
     */
    static captureSnapshot(canvas) {
        return canvas.toDataURL();
    }

    /**
     * 比較兩個 Canvas 快照
     */
    static compareSnapshots(snapshot1, snapshot2) {
        return snapshot1 === snapshot2;
    }

    /**
     * 計算兩個 Canvas 的像素差異
     */
    static calculatePixelDifference(canvas1, canvas2) {
        if (canvas1.width !== canvas2.width || canvas1.height !== canvas2.height) {
            throw new Error('Canvas dimensions must match');
        }

        const ctx1 = canvas1.getContext('2d');
        const ctx2 = canvas2.getContext('2d');

        const data1 = ctx1.getImageData(0, 0, canvas1.width, canvas1.height).data;
        const data2 = ctx2.getImageData(0, 0, canvas2.width, canvas2.height).data;

        let differentPixels = 0;
        for (let i = 0; i < data1.length; i += 4) {
            if (data1[i] !== data2[i] ||
                data1[i+1] !== data2[i+1] ||
                data1[i+2] !== data2[i+2] ||
                data1[i+3] !== data2[i+3]) {
                differentPixels++;
            }
        }

        const totalPixels = canvas1.width * canvas1.height;
        return {
            differentPixels,
            totalPixels,
            percentage: (differentPixels / totalPixels) * 100
        };
    }

    /**
     * 檢查特定顏色是否出現在 Canvas 上
     */
    static hasColor(canvas, r, g, b, tolerance = 5) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            if (Math.abs(data[i] - r) <= tolerance &&
                Math.abs(data[i+1] - g) <= tolerance &&
                Math.abs(data[i+2] - b) <= tolerance) {
                return true;
            }
        }
        return false;
    }

    /**
     * 載入測試用圖片
     */
    static loadTestImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }
}

// 匯出全域變數供測試使用
if (typeof window !== 'undefined') {
    window.TestFramework = TestFramework;
    window.Assert = Assert;
    window.CanvasTestUtils = CanvasTestUtils;
}

// 如果是 Node.js 環境（未來可能需要）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TestFramework, Assert, CanvasTestUtils };
}
