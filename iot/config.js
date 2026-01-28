// MQTT Configuration
host = "broker.emqx.io";
port = 8083;
useTLS = false;
username = "";
password = "";
cleansession = true;

// Topics for  ESP32
const TOPICS = {
    GAS: "220010120doorlock/gas",
    TEMPERATURE: "220010120doorlock/temperature",
    HUMIDITY: "220010120doorlock/humidity",
    BUZZER_CMD: "220010120doorlock/cmd/buzzer", 
    SERVO_CMD: "220010120doorlock/cmd/servo",
    LAMP_CMD: "220010120doorlock/cmd/lamp"
};

// Connection settings
const CONNECTION_SETTINGS = {
    keepAlive: 60,  // Keep connection alive
    reconnectPeriod: 5000,  // Reconnect every 5 seconds
    maxReconnectAttempts: 10
};
