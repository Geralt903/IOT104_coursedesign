import paho.mqtt.client as mqtt
import json
import time
from datetime import datetime
from collections import deque
from backend_calculate import calculate_thermal_comfort

BROKER = "20.205.107.61"
PORT = 1883


class MQTTHandler:
    def __init__(self):
        self.client = mqtt.Client()
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message
        
        # ==================== 核心数据 ====================
        self.latest_data = {"status": "waiting_for_first_data"}
        self.history = deque(maxlen=200)   # 最多保存200条记录

        # ==================== 虚拟空调控制状态 ====================
        self.virtual_ac_temp = 26  # 默认初始空调温度 26度
        self.last_adjust_time = 0  # 上次调节的时间戳
        self.cooldown_seconds = 30 # 30秒防震荡冷却期

    def start(self):
        try:
            self.client.connect(BROKER, PORT, 60)
            self.client.loop_start()
            print("MQTT Client is connecting...")
        except Exception as e:
            print("MQTT Connection failed:", e)

    def on_connect(self, client, userdata, flags, rc):
        if rc == 0:
            print("MQTT Connected successfully!")
            client.subscribe("sleep/device/data")
            client.subscribe("sleep/device/event")
        else:
            print(f"MQTT Connection failed, error code: {rc}")

    def on_message(self, client, userdata, msg):
        try:
            if msg.topic == "sleep/device/data":
                data = json.loads(msg.payload.decode())
                
                # 添加时间戳
                record = {
                    **data,
                    "timestamp": datetime.now().strftime("%H:%M:%S"),
                    "full_time": datetime.now().isoformat()
                }
                
                self.latest_data = record
                self.history.append(record)
                
                print(f"Data received -> core_temp: {data.get('core_temp')} | History count: {len(self.history)}")
                
                self.auto_control_loop(data)
                
        except Exception as e:
            print("Data parsing failed:", e)

    def auto_control_loop(self, data):
        """自动控制循环：计算舒适度 -> 比例调节虚拟空调 -> 下发硬件"""
        # 1. 计算当前真实舒适度
        # 这里暂时使用默认 user_settings，后续可从全局变量获取前端设定的真实值
        comfort_result = calculate_thermal_comfort(sensor_data=data, user_settings={})
        
        QL = comfort_result.get("QL", 0)
        limit_2 = comfort_result.get("limit_2", 3.24)
        category = comfort_result.get("category", "未知")

        # 打印状态带算出来的 L
        print(f"[{time.strftime('%H:%M:%S')}] CoreTemp: {data.get('core_temp')} | L={QL:.2f} | Category: {category} | AC Target: {self.virtual_ac_temp}°C")
        
        
        # 2. 检查 30秒 冷却期
        current_time = time.time()
        in_cooldown = (current_time - self.last_adjust_time) < self.cooldown_seconds
        
        # 3. 比例调节逻辑
        adjusted = False
        led_cmd = "ok"
        
        if category == "HOT_WARNING":
            led_cmd = "hot"
            if not in_cooldown:
                ratio = abs(QL) / limit_2
                step = 2 if ratio > 1.5 else 1
                self.virtual_ac_temp -= step
                adjusted = True
                print(f"Hot warning! Ratio: {ratio:.2f}x. AC down {step}C -> {self.virtual_ac_temp}C")
                
        elif category == "COLD_WARNING":
            led_cmd = "cold"
            if not in_cooldown:
                ratio = abs(QL) / limit_2
                step = 2 if ratio > 1.5 else 1
                self.virtual_ac_temp += step
                adjusted = True
                print(f"Cold warning! Ratio: {ratio:.2f}x. AC up {step}C -> {self.virtual_ac_temp}C")
                
        else:
            led_cmd = "ok" # I类 或 II类
        
        # 4. 边界限制 (物理限制 16~32度)
        if self.virtual_ac_temp < 16: self.virtual_ac_temp = 16
        if self.virtual_ac_temp > 32: self.virtual_ac_temp = 32
        
        # 5. 执行硬件下发
        if adjusted:
            self.last_adjust_time = current_time
            # 发布点阵屏显示数字（虚拟空调温度）
            self.client.publish("sleep/device/core_display", str(self.virtual_ac_temp))
            
        # LED 颜色无论是否冷却，都可以实时更新以反映当前环境状态
        self.client.publish("sleep/device/led", led_cmd)

    # ==================== 提供给 main.py 使用的方法 ====================
    def get_latest_data(self):
        """返回最新的硬件数据"""
        return self.latest_data

    def get_history(self, limit=100):
        """返回历史记录"""
        return list(self.history)[-limit:]