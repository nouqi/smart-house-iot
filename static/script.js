console.log("script.js loaded successfully!");

// Make function global
window.initializeIoTControls = function() {
  console.log("Initializing IoT controls...");
  
  // Door Control
  const doorToggle = document.getElementById('door-control');
  console.log("Door toggle found:", doorToggle);
  
  // Buzzer Control
  const buzzerToggle = document.getElementById('buzzer-control');
  console.log("Buzzer toggle found:", buzzerToggle);
  
  // Lamp Control
  const lampToggle = document.getElementById('lamp-control');
  console.log("Lamp toggle found:", lampToggle);
  
  // Door toggle handler
  if (doorToggle) {
    doorToggle.addEventListener('change', (e) => {
      const isLocked = !e.target.checked;
      const command = isLocked ? 'LOCK' : 'UNLOCK';
      
      // Send command via MQTT
      if (typeof sendmesg === 'function') {
        sendmesg(TOPICS.SERVO_CMD, command);
        console.log('Sending door command:', command);
      } else {
        console.warn('MQTT sendmesg function not available');
      }
    });
  }
  
  // Buzzer toggle handler
  if (buzzerToggle) {
    buzzerToggle.addEventListener('change', (e) => {
      const isOn = e.target.checked;
      const command = isOn ? 'ON' : 'OFF';
      
      // Send command via MQTT
      if (typeof sendmesg === 'function') {
        sendmesg(TOPICS.BUZZER_CMD, command);
        console.log('Sending buzzer command:', command);
      } else {
        console.warn('MQTT sendmesg function not available');
      }
    });
  }
  
  // Lamp toggle handler
  if (lampToggle) {
    console.log("Adding lamp toggle event listener...");
    lampToggle.addEventListener('change', (e) => {
      const isOn = e.target.checked;
      const command = isOn ? 'ON' : 'OFF';
      
      // Send command via MQTT
      if (typeof sendmesg === 'function') {
        sendmesg(TOPICS.LAMP_CMD, command);
        console.log('Sending lamp command:', command);
      } else {
        console.warn('MQTT sendmesg function not available');
      }
    });
  } else {
    console.error("Lamp control element not found!");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM Content Loaded - setting up IoT controls");
  // Wait a bit for all elements to load
  setTimeout(() => {
    console.log("Timeout reached - calling initializeIoTControls");
    window.initializeIoTControls();
  }, 500);
});
