import os
import base64

def create_simple_icon():
    """創建一個簡單的1x1像素PNG圖標"""
    # 1x1像素的PNG文件（透明）
    png_data = base64.b64decode(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    )
    return png_data

def create_icons():
    """創建所有需要的圖標文件"""
    sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    
    # 確保icons目錄存在
    os.makedirs('icons', exist_ok=True)
    
    print("🔄 創建基本圖標文件...")
    
    for size in sizes:
        filename = f"icons/icon-{size}x{size}.png"
        with open(filename, 'wb') as f:
            f.write(create_simple_icon())
        print(f"✅ 創建: {filename}")
    
    print("🎉 所有圖標文件已創建！")
    print("⚠️  這些是佔位符圖標，建議後續使用真實的圖標替換")

if __name__ == "__main__":
    create_icons()
