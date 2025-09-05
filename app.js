class FlashlightApp {
    constructor() {
        this.isFlashlightOn = false;
        this.stream = null;
        this.deferredPrompt = null;
        
        this.init();
    }
    
    async init() {
        console.log('🔦 手電筒應用程式初始化中...');
        this.setupEventListeners();
        this.setupPWA();
        await this.checkPermissions();
        this.updateUI();
        
        // 顯示調試按鈕
        const debugButton = document.getElementById('debugButton');
        if (debugButton) {
            debugButton.style.display = 'inline-block';
        }
        
        console.log('✅ 手電筒應用程式初始化完成');
    }
    
    setupEventListeners() {
        const flashlightButton = document.getElementById('flashlightButton');
        const installButton = document.getElementById('installButton');
        
        flashlightButton.addEventListener('click', () => this.toggleFlashlight());
        flashlightButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.toggleFlashlight();
        });
        
        if (installButton) {
            installButton.addEventListener('click', () => this.installPWA());
        }
        
        // 調試按鈕
        const debugButton = document.getElementById('debugButton');
        if (debugButton) {
            debugButton.addEventListener('click', () => this.showDebugInfo());
        }
        
        // 快速測試按鈕
        const testButton = document.getElementById('testButton');
        if (testButton) {
            testButton.addEventListener('click', () => this.quickTest());
        }
        
        // 重置權限按鈕
        const resetButton = document.getElementById('resetButton');
        if (resetButton) {
            resetButton.addEventListener('click', () => this.resetPermissions());
        }
        
        // PWA測試按鈕
        const pwaTestButton = document.getElementById('pwaTestButton');
        if (pwaTestButton) {
            pwaTestButton.addEventListener('click', () => this.testPWAFeatures());
        }
        
        // 防止頁面縮放
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
        
        // 防止雙擊縮放
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }
    
    setupPWA() {
        console.log('🔧 設置PWA功能...');
        
        // 檢查PWA支援
        this.checkPWASupport();
        
        // 監聽 beforeinstallprompt 事件
        window.addEventListener('beforeinstallprompt', (e) => {
            console.log('📱 PWA安裝提示已觸發');
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });
        
        // 監聽 appinstalled 事件
        window.addEventListener('appinstalled', () => {
            console.log('✅ PWA已安裝');
            this.hideInstallButton();
            this.showMessage('應用程式已成功安裝！', 'success');
        });
        
        // 檢查是否已經安裝
        this.checkIfInstalled();
        
        // 註冊 Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/torchlight/sw.js')
                .then(registration => {
                    console.log('Service Worker 註冊成功:', registration);
                })
                .catch(error => {
                    console.log('Service Worker 註冊失敗:', error);
                });
        }
    }
    
    checkPWASupport() {
        console.log('🔍 檢查PWA支援...');
        
        const isSupported = 'serviceWorker' in navigator && 
                           'PushManager' in window && 
                           window.matchMedia('(display-mode: standalone)').matches === false;
        
        console.log('PWA支援狀態:', isSupported);
        
        if (!isSupported) {
            console.log('⚠️ PWA功能不完整支援');
            this.showPWANotSupportedMessage();
        }
    }
    
    checkIfInstalled() {
        // 檢查是否已經以PWA模式運行
        if (window.matchMedia('(display-mode: standalone)').matches) {
            console.log('✅ 應用程式已安裝並以PWA模式運行');
            this.hideInstallButton();
            return;
        }
        
        // 檢查是否在iOS Safari中
        if (this.isIOS() && this.isInStandaloneMode()) {
            console.log('✅ iOS PWA模式已啟用');
            this.hideInstallButton();
            return;
        }
        
        // 如果支援PWA但沒有安裝提示，顯示手動安裝說明
        setTimeout(() => {
            if (!this.deferredPrompt && !this.isInstalled()) {
                this.showManualInstallInstructions();
            }
        }, 3000);
    }
    
    isIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent);
    }
    
    isInStandaloneMode() {
        return window.navigator.standalone === true;
    }
    
    isInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches || 
               (this.isIOS() && this.isInStandaloneMode());
    }
    
    showPWANotSupportedMessage() {
        const statusText = document.getElementById('statusText');
        if (statusText) {
            statusText.textContent = 'PWA功能不完整支援，但仍可使用手電筒功能';
        }
    }
    
    showManualInstallInstructions() {
        console.log('📱 顯示手動安裝說明');
        
        const installInstructions = document.createElement('div');
        installInstructions.id = 'installInstructions';
        installInstructions.style.cssText = `
            background: #e3f2fd;
            border: 1px solid #2196f3;
            border-radius: 8px;
            padding: 15px;
            margin: 10px 0;
            color: #1976d2;
        `;
        
        let instructions = '';
        
        if (this.isIOS()) {
            instructions = `
                <h4 style="margin: 0 0 10px 0;">📱 iOS安裝方法：</h4>
                <p style="margin: 5px 0;">1. 點擊Safari底部的分享按鈕</p>
                <p style="margin: 5px 0;">2. 選擇「加入主畫面」</p>
                <p style="margin: 5px 0;">3. 點擊「加入」完成安裝</p>
            `;
        } else {
            instructions = `
                <h4 style="margin: 0 0 10px 0;">📱 Android安裝方法：</h4>
                <p style="margin: 5px 0;">1. 點擊Chrome瀏覽器選單（三個點）</p>
                <p style="margin: 5px 0;">2. 選擇「安裝應用程式」或「加入主畫面」</p>
                <p style="margin: 5px 0;">3. 確認安裝</p>
            `;
        }
        
        installInstructions.innerHTML = instructions;
        
        const statusContainer = document.querySelector('.status-container');
        if (statusContainer && !document.getElementById('installInstructions')) {
            statusContainer.appendChild(installInstructions);
        }
    }
    
    async checkPermissions() {
        const statusText = document.getElementById('statusText');
        const permissionStatus = document.getElementById('permissionStatus');
        
        try {
            // 檢查是否支援 MediaDevices API
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                statusText.textContent = '您的設備不支援手電筒功能';
                permissionStatus.textContent = '不支援';
                return;
            }
            
            console.log('🔍 檢查相機權限...');
            
            // 檢查相機權限
            let permission;
            try {
                permission = await navigator.permissions.query({ name: 'camera' });
            } catch (permError) {
                console.log('無法查詢權限，嘗試直接測試:', permError);
                // 如果無法查詢權限，直接嘗試獲取相機
                this.testCameraAccess();
                return;
            }
            
            console.log('📷 相機權限狀態:', permission.state);
            
            switch (permission.state) {
                case 'granted':
                    statusText.textContent = '手電筒功能已啟用';
                    permissionStatus.textContent = '權限已授予';
                    
                    // 檢查設備能力
                    this.checkDeviceCapabilities();
                    break;
                case 'denied':
                    statusText.textContent = '相機權限被拒絕，請允許權限';
                    permissionStatus.textContent = '權限被拒絕';
                    this.showPermissionHelp();
                    this.showResetButton();
                    break;
                case 'prompt':
                    statusText.textContent = '點擊按鈕時會請求相機權限';
                    permissionStatus.textContent = '等待授權';
                    break;
            }
            
            // 監聽權限變化
            permission.addEventListener('change', () => {
                console.log('📷 權限狀態變化:', permission.state);
                this.checkPermissions();
            });
            
        } catch (error) {
            console.error('檢查權限時發生錯誤:', error);
            statusText.textContent = '無法檢查權限狀態';
            permissionStatus.textContent = '檢查失敗';
            this.testCameraAccess();
        }
    }
    
    async testCameraAccess() {
        console.log('🧪 測試相機訪問...');
        try {
            // 嘗試獲取相機權限
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            console.log('✅ 相機訪問成功');
            stream.getTracks().forEach(track => track.stop());
            
            const statusText = document.getElementById('statusText');
            const permissionStatus = document.getElementById('permissionStatus');
            statusText.textContent = '相機權限已獲取';
            permissionStatus.textContent = '權限正常';
            
            this.checkDeviceCapabilities();
            
        } catch (error) {
            console.log('❌ 相機訪問失敗:', error);
            this.handleCameraError(error);
        }
    }
    
    handleCameraError(error) {
        const statusText = document.getElementById('statusText');
        const permissionStatus = document.getElementById('permissionStatus');
        
        if (error.name === 'NotAllowedError') {
            statusText.textContent = '相機權限被拒絕';
            permissionStatus.textContent = '權限被拒絕';
            this.showPermissionHelp();
            this.showResetButton();
        } else if (error.name === 'NotFoundError') {
            statusText.textContent = '找不到攝像頭設備';
            permissionStatus.textContent = '無攝像頭';
        } else if (error.name === 'NotSupportedError') {
            statusText.textContent = '不支援相機功能';
            permissionStatus.textContent = '不支援';
        } else {
            statusText.textContent = '相機訪問失敗';
            permissionStatus.textContent = '訪問失敗';
        }
    }
    
    showPermissionHelp() {
        const helpMessage = `
            <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 10px 0; color: #856404;">
                <h4 style="margin: 0 0 10px 0;">📷 如何允許相機權限：</h4>
                <p style="margin: 5px 0;"><strong>Chrome/Edge:</strong> 點擊地址欄左側的鎖頭圖標 → 相機 → 允許</p>
                <p style="margin: 5px 0;"><strong>Firefox:</strong> 點擊地址欄左側的盾牌圖標 → 權限 → 相機 → 允許</p>
                <p style="margin: 5px 0;"><strong>Safari:</strong> Safari → 偏好設定 → 網站 → 相機 → 允許</p>
                <p style="margin: 5px 0;"><strong>手機:</strong> 在瀏覽器設定中允許相機權限</p>
            </div>
        `;
        
        // 將幫助信息添加到頁面
        const statusContainer = document.querySelector('.status-container');
        if (statusContainer && !document.getElementById('permissionHelp')) {
            const helpDiv = document.createElement('div');
            helpDiv.id = 'permissionHelp';
            helpDiv.innerHTML = helpMessage;
            statusContainer.appendChild(helpDiv);
        }
    }
    
    showResetButton() {
        const resetButton = document.getElementById('resetButton');
        if (resetButton) {
            resetButton.style.display = 'inline-block';
        }
    }
    
    async checkDeviceCapabilities() {
        try {
            console.log('檢查設備能力...');
            
            // 獲取所有媒體設備
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            console.log('找到的視頻設備:', videoDevices);
            
            // 檢查每個視頻設備的能力
            for (const device of videoDevices) {
                console.log(`檢查設備: ${device.label}`);
                
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            deviceId: { exact: device.deviceId }
                        }
                    });
                    
                    const videoTrack = stream.getVideoTracks()[0];
                    const capabilities = videoTrack.getCapabilities();
                    const settings = videoTrack.getSettings();
                    
                    console.log(`設備 ${device.label} 的能力:`, capabilities);
                    console.log(`設備 ${device.label} 的設置:`, settings);
                    
                    // 停止這個測試流
                    stream.getTracks().forEach(track => track.stop());
                    
                    if (capabilities.torch) {
                        console.log(`設備 ${device.label} 支援手電筒功能`);
                        this.showMessage(`找到支援手電筒的設備: ${device.label}`, 'success');
                        
                        // 顯示調試按鈕
                        const debugButton = document.getElementById('debugButton');
                        if (debugButton) {
                            debugButton.style.display = 'inline-block';
                        }
                    }
                    
                } catch (error) {
                    console.log(`無法測試設備 ${device.label}:`, error);
                }
            }
            
        } catch (error) {
            console.error('檢查設備能力時發生錯誤:', error);
        }
    }
    
    async showDebugInfo() {
        try {
            let debugInfo = '=== 設備調試信息 ===\n\n';
            
            // 瀏覽器信息
            debugInfo += `瀏覽器: ${navigator.userAgent}\n`;
            debugInfo += `平台: ${navigator.platform}\n`;
            debugInfo += `語言: ${navigator.language}\n\n`;
            
            // 媒體設備支持
            debugInfo += `MediaDevices API: ${!!navigator.mediaDevices}\n`;
            debugInfo += `getUserMedia: ${!!navigator.mediaDevices?.getUserMedia}\n`;
            debugInfo += `enumerateDevices: ${!!navigator.mediaDevices?.enumerateDevices}\n\n`;
            
            // 獲取設備列表
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            debugInfo += `找到 ${videoDevices.length} 個視頻設備:\n`;
            videoDevices.forEach((device, index) => {
                debugInfo += `${index + 1}. ${device.label || '未知設備'}\n`;
            });
            
            debugInfo += '\n=== 詳細設備能力 ===\n';
            
            // 檢查每個設備的能力
            for (const device of videoDevices) {
                debugInfo += `\n設備: ${device.label || '未知設備'}\n`;
                
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: {
                            deviceId: { exact: device.deviceId }
                        }
                    });
                    
                    const videoTrack = stream.getVideoTracks()[0];
                    const capabilities = videoTrack.getCapabilities();
                    const settings = videoTrack.getSettings();
                    
                    debugInfo += `- 支援手電筒: ${!!capabilities.torch}\n`;
                    debugInfo += `- 當前手電筒狀態: ${settings.torch || '未知'}\n`;
                    debugInfo += `- 支援的解析度: ${capabilities.width?.max || '未知'}x${capabilities.height?.max || '未知'}\n`;
                    
                    // 停止測試流
                    stream.getTracks().forEach(track => track.stop());
                    
                } catch (error) {
                    debugInfo += `- 測試失敗: ${error.message}\n`;
                }
            }
            
            // 顯示調試信息
            this.showDebugModal(debugInfo);
            
        } catch (error) {
            console.error('獲取調試信息失敗:', error);
            this.showMessage('獲取調試信息失敗', 'error');
        }
    }
    
    showDebugModal(content) {
        // 創建調試模態框
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.8);
            z-index: 10001;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            border-radius: 10px;
            padding: 20px;
            max-width: 90vw;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        `;
        
        const closeButton = document.createElement('button');
        closeButton.textContent = '關閉';
        closeButton.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background: #f44336;
            color: white;
            border: none;
            padding: 5px 10px;
            border-radius: 5px;
            cursor: pointer;
        `;
        
        const pre = document.createElement('pre');
        pre.style.cssText = `
            font-family: monospace;
            font-size: 12px;
            white-space: pre-wrap;
            word-wrap: break-word;
            margin-top: 30px;
        `;
        pre.textContent = content;
        
        closeButton.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modalContent.appendChild(closeButton);
        modalContent.appendChild(pre);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 點擊背景關閉
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
    
    async resetPermissions() {
        console.log('🔄 重置權限...');
        this.showMessage('正在重置權限，請稍候...', 'info');
        
        try {
            // 停止現有的相機流
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
            
            // 重置UI狀態
            this.isFlashlightOn = false;
            this.updateUI();
            
            // 清除權限幫助信息
            const helpDiv = document.getElementById('permissionHelp');
            if (helpDiv) {
                helpDiv.remove();
            }
            
            // 重新檢查權限
            await this.checkPermissions();
            
            this.showMessage('權限已重置，請重新授權相機權限', 'success');
            
            // 隱藏重置按鈕
            const resetButton = document.getElementById('resetButton');
            if (resetButton) {
                resetButton.style.display = 'none';
            }
            
        } catch (error) {
            console.error('重置權限失敗:', error);
            this.showMessage('重置權限失敗', 'error');
        }
    }
    
    async testPWAFeatures() {
        console.log('🧪 開始PWA功能測試...');
        this.showMessage('正在測試PWA功能...', 'info');
        
        let testResults = '=== PWA功能測試報告 ===\n\n';
        
        try {
            // 測試1: Service Worker支援
            const swSupported = 'serviceWorker' in navigator;
            testResults += `Service Worker支援: ${swSupported ? '✅' : '❌'}\n`;
            
            // 測試2: Manifest支援
            const manifestSupported = 'serviceWorker' in navigator;
            testResults += `Manifest支援: ${manifestSupported ? '✅' : '❌'}\n`;
            
            // 測試3: 安裝提示支援
            const installPromptSupported = !!this.deferredPrompt;
            testResults += `安裝提示支援: ${installPromptSupported ? '✅' : '❌'}\n`;
            
            // 測試4: 是否已安裝
            const isInstalled = this.isInstalled();
            testResults += `已安裝狀態: ${isInstalled ? '✅' : '❌'}\n`;
            
            // 測試5: 顯示模式
            const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
            testResults += `獨立模式: ${isStandalone ? '✅' : '❌'}\n`;
            
            // 測試6: iOS特殊檢查
            if (this.isIOS()) {
                const isIOSStandalone = this.isInStandaloneMode();
                testResults += `iOS獨立模式: ${isIOSStandalone ? '✅' : '❌'}\n`;
            }
            
            // 測試7: HTTPS檢查
            const isHTTPS = location.protocol === 'https:' || location.hostname === 'localhost';
            testResults += `HTTPS環境: ${isHTTPS ? '✅' : '❌'}\n`;
            
            testResults += '\n=== 建議操作 ===\n';
            
            if (!installPromptSupported && !isInstalled) {
                testResults += '• 嘗試手動安裝方法\n';
                this.showManualInstallInstructions();
            }
            
            if (!isHTTPS) {
                testResults += '• 使用HTTPS環境以獲得完整PWA功能\n';
            }
            
            if (isInstalled) {
                testResults += '• PWA已安裝，功能正常\n';
            }
            
            // 顯示測試結果
            this.showPWATestModal(testResults);
            
        } catch (error) {
            console.error('PWA測試失敗:', error);
            this.showMessage('PWA測試失敗', 'error');
        }
    }
    
    showPWATestModal(content) {
        // 創建PWA測試模態框
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.8);
            z-index: 10001;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            border-radius: 10px;
            padding: 20px;
            max-width: 90vw;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        `;
        
        const closeButton = document.createElement('button');
        closeButton.textContent = '關閉';
        closeButton.style.cssText = `
            position: absolute;
            top: 10px;
            right: 10px;
            background: #f44336;
            color: white;
            border: none;
            padding: 5px 10px;
            border-radius: 5px;
            cursor: pointer;
        `;
        
        const pre = document.createElement('pre');
        pre.style.cssText = `
            font-family: monospace;
            font-size: 12px;
            white-space: pre-wrap;
            word-wrap: break-word;
            margin-top: 30px;
        `;
        pre.textContent = content;
        
        closeButton.addEventListener('click', () => {
            document.body.removeChild(modal);
        });
        
        modalContent.appendChild(closeButton);
        modalContent.appendChild(pre);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 點擊背景關閉
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
    
    async quickTest() {
        console.log('🧪 開始快速測試...');
        this.showMessage('正在進行快速測試...', 'info');
        
        try {
            // 測試1: 檢查基本API支援
            if (!navigator.mediaDevices) {
                this.showMessage('❌ 不支援 MediaDevices API', 'error');
                return;
            }
            
            if (!navigator.mediaDevices.getUserMedia) {
                this.showMessage('❌ 不支援 getUserMedia', 'error');
                return;
            }
            
            console.log('✅ 基本API支援正常');
            
            // 測試2: 檢查設備列表
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = devices.filter(device => device.kind === 'videoinput');
            
            console.log(`📹 找到 ${videoDevices.length} 個視頻設備`);
            
            if (videoDevices.length === 0) {
                this.showMessage('❌ 沒有找到攝像頭設備', 'error');
                return;
            }
            
            // 測試3: 嘗試獲取相機權限
            this.showMessage('正在請求相機權限...', 'info');
            
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' }
            });
            
            console.log('✅ 相機權限獲取成功');
            
            const videoTrack = stream.getVideoTracks()[0];
            const capabilities = videoTrack.getCapabilities();
            
            console.log('🔍 設備能力:', capabilities);
            
            // 測試4: 檢查手電筒支援
            if (capabilities.torch) {
                console.log('✅ 設備支援手電筒功能');
                this.showMessage('✅ 設備支援手電筒！可以正常使用', 'success');
                
                // 測試5: 嘗試開啟手電筒
                try {
                    await videoTrack.applyConstraints({ torch: true });
                    console.log('✅ 手電筒測試開啟成功');
                    
                    // 立即關閉
                    setTimeout(async () => {
                        await videoTrack.applyConstraints({ torch: false });
                        stream.getTracks().forEach(track => track.stop());
                        console.log('✅ 手電筒測試關閉成功');
                        this.showMessage('🎉 手電筒功能測試完全正常！', 'success');
                    }, 1000);
                    
                } catch (torchError) {
                    console.log('❌ 手電筒控制失敗:', torchError);
                    stream.getTracks().forEach(track => track.stop());
                    this.showMessage('⚠️ 設備支援手電筒但控制失敗，將使用螢幕模式', 'warning');
                }
                
            } else {
                console.log('❌ 設備不支援手電筒功能');
                stream.getTracks().forEach(track => track.stop());
                this.showMessage('❌ 設備不支援手電筒功能，將使用螢幕模式', 'warning');
            }
            
        } catch (error) {
            console.error('❌ 快速測試失敗:', error);
            
            let errorMsg = '測試失敗';
            if (error.name === 'NotAllowedError') {
                errorMsg = '相機權限被拒絕';
            } else if (error.name === 'NotFoundError') {
                errorMsg = '找不到攝像頭';
            } else if (error.name === 'NotSupportedError') {
                errorMsg = '不支援此功能';
            }
            
            this.showMessage(`❌ ${errorMsg}: ${error.message}`, 'error');
        }
    }
    
    async toggleFlashlight() {
        try {
            if (this.isFlashlightOn) {
                await this.turnOffFlashlight();
            } else {
                await this.turnOnFlashlight();
            }
        } catch (error) {
            console.error('切換手電筒時發生錯誤:', error);
            
            // 提供更詳細的錯誤信息
            let errorMessage = '無法控制手電筒';
            let errorType = 'error';
            
            if (error.name === 'NotAllowedError') {
                errorMessage = '相機權限被拒絕，請允許相機權限';
                errorType = 'warning';
            } else if (error.name === 'NotFoundError') {
                errorMessage = '找不到攝像頭設備';
                errorType = 'error';
            } else if (error.name === 'NotSupportedError') {
                errorMessage = '您的設備不支援手電筒功能';
                errorType = 'info';
            } else if (error.name === 'OverconstrainedError') {
                errorMessage = '相機約束無法滿足';
                errorType = 'warning';
            } else if (error.message.includes('權限')) {
                errorMessage = '權限問題，請檢查瀏覽器設定';
                errorType = 'warning';
            }
            
            this.showMessage(errorMessage + '，點擊「快速測試」進行診斷', errorType);
            
            // 顯示調試按鈕
            const debugButton = document.getElementById('debugButton');
            if (debugButton) {
                debugButton.style.display = 'inline-block';
            }
        }
    }
    
    async turnOnFlashlight() {
        try {
            console.log('🔦 開始開啟手電筒...');
            
            // 首先檢查基本支援
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('瀏覽器不支援 MediaDevices API');
            }
            
            console.log('✅ MediaDevices API 支援正常');
            
            // 獲取相機權限 - 使用更簡單的配置
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment'
                }
            });
            
            console.log('✅ 相機權限已獲取');
            console.log('📹 視頻軌道數量:', this.stream.getVideoTracks().length);
            
            // 獲取視頻軌道
            const videoTrack = this.stream.getVideoTracks()[0];
            
            if (!videoTrack) {
                throw new Error('無法獲取視頻軌道');
            }
            
            console.log('📹 視頻軌道:', videoTrack.label);
            
            // 檢查設備能力
            const capabilities = videoTrack.getCapabilities();
            console.log('🔍 設備能力:', capabilities);
            
            // 檢查是否支援手電筒
            if (!capabilities || !capabilities.torch) {
                console.log('❌ 設備不支援手電筒控制');
                this.showMessage('您的設備不支援手電筒功能，使用螢幕手電筒模式', 'info');
                this.showFullscreenLight();
                return;
            }
            
            console.log('✅ 設備支援手電筒功能');
            
            // 嘗試開啟手電筒
            let torchEnabled = false;
            
            try {
                // 方法1: 直接使用 torch 約束
                await videoTrack.applyConstraints({ torch: true });
                console.log('✅ 方法1成功: 直接 torch 約束');
                torchEnabled = true;
            } catch (error1) {
                console.log('❌ 方法1失敗:', error1.message);
                
                try {
                    // 方法2: 使用 advanced 約束
                    await videoTrack.applyConstraints({
                        advanced: [{ torch: true }]
                    });
                    console.log('✅ 方法2成功: advanced 約束');
                    torchEnabled = true;
                } catch (error2) {
                    console.log('❌ 方法2失敗:', error2.message);
                    
                    try {
                        // 方法3: 重新獲取流並嘗試
                        this.stream.getTracks().forEach(track => track.stop());
                        
                        this.stream = await navigator.mediaDevices.getUserMedia({
                            video: {
                                facingMode: 'environment',
                                torch: true
                            }
                        });
                        
                        const newTrack = this.stream.getVideoTracks()[0];
                        await newTrack.applyConstraints({ torch: true });
                        console.log('✅ 方法3成功: 重新獲取流');
                        torchEnabled = true;
                    } catch (error3) {
                        console.log('❌ 方法3失敗:', error3.message);
                        throw new Error('所有手電筒開啟方法都失敗');
                    }
                }
            }
            
            if (torchEnabled) {
                // 驗證手電筒狀態
                setTimeout(() => {
                    const settings = videoTrack.getSettings();
                    console.log('🔍 手電筒設置:', settings);
                    
                    if (settings.torch === true) {
                        console.log('✅ 手電筒已成功開啟');
                        this.showMessage('手電筒已開啟', 'success');
                    } else {
                        console.log('⚠️ 手電筒狀態未知，但已嘗試開啟');
                        this.showMessage('手電筒已嘗試開啟', 'info');
                    }
                }, 500);
                
                this.isFlashlightOn = true;
                this.updateUI();
            }
            
        } catch (error) {
            console.error('❌ 開啟手電筒失敗:', error);
            
            // 清理資源
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
            
            // 顯示錯誤信息並使用備用方案
            let errorMessage = '無法開啟手電筒';
            
            if (error.name === 'NotSupportedError') {
                errorMessage = '您的設備不支援手電筒功能';
            } else if (error.name === 'NotAllowedError') {
                errorMessage = '相機權限被拒絕，請允許相機權限';
            } else if (error.name === 'NotFoundError') {
                errorMessage = '找不到後置攝像頭';
            } else if (error.name === 'OverconstrainedError') {
                errorMessage = '相機約束無法滿足';
            } else if (error.message.includes('不支援手電筒控制')) {
                errorMessage = '設備不支援手電筒控制';
            }
            
            this.showMessage(errorMessage + '，使用螢幕手電筒模式', 'warning');
            this.showFullscreenLight();
        }
    }
    
    async turnOffFlashlight() {
        try {
            console.log('開始關閉手電筒...');
            
            if (this.stream) {
                const videoTrack = this.stream.getVideoTracks()[0];
                
                if (videoTrack) {
                    // 嘗試多種方式關閉手電筒
                    try {
                        // 方法1: 使用 advanced 約束
                        await videoTrack.applyConstraints({
                            advanced: [{ torch: false }]
                        });
                        console.log('手電筒關閉方法1成功');
                    } catch (error1) {
                        console.log('手電筒關閉方法1失敗:', error1);
                        
                        try {
                            // 方法2: 使用 torch 約束
                            await videoTrack.applyConstraints({
                                torch: false
                            });
                            console.log('手電筒關閉方法2成功');
                        } catch (error2) {
                            console.log('手電筒關閉方法2失敗:', error2);
                        }
                    }
                }
                
                // 停止所有軌道
                this.stream.getTracks().forEach(track => {
                    console.log('停止軌道:', track.label);
                    track.stop();
                });
                this.stream = null;
            }
            
            // 移除螢幕手電筒覆蓋層（如果存在）
            const lightOverlay = document.getElementById('lightOverlay');
            if (lightOverlay) {
                document.body.removeChild(lightOverlay);
            }
            
            this.isFlashlightOn = false;
            this.updateUI();
            this.showMessage('手電筒已關閉', 'info');
            
        } catch (error) {
            console.error('關閉手電筒失敗:', error);
            this.isFlashlightOn = false;
            this.updateUI();
            
            // 強制移除螢幕覆蓋層
            const lightOverlay = document.getElementById('lightOverlay');
            if (lightOverlay) {
                document.body.removeChild(lightOverlay);
            }
        }
    }
    
    showFullscreenLight() {
        console.log('🔦 啟動螢幕手電筒模式');
        
        // 移除現有的覆蓋層（如果存在）
        const existingOverlay = document.getElementById('lightOverlay');
        if (existingOverlay) {
            document.body.removeChild(existingOverlay);
        }
        
        // 創建全螢幕白色覆蓋層作為手電筒替代
        const lightOverlay = document.createElement('div');
        lightOverlay.id = 'lightOverlay';
        lightOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: linear-gradient(135deg, #ffffff 0%, #f8f8f8 100%);
            z-index: 9999;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            cursor: pointer;
            user-select: none;
            -webkit-tap-highlight-color: transparent;
        `;
        
        // 創建內容容器
        const content = document.createElement('div');
        content.style.cssText = `
            text-align: center;
            color: #333;
        `;
        
        // 手電筒圖標
        const icon = document.createElement('div');
        icon.style.cssText = `
            font-size: 4rem;
            margin-bottom: 20px;
            animation: pulse 2s infinite;
        `;
        icon.textContent = '🔦';
        
        // 標題
        const title = document.createElement('div');
        title.style.cssText = `
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 10px;
        `;
        title.textContent = '螢幕手電筒';
        
        // 說明文字
        const subtitle = document.createElement('div');
        subtitle.style.cssText = `
            font-size: 1rem;
            color: #666;
            margin-bottom: 30px;
        `;
        subtitle.textContent = '點擊任意位置關閉';
        
        // 關閉按鈕
        const closeButton = document.createElement('button');
        closeButton.style.cssText = `
            background: #333;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 25px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
        `;
        closeButton.textContent = '關閉手電筒';
        
        // 添加動畫樣式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(style);
        
        // 組裝內容
        content.appendChild(icon);
        content.appendChild(title);
        content.appendChild(subtitle);
        content.appendChild(closeButton);
        lightOverlay.appendChild(content);
        
        // 事件處理
        const closeFlashlight = () => {
            console.log('🔦 關閉螢幕手電筒');
            document.body.removeChild(lightOverlay);
            this.isFlashlightOn = false;
            this.updateUI();
            this.showMessage('手電筒已關閉', 'info');
        };
        
        lightOverlay.addEventListener('click', closeFlashlight);
        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            closeFlashlight();
        });
        
        // 防止頁面滾動
        lightOverlay.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });
        
        document.body.appendChild(lightOverlay);
        this.isFlashlightOn = true;
        this.updateUI();
        
        console.log('✅ 螢幕手電筒已啟動');
    }
    
    updateUI() {
        const flashlightButton = document.getElementById('flashlightButton');
        const flashlightIcon = document.getElementById('flashlightIcon');
        const buttonText = document.getElementById('buttonText');
        
        if (this.isFlashlightOn) {
            flashlightButton.classList.add('active');
            flashlightIcon.textContent = '🔦';
            buttonText.textContent = '點擊關閉手電筒';
        } else {
            flashlightButton.classList.remove('active');
            flashlightIcon.textContent = '💡';
            buttonText.textContent = '點擊開啟手電筒';
        }
    }
    
    showInstallButton() {
        console.log('📱 顯示安裝按鈕');
        const installButton = document.getElementById('installButton');
        if (installButton) {
            installButton.style.display = 'inline-block';
            installButton.textContent = '📱 安裝應用程式';
        }
        
        // 隱藏手動安裝說明
        const installInstructions = document.getElementById('installInstructions');
        if (installInstructions) {
            installInstructions.remove();
        }
    }
    
    hideInstallButton() {
        console.log('📱 隱藏安裝按鈕');
        const installButton = document.getElementById('installButton');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }
    
    async installPWA() {
        console.log('📱 開始安裝PWA...');
        
        if (!this.deferredPrompt) {
            console.log('❌ 沒有可用的安裝提示');
            this.showMessage('安裝提示不可用，請使用手動安裝方法', 'warning');
            this.showManualInstallInstructions();
            return;
        }
        
        try {
            console.log('📱 觸發安裝提示...');
            this.deferredPrompt.prompt();
            
            const { outcome } = await this.deferredPrompt.userChoice;
            console.log('📱 用戶選擇:', outcome);
            
            if (outcome === 'accepted') {
                this.showMessage('安裝已開始...', 'success');
                console.log('✅ 用戶接受安裝');
            } else {
                this.showMessage('安裝已取消', 'info');
                console.log('❌ 用戶取消安裝');
                // 顯示手動安裝說明
                this.showManualInstallInstructions();
            }
            
            this.deferredPrompt = null;
            this.hideInstallButton();
            
        } catch (error) {
            console.error('❌ 安裝PWA時發生錯誤:', error);
            this.showMessage('安裝失敗，請使用手動安裝方法', 'error');
            this.showManualInstallInstructions();
        }
    }
    
    showMessage(message, type = 'info') {
        // 創建臨時消息提示
        const messageElement = document.createElement('div');
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease;
        `;
        messageElement.textContent = message;
        
        // 添加動畫樣式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(messageElement);
        
        // 3秒後自動移除
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 3000);
    }
}

// 當頁面加載完成後初始化應用程式
document.addEventListener('DOMContentLoaded', () => {
    new FlashlightApp();
});

// 處理頁面可見性變化
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 頁面隱藏時關閉手電筒
        const app = window.flashlightApp;
        if (app && app.isFlashlightOn) {
            app.turnOffFlashlight();
        }
    }
});

// 處理頁面卸載
window.addEventListener('beforeunload', () => {
    const app = window.flashlightApp;
    if (app && app.isFlashlightOn) {
        app.turnOffFlashlight();
    }
});
