# 🎓 AI-Based Online Exam Proctoring System

## 📌 Project Overview

An advanced **Frontend-based AI Proctoring System** that monitors student behavior during online examinations using **webcam face detection**, **tab switching detection**, **fullscreen enforcement**, and **suspicious activity tracking**.

---

## 🚀 Features

### ✅ Core Monitoring Features

1. **Face Detection & Tracking**
   - Real-time face detection using face-api.js
   - Alerts when face is not visible
   - Detects excessive head movement
   - Continuous monitoring every 3 seconds

2. **Tab Switching Detection**
   - Detects when student switches tabs
   - Monitors window focus loss (Alt+Tab)
   - Tracks browser minimize events

3. **Fullscreen Enforcement**
   - Automatically enters fullscreen mode
   - Alerts when student exits fullscreen
   - Prevents exam manipulation

4. **Keyboard & Mouse Control**
   - Disables right-click
   - Blocks copy/paste operations
   - Detects keyboard shortcuts (Ctrl+C, Ctrl+V, Alt+Tab)
   - Prevents developer tools access (F12)

5. **Warning System**
   - Maximum 5 warnings allowed
   - Auto-submit exam after 5 violations
   - Real-time warning counter
   - Color-coded alerts (green → orange → red)

6. **Activity Logging**
   - Real-time activity monitor
   - Timestamped violation logs
   - Complete activity timeline in results

7. **Violation Report**
   - Detailed proctoring report
   - Category-wise violation count
   - Professional result screen

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Structure & Layout |
| **CSS3** | Modern UI Design |
| **JavaScript (ES6+)** | Core Logic & Monitoring |
| **face-api.js** | AI Face Detection |
| **Web APIs** | Camera, Fullscreen, Visibility |

---

## 📁 Project Structure

```
AI-Based Online Exam Proctoring System/
│
├── index.html          # Main HTML file with all screens
├── style.css           # Complete styling
├── script.js           # Core proctoring logic
└── README.md           # Documentation
```

---

## 🎯 How It Works

### 1️⃣ Login Screen
- Student enters Name, ID, and Exam Code
- Validates input before proceeding

### 2️⃣ Instructions Screen
- Displays exam rules and guidelines
- Requests camera permission
- Loads face detection models

### 3️⃣ Exam Screen
- **Left Panel**: Questions with multiple-choice options
- **Right Panel**: 
  - Live webcam feed with face detection
  - Real-time activity log
  - Violation summary statistics
- **Header**: Timer and warning counter

### 4️⃣ Result Screen
- Exam submission confirmation
- Complete proctoring report
- Activity timeline
- Violation breakdown

---

## 🔧 Setup & Installation

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge)
- Webcam access
- Internet connection (for face-api.js CDN)

### Installation Steps

1. **Download/Clone the project**
   ```bash
   git clone <repository-url>
   cd "AI-Based Online Exam Proctoring System"
   ```

2. **Run with Live Server**

   **Option A: VS Code**
   - Install "Live Server" extension
   - Right-click `index.html` → "Open with Live Server"

   **Option B: Python**
   ```bash
   python -m http.server 8000
   ```
   Then open: `http://localhost:8000`

   **Option C: Node.js**
   ```bash
   npx serve
   ```

3. **Grant Camera Permission**
   - Browser will request camera access
   - Click "Allow" to proceed

---

## 🎮 Usage Instructions

### For Students:

1. Open the application in a web browser
2. Enter your credentials (Name, ID, Exam Code)
3. Read the instructions carefully
4. Click "Grant Camera Access & Start Exam"
5. Exam will enter fullscreen mode automatically
6. Answer questions and navigate using Previous/Next buttons
7. Click "Submit Exam" when finished

### Important Rules:
- ✅ Keep your face visible to the camera
- ✅ Stay in fullscreen mode
- ✅ Do not switch tabs or minimize browser
- ❌ Right-click is disabled
- ❌ Copy/paste is blocked
- ❌ Maximum 5 warnings allowed

---

## 🧪 Testing Checklist

| Test Case | Expected Result |
|-----------|----------------|
| Face moves left/right | Warning triggered |
| Face disappears from camera | Warning triggered |
| Switch to another tab | Warning triggered |
| Minimize browser | Warning triggered |
| Exit fullscreen (Esc) | Warning triggered |
| Right-click | Blocked + Warning |
| Ctrl+C / Ctrl+V | Blocked + Warning |
| Alt+Tab | Warning triggered |
| F12 (DevTools) | Blocked + Warning |
| 5 warnings reached | Auto-submit exam |

---

## 📊 Monitoring Capabilities

### Face Detection
- Uses TinyFaceDetector model (lightweight & fast)
- Detection interval: 3 seconds
- Tracks face position (X-axis)
- Movement threshold: 80 pixels

### Activity Tracking
- Tab visibility changes
- Window focus events
- Fullscreen state changes
- Keyboard events
- Mouse events

### Violation Categories
1. **Face Not Detected** - Camera can't see face
2. **Head Movement** - Excessive face movement
3. **Tab Switching** - Changed browser tab
4. **Fullscreen Exit** - Exited fullscreen mode
5. **Suspicious Activity** - Keyboard shortcuts, right-click

---

## 🎨 UI Features

- **Modern Gradient Design** - Purple gradient background
- **Responsive Layout** - Works on desktop and tablets
- **Real-time Updates** - Live warning counter and activity log
- **Color-coded Alerts** - Green (safe) → Orange (warning) → Red (danger)
- **Smooth Animations** - Fade-in effects and transitions
- **Professional Typography** - Clean, readable fonts

---

## 🔒 Security Features

1. **Camera Monitoring** - Continuous face detection
2. **Tab Lock** - Detects tab switching
3. **Fullscreen Lock** - Enforces fullscreen mode
4. **Input Blocking** - Disables copy/paste/right-click
5. **Shortcut Prevention** - Blocks Ctrl, Alt, F12 keys
6. **Back Button Prevention** - Prevents navigation
7. **Close Warning** - Warns before closing browser

---

## 🚀 Future Enhancements

- [ ] Eye tracking for gaze detection
- [ ] Multiple face detection (detect other people)
- [ ] Backend integration for data storage
- [ ] Admin dashboard for monitoring
- [ ] Real-time alerts to invigilators
- [ ] Screenshot capture on violations
- [ ] Audio monitoring
- [ ] Mobile device detection
- [ ] AI-based cheating pattern analysis
- [ ] Integration with LMS platforms

---

## 📝 Resume Description

**AI-Based Online Exam Proctoring System**

Developed a comprehensive frontend-based online exam proctoring system using JavaScript, HTML5, CSS3, and face-api.js. Implemented real-time face detection, tab switching monitoring, fullscreen enforcement, and suspicious activity tracking. The system features an intelligent warning mechanism with automatic exam submission after 5 violations, complete activity logging, and detailed violation reports. Utilized Web APIs for camera access, fullscreen control, and event monitoring to ensure exam integrity.

**Key Technologies:** JavaScript (ES6+), face-api.js, Web APIs, HTML5, CSS3  
**Features:** Face Detection, Tab Monitoring, Activity Logging, Violation Tracking

---

## 🎤 Viva Questions & Answers

### Q1: What inspired this project?
**Answer:** This project is inspired by online proctoring systems used by platforms like TCS iON, HackerRank, and Mettl. I studied their workflow and implemented a frontend-based monitoring solution using browser APIs and AI face detection.

### Q2: How does face detection work?
**Answer:** I used face-api.js library which implements TinyFaceDetector model. It analyzes video frames every 3 seconds, detects faces using neural networks, and tracks face position. If no face is detected or excessive movement occurs, a warning is triggered.

### Q3: How do you detect tab switching?
**Answer:** I use the Visibility API (document.visibilitychange event) and window blur events. When the user switches tabs or minimizes the browser, these events fire and trigger a violation.

### Q4: What are the limitations?
**Answer:** This is a frontend-only implementation. Advanced features like backend logging, admin dashboard, eye tracking, and multiple face detection can be added. Also, face detection requires good lighting and internet for CDN models.

### Q5: How is this different from manual proctoring?
**Answer:** Manual proctoring requires human invigilators to watch students, which is time-consuming and expensive. This system automates monitoring using AI, can handle unlimited students simultaneously, provides detailed reports, and ensures consistent rule enforcement.

### Q6: Can students bypass this system?
**Answer:** While no system is 100% foolproof, this implementation blocks common cheating methods. Advanced bypasses would require technical knowledge. In production, this would be combined with backend verification and additional security layers.

### Q7: What happens after 5 warnings?
**Answer:** The exam is automatically submitted, monitoring stops, camera is turned off, and the student is shown a result screen with a detailed violation report.

---

## 🐛 Troubleshooting

### Camera not working?
- Check browser permissions (Settings → Privacy → Camera)
- Ensure no other application is using the camera
- Try a different browser

### Face detection not working?
- Ensure good lighting
- Face the camera directly
- Check internet connection (models load from CDN)
- Wait 2-3 seconds for model initialization

### Fullscreen not working?
- Some browsers require user interaction
- Press F11 manually if needed
- Check browser fullscreen permissions

---

## 📄 License

This project is created for educational purposes.

---

## 👨‍💻 Developer

**Project Type:** Final Year Project / Academic Project  
**Domain:** Web Development, AI/ML, Computer Vision  
**Difficulty Level:** Advanced  
**Suitable For:** B.Tech/MCA Final Year Students

---

## 🌟 Project Highlights

✅ **Industry-Standard Design** - Professional UI/UX  
✅ **Real AI Implementation** - face-api.js integration  
✅ **Complete Workflow** - Login → Instructions → Exam → Results  
✅ **Production-Ready Code** - Clean, documented, maintainable  
✅ **Resume-Worthy** - Impressive for interviews  
✅ **Viva-Ready** - Complete documentation  

---

## 📞 Support

For any queries or issues, refer to the documentation or check browser console for error messages.

---

**⭐ Star this project if you find it useful!**
