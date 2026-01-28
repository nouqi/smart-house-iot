# 🏠 Smart Home IoT Dashboard

A comprehensive IoT-based smart home control system featuring real-time monitoring and device management through an intuitive web dashboard.

---

## 📋 Project Overview

This project implements a complete smart home automation system with:
- **Web Dashboard** - Responsive UI for device control and sensor monitoring
- **ESP32 Microcontroller** - Handles hardware communication and MQTT publishing
- **MQTT Protocol** - Real-time communication between devices and web interface
- **Sensor Integration** - Temperature, humidity, and gas monitoring

### Key Features

✅ **Smart Door Lock Control** - Lock/unlock via servo motor with keypad PIN entry  
✅ **Buzzer Alarm System** - Remote activate/deactivate alarm  
✅ **Smart Lamp Control** - Turn lights on/off remotely  
✅ **Environmental Monitoring** - Real-time temperature & humidity graphs  
✅ **Gas Leak Detection** - Monitor gas levels with visual alerts  
✅ **MQTT Communication** - Publish/subscribe architecture for real-time updates  
✅ **Responsive Dashboard** - Works on desktop and mobile devices  

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Web Dashboard                         │
│            (HTML/CSS/JavaScript - Client)               │
└────────────────────┬────────────────────────────────────┘
                     │
         MQTT Protocol (WebSocket)
                     │
         broker.emqx.io:8083
                     │
┌────────────────────▼────────────────────────────────────┐
│              MQTT Broker (EMQX)                         │
│              Public Cloud Service                       │
└────────────────────┬────────────────────────────────────┘
                     │
         WiFi Connection
                     │
┌────────────────────▼────────────────────────────────────┐
│                 ESP32 Microcontroller                   │
│            (Arduino/PlatformIO Code)                    │
├─────────────────────────────────────────────────────────┤
│  Hardware:                                              │
│  • Servo Motor (Door Lock Control)                      │
│  • DHT11 Sensor (Temperature & Humidity)                │
│  • Gas Sensor (MQ-2/MQ-5)                               │
│  • Buzzer (Alarm System)                                │
│  • Relay (Lamp Control)                                 │
│  • LCD Display (I2C 16x2)                               │
│  • 4x4 Keypad (PIN Entry)                               │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
web-iot/
├── index.html              # Main dashboard HTML
├── iot-code.txt            # ESP32 Arduino code
├── README.md               # This file
├── iot/
│   ├── config.js           # MQTT configuration & topic definitions
│   └── websocket.js        # MQTT connection & message handling
└── static/
    ├── script.js           # IoT control initialization & event handlers
    └── style.css           # Dashboard styling & responsive design
```

---

## 🚀 Getting Started

### Prerequisites

#### For the Web Dashboard:
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Active internet connection
- XAMPP or any local web server

#### For the ESP32 Hardware:
- ESP32 Development Board
- Arduino IDE or PlatformIO
- Required Libraries:
  - `WiFi.h` - ESP32 WiFi connectivity
  - `PubSubClient.h` - MQTT client
  - `DHT.h` - DHT11 temperature/humidity sensor
  - `Keypad.h` - 4x4 matrix keypad
  - `ESP32Servo.h` - Servo motor control
  - `LiquidCrystal_I2C.h` - I2C LCD display
  - `Wire.h` - I2C communication

### Installation & Setup

#### 1. **Web Dashboard Setup**

```bash
# Clone or download the repository
git clone https://github.com/yourusername/web-iot.git

# Place in your web server directory (XAMPP)
cp -r web-iot C:\xampp\htdocs\

# Access via browser
http://localhost/web-iot/index.html
```

#### 2. **ESP32 Firmware Setup**

1. Download and install [Arduino IDE](https://www.arduino.cc/en/software)
2. Add ESP32 board to Arduino:
   - Go to File → Preferences
   - Add to Additional Boards Manager URLs: `https://dl.espressif.com/dl/package_esp32_index.json`
   - Go to Tools → Board → Boards Manager → Search "esp32" → Install
3. Install required libraries through Library Manager
4. Copy code from `iot-code.txt` to Arduino IDE
5. Update WiFi credentials in the code:
   ```cpp
   const char* ssid = "YOUR_WIFI_SSID";
   const char* password = "YOUR_WIFI_PASSWORD";
   ```
6. Select ESP32 board and COM port, then upload

---

## 🔌 Hardware Connections

| Component | ESP32 Pin | Function |
|-----------|-----------|----------|
| Gas Sensor | GPIO 34 | Gas level detection (ADC) |
| Buzzer | GPIO 19 | Alarm activation |
| Relay | GPIO 23 | Lamp control |
| DHT11 | GPIO 17 | Temperature & humidity |
| Servo Motor | GPIO 18 | Door lock mechanism |
| Keypad Rows | GPIO 13, 12, 14, 27 | 4x4 keypad matrix |
| Keypad Cols | GPIO 26, 25, 33, 32 | 4x4 keypad matrix |
| LCD SDA | GPIO 21 | I2C data line |
| LCD SCL | GPIO 22 | I2C clock line |

---

## 📡 MQTT Topics

The system uses the following MQTT topic structure:

```
220010120doorlock/
├── gas              → Gas sensor readings
├── temperature      → DHT11 temperature data
├── humidity         → DHT11 humidity data
└── cmd/
    ├── buzzer       → Buzzer control (ON/OFF)
    ├── servo        → Door lock (LOCK/UNLOCK)
    └── lamp         → Lamp control (ON/OFF)
```

**MQTT Broker:** `broker.emqx.io`  
**Port:** 8083 (WebSocket)  
**Username:** (empty)  
**Password:** (empty)  

---

## 🎮 Dashboard Controls

### Device Controls

1. **Door Lock Control**
   - Toggle to lock/unlock the smart door
   - PIN verification required (default: `1234`)
   - Visual status indicator shows LOCKED/UNLOCKED state

2. **Buzzer Alarm**
   - Toggle to activate/deactivate alarm
   - Status indicator shows ON/OFF state

3. **Smart Lamp**
   - Toggle to turn lamp on/off
   - Status indicator shows ON/OFF state

### Sensor Monitoring

1. **Temperature & Humidity Graph**
   - Real-time chart visualization
   - Updates automatically as sensor data arrives
   - Shows current values in card header

2. **Gas Detection Graph**
   - Monitors gas levels
   - Visual status indicator (NORMAL/WARNING/CRITICAL)
   - Alerts when unsafe levels detected

### Connection Status

- Connection indicator at top of dashboard
- Real-time status updates
- Automatic reconnection on disconnect

---

## 🔐 Security Features

- **PIN-Protected Door Lock** - 4-digit PIN authentication
- **Lockout Protection** - Lockout after 3 failed attempts
- **MQTT Authentication Ready** - Support for username/password (configured but not required on public broker)
- **Secure WebSocket** - Option to enable TLS encryption

---

## 📊 Technical Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) |
| **Backend** | MQTT Broker (EMQX) |
| **Charts** | Chart.js |
| **Microcontroller** | ESP32 (Arduino) |
| **Protocol** | MQTT over WebSocket |
| **UI Framework** | Custom CSS Grid & Flexbox |

---

## 🛠️ Dependencies & Libraries

### Frontend
- **Chart.js** - Data visualization
- **Paho MQTT Client** - MQTT WebSocket communication
- **jQuery** - DOM manipulation (optional)
- **Showdown** - Markdown conversion (optional)

### ESP32/Arduino
- PubSubClient
- DHT Sensor Library
- Keypad
- LiquidCrystal I2C
- ESP32Servo

---

## 💡 How It Works

### Data Flow

1. **Hardware Sensors** → Gather temperature, humidity, gas data
2. **ESP32 Processes** → Reads sensors, processes keypad input
3. **MQTT Publish** → Sends sensor data to MQTT broker
4. **Web Dashboard** → Subscribes to topics and receives updates
5. **Real-time UI** → Charts and status indicators update automatically
6. **User Control** → Dashboard sends commands back via MQTT
7. **ESP32 Receives** → Processes commands and controls devices

---

## 📱 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

## 🧪 Testing

### Test the Dashboard

1. **Connection Test**
   - Open browser console (F12)
   - Check for "MQTT Connected" message
   - Verify connection indicator shows green

2. **Sensor Data Test**
   - Verify charts display data
   - Check temperature/humidity values update
   - Monitor gas sensor readings

3. **Control Test**
   - Toggle door lock control
   - Activate buzzer
   - Control lamp
   - Verify status indicators change

### Test the ESP32

1. Upload firmware to ESP32
2. Monitor Serial output (9600 baud)
3. Verify WiFi connection established
4. Check MQTT broker connection
5. Test keypad PIN entry
6. Verify sensor readings on LCD display

---

## 🐛 Troubleshooting

### Dashboard Issues

**Problem:** Dashboard not connecting to MQTT
- **Solution:** Verify internet connection, check browser console for errors, ensure EMQX broker is accessible

**Problem:** Charts not displaying data
- **Solution:** Check if ESP32 is sending data, verify MQTT topics are correct, check browser console

**Problem:** Controls not responsive
- **Solution:** Verify MQTT connection is active, check ESP32 is subscribed to command topics

### ESP32 Issues

**Problem:** Cannot upload code
- **Solution:** Check COM port, select correct board (ESP32 Dev Module), install CH340 drivers if needed

**Problem:** WiFi connection fails
- **Solution:** Verify SSID and password, check WiFi signal strength, restart ESP32

**Problem:** MQTT connection fails
- **Solution:** Verify broker address and port, check WiFi connection first, verify credentials

---

## 🎓 Educational Purpose

This project demonstrates:
- IoT system architecture and design patterns
- MQTT protocol implementation
- ESP32 microcontroller programming
- Sensor integration and data processing
- Real-time web dashboard development
- WebSocket communication
- Responsive UI/UX design

---

## 📝 License

This project is provided for educational purposes.

---

## 👨‍💼 Author

 **Nouqie**

---

## 🙏 Acknowledgments

- **EMQX** - Free MQTT broker service
- **Paho MQTT** - JavaScript MQTT client library
- **Chart.js** - Charting library
- **Arduino Community** - Extensive documentation and libraries

---

## 📚 Resources & References

- [MQTT Documentation](https://mqtt.org/)
- [ESP32 Getting Started](https://docs.espressif.com/projects/esp32-arduino/en/latest/)
- [Paho MQTT Client](https://www.eclipse.org/paho/clients/js/)
- [Chart.js Documentation](https://www.chartjs.org/)
- [Arduino DHT11 Guide](https://create.arduino.cc/projecthub/electropeak/dht11-humidity-temperature-sensor-with-arduino-fd876c)

---

**Last Updated:** January 2026  
