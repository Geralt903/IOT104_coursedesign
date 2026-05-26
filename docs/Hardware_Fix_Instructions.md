# 硬件传感器调试指南 (LM35 & ESP32)

本文档记录了硬件端（ESP32 + LM35 模拟温度传感器）在调试过程中遇到的“温度始终输出为 10℃ 左右”的问题，以及对应的物理接线与代码修复方案。在进行下一次硬件迭代时，请参考此文档进行修正。

## 1. 物理接线修正：LM35 欠压问题
- **现象**：LM35 输出电压极低，导致换算后的温度只有 10℃。
- **原因**：LM35 官方数据手册要求工作电压（Vcc）为 **4V ~ 30V**。如果插在 ESP32 的 `3.3V` 引脚上，传感器会处于欠压状态，无法正常输出。
- **解决方案**：将 LM35 的电源线（Vcc）从 `3.3V` 拔下，插到 ESP32 的 `VIN` 或 `5V` 引脚上（通过 USB 供电时，VIN 会输出 5V）。

## 2. 软件代码修正：ESP32 ADC 非线性死区
- **现象**：即使电压正确，ESP32 读出的室温依然不准。
- **原因**：ESP32 默认的模数转换（ADC）衰减配置为 `11dB`（满量程 3.3V）。在这个模式下，0 ~ 0.3V 区间（对应 LM35 的 0℃ ~ 30℃）存在严重的非线性死区。
- **解决方案**：在读取模拟引脚前，将该引脚的 ADC 衰减设置为 `0dB`（满量程变为 1.1V），提高低电压区间的灵敏度。

### 代码修改示例
在 `sketch_may4a.ino` 的 `readLM35Temp` 函数中进行以下修改：

```cpp
// ================= Read LM35 Temperature =================
// LM35: 10mV = 1°C
float readLM35Temp(int pin, const char* name) {
  // 新增：将该引脚切换为 0dB 衰减，满量程变为 1.1V，提升低压精度
  analogSetPinAttenuation(pin, ADC_0db);
  delay(10); // 给 ADC 稳定时间
  
  int adcValue = analogRead(pin);
  
  // 修改：0dB 衰减下，4095 对应的最大电压约为 1.1V
  float voltage = adcValue * 1.1 / 4095.0;
  float tempC = voltage * 100.0;

  Serial.print(name);
  Serial.print(" | ADC: ");
  Serial.print(adcValue);
  Serial.print(" | Voltage: ");
  Serial.print(voltage);
  Serial.print(" V | Temp: ");
  Serial.print(tempC);
  Serial.println(" C");

  return tempC;
}
```
