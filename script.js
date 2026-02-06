// Global Variables
let warnings = 0;
const MAX_WARNINGS = 5;
let studentData = {};
let examStartTime;
let timerInterval;
let faceDetectionInterval;
let lastFacePosition = null;
let activityLog = [];

// Violation Counters
let violations = {
  faceNotDetected: 0,
  headMovement: 0,
  tabSwitching: 0,
  fullscreenExit: 0,
  suspiciousActivity: 0,
  multipleFaces: 0,
  audioViolations: 0
};

// Advanced Features
let confidenceScore = 100;
let screenshots = [];
let audioContext;
let audioAnalyser;
let audioDataArray;

// Sample Questions
const questions = [
  {
    question: "What is the capital of France?",
    options: ["London", "Paris", "Berlin", "Madrid"],
    correct: "B"
  },
  {
    question: "Which programming language is known as the 'language of the web'?",
    options: ["Python", "Java", "JavaScript", "C++"],
    correct: "C"
  },
  {
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
    correct: "A"
  },
  {
    question: "Which company developed the Java programming language?",
    options: ["Microsoft", "Apple", "Sun Microsystems", "Google"],
    correct: "C"
  },
  {
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
    correct: "B"
  },
  {
    question: "Which data structure uses LIFO (Last In First Out)?",
    options: ["Queue", "Stack", "Array", "Tree"],
    correct: "B"
  },
  {
    question: "What does CSS stand for?",
    options: ["Computer Style Sheets", "Cascading Style Sheets", "Creative Style Sheets", "Colorful Style Sheets"],
    correct: "B"
  },
  {
    question: "Which protocol is used for secure web browsing?",
    options: ["HTTP", "FTP", "HTTPS", "SMTP"],
    correct: "C"
  },
  {
    question: "What is the default port number for HTTP?",
    options: ["21", "80", "443", "8080"],
    correct: "B"
  },
  {
    question: "Which of the following is NOT a programming paradigm?",
    options: ["Object-Oriented", "Functional", "Procedural", "Sequential"],
    correct: "D"
  }
];

let currentQuestion = 0;
let answers = {};

// ==================== SCREEN NAVIGATION ====================

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  document.getElementById(screenId).classList.add('active');
}

function proceedToInstructions() {
  const name = document.getElementById('studentName').value.trim();
  const id = document.getElementById('studentId').value.trim();
  const examCode = document.getElementById('examCode').value.trim();

  if (!name || !id || !examCode) {
    alert('Please fill all fields');
    return;
  }

  studentData = { name, id, examCode };
  showScreen('instructionsScreen');
}

async function requestPermissions() {
  try {
    // Request camera and microphone permission
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: true,
      audio: true 
    });
    
    // Load face detection models
    await loadFaceDetectionModels();
    
    // Start video stream
    const video = document.getElementById('video');
    video.srcObject = stream;
    
    // Setup audio monitoring
    setupAudioMonitoring(stream);
    
    // Start exam
    startExam();
  } catch (error) {
    alert('Camera and microphone access required. Please grant permission.');
    console.error('Permission error:', error);
  }
}

async function loadFaceDetectionModels() {
  try {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
    ]);
    console.log('Face detection models loaded successfully');
  } catch (error) {
    console.error('Error loading face detection models:', error);
  }
}

function startExam() {
  showScreen('examScreen');
  
  // Set student info
  document.getElementById('studentInfo').textContent = `${studentData.name} (${studentData.id})`;
  
  // Request fullscreen
  document.documentElement.requestFullscreen().catch(err => {
    console.log('Fullscreen request failed:', err);
  });
  
  // Start timer (60 minutes)
  examStartTime = Date.now();
  startTimer(60 * 60);
  
  // Load first question
  loadQuestion(0);
  
  // Initialize question map
  initializeQuestionMap();
  
  // Start monitoring
  startMonitoring();
  
  // Log activity
  logActivity('Exam started successfully', 'success');
}

// ==================== TIMER ====================

function startTimer(seconds) {
  let timeLeft = seconds;
  
  timerInterval = setInterval(() => {
    timeLeft--;
    
    const minutes = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    
    document.getElementById('timer').textContent = 
      `⏱️ ${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      submitExam(true); // Auto-submit
    }
  }, 1000);
}

// ==================== QUESTIONS ====================

function loadQuestion(index) {
  if (index < 0 || index >= questions.length) return;
  
  currentQuestion = index;
  const q = questions[index];
  
  document.getElementById('questionNumber').textContent = 
    `Question ${index + 1} of ${questions.length}`;
  
  const optionLabels = ['A', 'B', 'C', 'D'];
  const optionsHTML = q.options.map((opt, i) => `
    <label>
      <input type="radio" name="q${index}" value="${optionLabels[i]}" 
        ${answers[index] === optionLabels[i] ? 'checked' : ''} 
        onchange="saveAnswer(${index}, '${optionLabels[i]}')" />
      ${optionLabels[i]}) ${opt}
    </label>
  `).join('');
  
  document.getElementById('questionContent').innerHTML = `
    <h3>${q.question}</h3>
    <div class="options">${optionsHTML}</div>
  `;
}

function saveAnswer(questionIndex, answer) {
  answers[questionIndex] = answer;
  updateQuestionMap();
}

function previousQuestion() {
  if (currentQuestion > 0) {
    loadQuestion(currentQuestion - 1);
    updateQuestionMap();
  }
}

function nextQuestion() {
  if (currentQuestion < questions.length - 1) {
    loadQuestion(currentQuestion + 1);
    updateQuestionMap();
  }
}

function submitExam(autoSubmit = false) {
  const confirmMsg = autoSubmit 
    ? 'Time is up! Your exam will be submitted automatically.' 
    : 'Are you sure you want to submit the exam?';
  
  if (!autoSubmit && !confirm(confirmMsg)) {
    return;
  }
  
  // Stop monitoring
  stopMonitoring();
  
  // Calculate duration
  const duration = Math.floor((Date.now() - examStartTime) / 1000);
  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;
  
  // Exit fullscreen
  if (document.fullscreenElement) {
    document.exitFullscreen();
  }
  
  // Show results
  showResults(minutes, seconds);
}

function showResults(minutes, seconds) {
  showScreen('resultScreen');
  
  // Set result data
  document.getElementById('resultName').textContent = studentData.name;
  document.getElementById('resultId').textContent = studentData.id;
  document.getElementById('resultExam').textContent = studentData.examCode;
  document.getElementById('resultDuration').textContent = 
    `${minutes} minutes ${seconds} seconds`;
  
  // Set violation stats
  document.getElementById('totalWarnings').textContent = warnings;
  document.getElementById('reportFace').textContent = 
    violations.faceNotDetected + violations.headMovement;
  document.getElementById('reportTab').textContent = violations.tabSwitching;
  document.getElementById('reportSuspicious').textContent = 
    violations.fullscreenExit + violations.suspiciousActivity;
  document.getElementById('reportMultipleFaces').textContent = violations.multipleFaces;
  document.getElementById('reportAudio').textContent = violations.audioViolations;
  document.getElementById('reportTrustScore').textContent = confidenceScore + '%';
  
  // Show screenshots if any
  if (screenshots.length > 0) {
    document.getElementById('screenshotsSection').style.display = 'block';
    const screenshotsGrid = document.getElementById('screenshotsGrid');
    screenshotsGrid.innerHTML = screenshots.map((img, i) => `
      <div class="screenshot-item">
        <img src="${img}" alt="Violation ${i + 1}" />
        <div class="screenshot-label">Violation #${i + 1}</div>
      </div>
    `).join('');
  }
  
  // Set result icon and title based on warnings
  const resultIcon = document.getElementById('resultIcon');
  const resultTitle = document.getElementById('resultTitle');
  
  if (warnings >= MAX_WARNINGS) {
    resultIcon.textContent = '⚠️';
    resultTitle.textContent = 'Exam Terminated Due to Violations';
    resultTitle.style.color = '#e74c3c';
  } else if (warnings > 2) {
    resultIcon.textContent = '⚠️';
    resultTitle.textContent = 'Exam Submitted with Warnings';
    resultTitle.style.color = '#ff9800';
  } else {
    resultIcon.textContent = '✅';
    resultTitle.textContent = 'Exam Submitted Successfully';
    resultTitle.style.color = '#4caf50';
  }
  
  // Display activity timeline
  const timelineLog = document.getElementById('timelineLog');
  timelineLog.innerHTML = activityLog.map(log => `
    <div class="log-item ${log.type}">
      [${log.time}] ${log.message}
    </div>
  `).join('');
}

// ==================== MONITORING ====================

function startMonitoring() {
  // Face detection monitoring
  startFaceDetection();
  
  // Audio monitoring
  startAudioMonitoring();
  
  // Tab visibility monitoring
  document.addEventListener('visibilitychange', handleVisibilityChange);
  
  // Window blur monitoring
  window.addEventListener('blur', handleWindowBlur);
  
  // Fullscreen monitoring
  document.addEventListener('fullscreenchange', handleFullscreenChange);
  
  // Keyboard monitoring
  document.addEventListener('keydown', handleKeyPress);
  
  // Right-click disable
  document.addEventListener('contextmenu', handleContextMenu);
  
  // Copy/paste disable
  document.addEventListener('copy', handleCopyPaste);
  document.addEventListener('paste', handleCopyPaste);
  document.addEventListener('cut', handleCopyPaste);
}

function stopMonitoring() {
  // Clear intervals
  if (timerInterval) clearInterval(timerInterval);
  if (faceDetectionInterval) clearInterval(faceDetectionInterval);
  
  // Remove event listeners
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('blur', handleWindowBlur);
  document.removeEventListener('fullscreenchange', handleFullscreenChange);
  document.removeEventListener('keydown', handleKeyPress);
  document.removeEventListener('contextmenu', handleContextMenu);
  document.removeEventListener('copy', handleCopyPaste);
  document.removeEventListener('paste', handleCopyPaste);
  document.removeEventListener('cut', handleCopyPaste);
  
  // Stop video stream
  const video = document.getElementById('video');
  if (video.srcObject) {
    video.srcObject.getTracks().forEach(track => track.stop());
  }
}

// ==================== FACE DETECTION ====================

async function startFaceDetection() {
  const video = document.getElementById('video');
  const canvas = document.getElementById('canvas');
  
  video.addEventListener('loadedmetadata', () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  });
  
  faceDetectionInterval = setInterval(async () => {
    try {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceExpressions();
      
      // Check number of faces
      const faceCountElement = document.getElementById('faceCount');
      
      if (detections.length === 0) {
        handleViolation('Face not detected', 'faceNotDetected');
        updateCameraStatus('⚠️ Face Not Detected', true);
        faceCountElement.textContent = '👤 0 Faces';
        faceCountElement.classList.add('warning');
        captureScreenshot('No face detected');
      } else if (detections.length > 1) {
        handleViolation(`Multiple faces detected (${detections.length})`, 'multipleFaces');
        faceCountElement.textContent = `👥 ${detections.length} Faces`;
        faceCountElement.classList.add('warning');
        captureScreenshot('Multiple faces');
      } else {
        // Single face detected - check movement and emotion
        const detection = detections[0];
        const currentX = detection.detection.box.x;
        
        faceCountElement.textContent = '👤 1 Face';
        faceCountElement.classList.remove('warning');
        
        // Check head movement
        if (lastFacePosition !== null) {
          const movement = Math.abs(currentX - lastFacePosition);
          if (movement > 80) {
            handleViolation('Excessive head movement detected', 'headMovement');
          }
        }
        
        lastFacePosition = currentX;
        updateCameraStatus('📷 Camera Active', false);
        
        // Display emotion
        if (detection.expressions) {
          const emotions = detection.expressions;
          const dominantEmotion = Object.keys(emotions).reduce((a, b) => 
            emotions[a] > emotions[b] ? a : b
          );
          updateEmotion(dominantEmotion);
        }
      }
      
      // Update confidence score
      updateConfidenceScore();
      
    } catch (error) {
      console.error('Face detection error:', error);
    }
  }, 3000);
}

function updateCameraStatus(text, isWarning) {
  const status = document.getElementById('cameraStatus');
  status.textContent = text;
  
  if (isWarning) {
    status.classList.add('warning');
  } else {
    status.classList.remove('warning');
  }
}

// ==================== EVENT HANDLERS ====================

function handleVisibilityChange() {
  if (document.hidden) {
    handleViolation('Tab switching detected', 'tabSwitching');
  }
}

function handleWindowBlur() {
  handleViolation('Window focus lost (Alt+Tab detected)', 'tabSwitching');
}

function handleFullscreenChange() {
  if (!document.fullscreenElement) {
    handleViolation('Exited fullscreen mode', 'fullscreenExit');
  }
}

function handleKeyPress(e) {
  // Detect suspicious key combinations
  if (e.ctrlKey || e.altKey || e.metaKey) {
    const key = e.key.toLowerCase();
    
    // Block common shortcuts
    if (
      (e.ctrlKey && ['c', 'v', 'x', 'a', 'f', 'p', 's'].includes(key)) ||
      (e.altKey && ['tab', 'f4'].includes(key)) ||
      key === 'f12' ||
      (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(key))
    ) {
      e.preventDefault();
      handleViolation(`Keyboard shortcut blocked: ${e.key}`, 'suspiciousActivity');
    }
  }
  
  // Block F12 and other function keys
  if (e.key === 'F12' || e.key === 'PrintScreen') {
    e.preventDefault();
    handleViolation('Developer tools access attempt', 'suspiciousActivity');
  }
}

function handleContextMenu(e) {
  e.preventDefault();
  handleViolation('Right-click attempt detected', 'suspiciousActivity');
}

function handleCopyPaste(e) {
  e.preventDefault();
  handleViolation(`${e.type} operation blocked`, 'suspiciousActivity');
}

// ==================== VIOLATION HANDLING ====================

function handleViolation(message, type) {
  warnings++;
  violations[type]++;
  
  // Update warning counter
  const warningCounter = document.getElementById('warningCounter');
  warningCounter.textContent = `⚠️ Warnings: ${warnings}/${MAX_WARNINGS}`;
  
  if (warnings >= MAX_WARNINGS - 1) {
    warningCounter.classList.add('danger');
  }
  
  // Update violation stats
  document.getElementById('faceNotDetected').textContent = violations.faceNotDetected;
  document.getElementById('headMovement').textContent = violations.headMovement;
  document.getElementById('tabSwitching').textContent = violations.tabSwitching;
  document.getElementById('fullscreenExit').textContent = violations.fullscreenExit;
  document.getElementById('multipleFaces').textContent = violations.multipleFaces;
  document.getElementById('audioViolations').textContent = violations.audioViolations;
  
  // Decrease confidence score
  confidenceScore = Math.max(0, confidenceScore - 5);
  updateConfidenceScore();
  
  // Log activity
  logActivity(message, 'danger');
  
  // Check if max warnings reached
  if (warnings >= MAX_WARNINGS) {
    alert('Maximum warnings reached! Your exam will be submitted automatically.');
    submitExam(true);
  }
}

function logActivity(message, type = 'success') {
  const now = new Date();
  const timeStr = now.toLocaleTimeString();
  
  // Add to activity log array
  activityLog.push({
    time: timeStr,
    message: message,
    type: type
  });
  
  // Update UI
  const logContent = document.getElementById('activityLog');
  const logItem = document.createElement('div');
  logItem.className = `log-item ${type}`;
  
  const icon = type === 'success' ? '✅' : type === 'warning' ? '⚠️' : '❌';
  logItem.textContent = `${icon} ${message}`;
  
  logContent.appendChild(logItem);
  
  // Auto-scroll to bottom
  logContent.scrollTop = logContent.scrollHeight;
  
  // Keep only last 20 logs in UI
  if (logContent.children.length > 20) {
    logContent.removeChild(logContent.firstChild);
  }
}

// ==================== ADVANCED FEATURES ====================

// Audio Monitoring
function setupAudioMonitoring(stream) {
  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    audioAnalyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(audioAnalyser);
    audioAnalyser.fftSize = 256;
    const bufferLength = audioAnalyser.frequencyBinCount;
    audioDataArray = new Uint8Array(bufferLength);
  } catch (error) {
    console.error('Audio setup error:', error);
  }
}

function startAudioMonitoring() {
  const canvas = document.getElementById('audioCanvas');
  const ctx = canvas.getContext('2d');
  const audioStatus = document.getElementById('audioStatus');
  
  function draw() {
    if (!audioAnalyser) return;
    
    requestAnimationFrame(draw);
    audioAnalyser.getByteFrequencyData(audioDataArray);
    
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    const barWidth = (canvas.width / audioDataArray.length) * 2.5;
    let barHeight;
    let x = 0;
    
    // Calculate average volume
    let sum = 0;
    for (let i = 0; i < audioDataArray.length; i++) {
      sum += audioDataArray[i];
      barHeight = audioDataArray[i] / 2;
      
      ctx.fillStyle = `rgb(${barHeight + 100}, 50, 150)`;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }
    
    const avgVolume = sum / audioDataArray.length;
    
    // Check for audio violations
    if (avgVolume > 30) {
      audioStatus.textContent = '🔊 Audio Detected';
      audioStatus.classList.add('warning');
      
      // Trigger violation every 10 seconds if continuous
      if (!window.lastAudioViolation || Date.now() - window.lastAudioViolation > 10000) {
        handleViolation('Background audio/talking detected', 'audioViolations');
        window.lastAudioViolation = Date.now();
      }
    } else {
      audioStatus.textContent = '🔇 Silent';
      audioStatus.classList.remove('warning');
    }
  }
  
  draw();
}

// Confidence Score
function updateConfidenceScore() {
  const bar = document.getElementById('confidenceBar');
  const text = document.getElementById('confidenceText');
  
  bar.style.width = confidenceScore + '%';
  
  if (confidenceScore >= 70) {
    bar.className = 'confidence-bar';
    text.textContent = confidenceScore + '% Trustworthy';
  } else if (confidenceScore >= 40) {
    bar.className = 'confidence-bar warning';
    text.textContent = confidenceScore + '% Suspicious';
  } else {
    bar.className = 'confidence-bar danger';
    text.textContent = confidenceScore + '% High Risk';
  }
}

// Emotion Detection
function updateEmotion(emotion) {
  const emotionBadge = document.getElementById('emotionBadge');
  const emotionEmojis = {
    neutral: '😐',
    happy: '😊',
    sad: '😢',
    angry: '😠',
    fearful: '😨',
    disgusted: '🤢',
    surprised: '😲'
  };
  
  const emoji = emotionEmojis[emotion] || '😐';
  emotionBadge.textContent = `${emoji} ${emotion.charAt(0).toUpperCase() + emotion.slice(1)}`;
}

// Screenshot Capture
function captureScreenshot(reason) {
  if (screenshots.length >= 10) return; // Limit to 10 screenshots
  
  const video = document.getElementById('video');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);
  
  const screenshot = canvas.toDataURL('image/jpeg', 0.7);
  screenshots.push(screenshot);
  
  logActivity(`Screenshot captured: ${reason}`, 'warning');
}

// Question Navigation Map
function initializeQuestionMap() {
  const grid = document.getElementById('questionGrid');
  grid.innerHTML = questions.map((_, i) => `
    <div class="question-box" id="qbox-${i}" onclick="jumpToQuestion(${i})">
      ${i + 1}
    </div>
  `).join('');
  updateQuestionMap();
}

function updateQuestionMap() {
  questions.forEach((_, i) => {
    const box = document.getElementById(`qbox-${i}`);
    if (!box) return;
    
    box.className = 'question-box';
    
    if (i === currentQuestion) {
      box.classList.add('current');
    } else if (answers[i]) {
      box.classList.add('answered');
    } else {
      box.classList.add('unanswered');
    }
  });
}

function jumpToQuestion(index) {
  loadQuestion(index);
  updateQuestionMap();
}

// ==================== INITIALIZATION ====================

// Prevent back button
window.history.pushState(null, null, window.location.href);
window.onpopstate = function() {
  window.history.pushState(null, null, window.location.href);
};

// Warn before closing
window.addEventListener('beforeunload', (e) => {
  if (document.getElementById('examScreen').classList.contains('active')) {
    e.preventDefault();
    e.returnValue = '';
    return '';
  }
});

console.log('AI Exam Proctoring System Initialized');
