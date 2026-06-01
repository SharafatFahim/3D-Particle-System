# Gesture Glow — Interactive 3D Particle System

A high-performance, real-time, browser-based interactive 3D particle simulation that morphs between beautiful geometric structures. The system integrates advanced computer vision via **MediaPipe Hands** to allow users to manipulate, scale, and expand particles in 3D space using natural hand gestures captured by their webcam.

---

## 🌟 Features

*   **6 Dynamic 3D Morphing Shapes**:
    *   🪷 **Lotus**: A symmetrical petal-based polar mathematical rose curve.
    *   ❤️ **Heart**: A volumetric parametric 3D heart with depth extrusion.
    *   🪐 **Saturn**: A spherical core surrounded by a tilted 25° ring system.
    *   🧘 **Buddha**: A multi-layered silhouette comprising a halo aura, lotus base, and meditation pose.
    *   🎆 **Fireworks**: A spherical Fibonacci shell distribution mimicking an exploding firework.
    *   🧬 **DNA Helix**: A double-helix strand with connecting horizontal base pairs.
*   **Real-time AI Gesture Tracking**:
    *   Uses **MediaPipe Hands** to track hand landmarks and skeletal structures.
    *   Calculates a **scale-invariant "tension" metric** from palm-to-fingertip distance ratios.
    *   **Left Hand**: Clenching/opening your fist expands or contracts the particles.
    *   **Right Hand**: Clenching/opening your fist scales the entire particle cluster.
    *   **Wrist Positioning**: Drift the center of the particle cloud in 3D by moving your hand around the frame.
*   **Premium Interactive Control Panel**:
    *   **Glassmorphic UI**: High-gloss, blur-saturated control deck with dark-mode HSL gradients.
    *   **Hand Tracking Status Dashboard**: Features real-time visual progress bars indicating left/right hand clench percentage.
    *   **Custom Color Theme Picker**: Modify the particle base and edge color gradient dynamically in real-time.
*   **Robust Fallbacks**:
    *   If webcam permissions are denied or unavailable, the system automatically transitions to an **automatic idle demo mode** with subtle organic pulsing, allowing users to interact via mouse drag/zoom and the UI panel.

---

## 🛠️ Technology Stack

*   **Core Logic**: JavaScript (ES6+), Three.js (r128) for WebGL rendering.
*   **Computer Vision**: Google MediaPipe Hands & MediaPipe Camera Utilities.
*   **Styling & UI**: Modern HTML5 Semantic Markup, CSS3 Custom Properties (variables), Backdrop-filters for glassmorphism.
*   **Fonts**: *Orbitron* (display) & *Inter* (body UI text) via Google Fonts.

---

## 🎮 How to Interact

### 🖐️ Gesture Controls (Webcam Mode)
*   **Left Hand (Fist Open/Closed)**: Expands/contracts particle positions from their origin.
*   **Right Hand (Fist Open/Closed)**: Scales the particle system size up/down.
*   **Hand Movement (X/Y)**: Moves the particle cloud's anchor point dynamically.

### 🖱️ Mouse Controls
*   **Left-Click + Drag**: Rotates the camera viewport around the 3D grid.
*   **Scroll Wheel / Pinch**: Zooms the viewport camera in and out.
*   *Note: Camera auto-rotation is paused when hands are active in the camera field of view.*

---

## 🚀 Running the Project Locally

Due to browser security protocols surrounding webcam access (`getUserMedia`), MediaPipe requires the application to be served via an HTTP/HTTPS context (e.g. `http://localhost` or `http://127.0.0.1`) rather than directly opening the `index.html` file (using the `file://` protocol).

### Options to Run a Local Server:

#### Option A: Python (Quickest)
If you have Python installed, run this command in your terminal within the project directory:
```bash
python3 -m http.server 8000
```
Then navigate to `http://localhost:8000` in your web browser.

#### Option B: Node.js / npm
You can install and run `http-server` globally or locally:
```bash
npx http-server .
```
Then open the port shown (usually `http://localhost:8080`) in your browser.

#### Option C: VS Code Extension
If using Visual Studio Code, you can install the **Live Server** extension, open the project directory, and click the **"Go Live"** button in the status bar.

---

## 📂 Project Structure

```text
├── index.html     # Webpage structure, library imports, and UI layout
├── styles.css     # Glassmorphic UI styling, CSS animations, and layout
├── app.js         # Three.js simulation logic & MediaPipe gesture pipelines
└── README.md      # Project documentation
```