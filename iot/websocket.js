
// Global variables
var mqtt;

// Chart data
let labels = [];
let dataGas = [];
let dhtLabels = [];
let dataTemperature = [];
let dataHumidity = [];

// Chart objects
let chartGas;
let chartDHT;

// Sensor data
let lastGas = null;
let lastTemperature = null;
let lastHumidity = null;

// Connection tracking
let connectionAttempts = 0;

// Send message to MQTT
function sendmesg(topic, command) {
  console.log("MQTT TX: " + topic + " => " + command);
  
  if (!mqtt || !mqtt.isConnected()) {
    console.error("MQTT not connected - cannot send message");
    return;
  }
  
  mqtt.send(topic, command);
}

// Connect to MQTT broker
function MQTTconnect() {
  if (typeof path === "undefined") {
    path = "/mqtt";
  }

  mqtt = new Paho.MQTT.Client(
    host,
    port,
    path,
    "web_" + Math.floor(Math.random() * 1000)
  );

  mqtt.onConnectionLost = onConnectionLost;
  mqtt.onMessageArrived = onMessageArrived;

  var options = {
    timeout: 30,
    useSSL: useTLS,
    cleanSession: cleansession,
    keepAliveInterval: CONNECTION_SETTINGS.keepAlive,
    onSuccess: onConnect,
    onFailure: function (error) {
      console.error("MQTT connection failed:", error);
      console.error("Error details:", error.errorMessage);
      updateConnectionStatus(false);
      
      connectionAttempts++;
      if (connectionAttempts >= CONNECTION_SETTINGS.maxReconnectAttempts) {
        console.error("Max reconnection attempts reached. Stopping reconnection.");
        updateConnectionStatus(false);
        return;
      }
      
      var delay = Math.min(30000, 1000 * Math.pow(2, Math.min(connectionAttempts, 5)));
      console.log("Retrying in", delay, "ms (attempt", connectionAttempts, ")");
      setTimeout(MQTTconnect, delay);
    }
  };

  console.log("Connecting to MQTT with options:", options);
  console.log("Connection settings:", CONNECTION_SETTINGS);
  mqtt.connect(options);
}

// Handle successful connection
function onConnect() {
  console.log("Connected to " + host + ":" + port);
  $("#status").html("Connected to " + host + ":" + port);
  
  connectionAttempts = 0;
  
  // Update connection status
  var indicator = document.getElementById('connection-indicator');
  var text = document.getElementById('connection-text');
  
  if (indicator && text) {
    indicator.classList.remove('disconnected');
    indicator.classList.add('connected');
    text.textContent = 'Connected to MQTT';
    console.log("Status set to CONNECTED");
  }
  
  // Subscribe to topics
  mqtt.subscribe(TOPICS.GAS);
  mqtt.subscribe(TOPICS.TEMPERATURE);
  mqtt.subscribe(TOPICS.HUMIDITY);
  mqtt.subscribe(TOPICS.BUZZER_CMD);
  mqtt.subscribe(TOPICS.SERVO_CMD);
  mqtt.subscribe(TOPICS.LAMP_CMD);
  
  // Initialize charts
  initChart();
}

// Handle connection loss
function onConnectionLost() {
  console.log("Connection lost, reconnecting...");
  setTimeout(MQTTconnect, 5000);
}

// Update connection status in UI
function updateConnectionStatus(isConnected) {
  var indicator = document.getElementById('connection-indicator');
  var text = document.getElementById('connection-text');
  
  if (indicator && text) {
    if (isConnected) {
      indicator.classList.remove('disconnected');
      indicator.classList.add('connected');
      text.textContent = 'Connected to MQTT';
      console.log("Status set to CONNECTED");
    } else {
      indicator.classList.remove('connected');
      indicator.classList.add('disconnected');
      text.textContent = 'Disconnected from MQTT';
      console.log("Status set to DISCONNECTED");
    }
  }
}

// Update gas status
function updateGasStatus(value) {
  var statusElement = document.getElementById('gas-status');
  if (!statusElement) return;
  
  var isAlert = value > 2000;
  var status = isAlert ? 'ALERT' : 'NORMAL';
  var color = isAlert ? '#ef4444' : '#22c55e';
  
  statusElement.textContent = status;
  statusElement.style.color = color;
  
  if (isAlert) {
    statusElement.style.animation = 'pulse 1s infinite';
  } else {
    statusElement.style.animation = 'none';
  }
}

// Update DHT status display
function updateDHTStatus(temperature, humidity) {
  var tempElement = document.getElementById('temperature-value');
  var humElement = document.getElementById('humidity-value');
  
  if (tempElement) {
    tempElement.textContent = temperature.toFixed(1) + '°C';
  }
  if (humElement) {
    humElement.textContent = humidity.toFixed(1) + '%';
  }
}

// Update device status indicators
function updateDeviceStatus(device, isActive) {
  if (device === 'door') {
    var indicator = document.getElementById('door-indicator');
    var statusText = document.querySelector('#door-status .status-text');
    
    if (indicator && statusText) {
      if (isActive) {
        indicator.classList.add('active');
        statusText.textContent = 'UNLOCKED';
      } else {
        indicator.classList.remove('active');
        statusText.textContent = 'LOCKED';
      }
    }
  }
  
  if (device === 'buzzer') {
    var indicator = document.getElementById('buzzer-indicator');
    var statusText = document.querySelector('#buzzer-status .status-text');
    
    if (indicator && statusText) {
      if (isActive) {
        indicator.classList.add('active');
        statusText.textContent = 'ON';
      } else {
        indicator.classList.remove('active');
        statusText.textContent = 'OFF';
      }
    }
  }
  
  if (device === 'lamp') {
    var indicator = document.getElementById('lamp-indicator');
    var statusText = document.querySelector('#lamp-status .status-text');
    
    if (indicator && statusText) {
      if (isActive) {
        indicator.classList.add('active');
        statusText.textContent = 'ON';
      } else {
        indicator.classList.remove('active');
        statusText.textContent = 'OFF';
      }
    }
  }
}

// Initialize charts
function initChart() {
  console.log("initChart() called");
  
  // Check if DHT canvas exists
  var dhtCanvas = document.getElementById("chart-dht");
  console.log("DHT Canvas found:", dhtCanvas);
  
  if (dhtCanvas) {
    console.log("DHT Canvas dimensions:", dhtCanvas.offsetWidth, "x", dhtCanvas.offsetHeight);
  }
  
  // Initialize Gas Chart
  chartGas = new Chart(document.getElementById("chart-suhu"), {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Gas Level",
        data: dataGas,
        borderColor: 'rgb(99, 102, 241)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        spanGaps: true,
        borderWidth: 2,
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: '#e2e8f0',
            font: {
              size: 14,
              weight: '600'
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#94a3b8'
          }
        },
        y: {
          display: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.05)'
          },
          ticks: {
            color: '#94a3b8'
          },
          title: {
            display: true,
            text: 'Gas Level',
            color: '#e2e8f0'
          }
        }
      }
    }
  });

  // Add threshold line to gas chart
  var thresholdDataset = {
    label: 'Danger Threshold',
    data: new Array(50).fill(2000),
    borderColor: '#ef4444',
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderDash: [5, 5],
    fill: false,
    pointRadius: 0,
    tension: 0
  };
  
  chartGas.data.datasets.push(thresholdDataset);
  chartGas.update();

  // Initialize DHT Chart
  if (dhtCanvas) {
    console.log("Initializing DHT chart...");
    chartDHT = new Chart(dhtCanvas, {
      type: "line",
      data: {
        labels: dhtLabels,
        datasets: [{
          label: "Temperature (°C)",
          data: dataTemperature,
          borderColor: 'rgb(239, 68, 68)',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          spanGaps: true,
          borderWidth: 2,
          fill: true,
          tension: 0.4
        }, {
          label: "Humidity (%)",
          data: dataHumidity,
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          spanGaps: true,
          borderWidth: 2,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              color: '#e2e8f0',
              font: {
                size: 14,
                weight: '600'
              }
            }
          }
        },
        scales: {
          x: {
            display: true,
            grid: {
              color: 'rgba(255, 255, 255, 0.05)'
            },
            ticks: {
              color: '#94a3b8'
            }
          },
          y: {
            display: true,
            grid: {
              color: 'rgba(255, 255, 255, 0.05)'
            },
            ticks: {
              color: '#94a3b8'
            },
            title: {
              display: true,
              text: 'Value',
              color: '#e2e8f0'
            }
          }
        }
      }
    });
    console.log("DHT chart initialized successfully:", chartDHT);
  } else {
    console.error("DHT canvas not found! Check HTML element ID 'chart-dht'");
  }

  // Update charts periodically
  setInterval(function() {
    // Update gas chart
    if (lastGas !== null) {
      var now = new Date();
      var timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      labels.push(timeLabel);
      dataGas.push(lastGas);

      if (labels.length > 50) {
        labels.shift();
        dataGas.shift();
        
        var thresholdDataset = chartGas.data.datasets[1];
        thresholdDataset.data.shift();
        thresholdDataset.data.push(2000);
      }

      chartGas.update();
      updateGasStatus(lastGas);
      
      console.log("Gas chart updated:", timeLabel, "value:", lastGas);
    }

    // Update DHT chart
    if (lastTemperature !== null && lastHumidity !== null) {
      var now = new Date();
      var timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      dhtLabels.push(timeLabel);
      dataTemperature.push(lastTemperature);
      dataHumidity.push(lastHumidity);

      if (dhtLabels.length > 50) {
        dhtLabels.shift();
        dataTemperature.shift();
        dataHumidity.shift();
      }

      chartDHT.update();
      updateDHTStatus(lastTemperature, lastHumidity);
      
      console.log("DHT chart updated:", timeLabel, "temp:", lastTemperature + "°C", "hum:", lastHumidity + "%");
    }
  }, 2000);
}

// Handle incoming MQTT messages
function onMessageArrived(message) {
  var topic = message.destinationName;
  var payload = message.payloadString;
  console.log("MQTT RX: " + topic + " => " + payload);

  // Handle gas data
  if (topic === TOPICS.GAS) {
    var value;
    if (payload === 'ALERT') {
      value = 2500;
    } else if (payload === 'NORMAL') {
      value = Math.floor(Math.random() * 1000) + 500;
    } else {
      value = parseInt(payload) || 0;
    }
    lastGas = value;
  }

  // Handle temperature data
  if (topic === TOPICS.TEMPERATURE) {
    var temperature = parseFloat(payload);
    console.log("Received temperature:", temperature);
    if (!isNaN(temperature)) {
      lastTemperature = temperature;
      console.log("Temperature stored:", lastTemperature);
    }
  }

  // Handle humidity data
  if (topic === TOPICS.HUMIDITY) {
    var humidity = parseFloat(payload);
    console.log("Received humidity:", humidity);
    if (!isNaN(humidity)) {
      lastHumidity = humidity;
      console.log("Humidity stored:", lastHumidity);
    }
  }

  // Handle device commands
  if (topic === TOPICS.SERVO_CMD) {
    var isUnlocked = payload === 'UNLOCK';
    updateDeviceStatus('door', isUnlocked);
    
    var doorToggle = document.getElementById('door-control');
    if (doorToggle) {
      doorToggle.checked = isUnlocked;
    }
  }
  
  if (topic === TOPICS.BUZZER_CMD) {
    var isOn = payload === 'ON';
    updateDeviceStatus('buzzer', isOn);
    
    var buzzerToggle = document.getElementById('buzzer-control');
    if (buzzerToggle) {
      buzzerToggle.checked = isOn;
    }
  }
  
  if (topic === TOPICS.LAMP_CMD) {
    var isOn = payload === 'ON';
    updateDeviceStatus('lamp', isOn);
    
    var lampToggle = document.getElementById('lamp-control');
    if (lampToggle) {
      lampToggle.checked = isOn;
    }
  }
}

// Initialize everything when document is ready
$(document).ready(function () {
  console.log("MQTT WebSocket Client initializing...");
  MQTTconnect();
});
