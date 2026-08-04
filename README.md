# 🎨 Imagify – Real-Time AI Creative Studio

![React](https://img.shields.io/badge/React-19-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-black)
![Gemini AI](https://img.shields.io/badge/Google-Gemini-blueviolet)
![FLUX Model](https://img.shields.io/badge/Pollinations.ai-FLUX%20Model-orange)
![License](https://img.shields.io/badge/License-MIT-yellow)

> **🚀 From a Personal AI Image Assistant to a Real-Time AI Creative Studio!**
> 
> What started as a standalone AI text-to-image tool has evolved. Recognizing that the creative process rarely happens in isolation, we went back to the drawing board and completely transformed **Imagify** into a full-fledged collaborative workspace designed for teams, designers, and creators to build together in real time.

---

## ✨ What’s New in Imagify 2.0

### 🤝 1. Real-Time Collaboration Rooms
Powered by **Socket.io**, users can join live creation rooms. When a team member updates a prompt, applies an artistic style tag, or generates artwork, every action syncs instantly across everyone's screen in real time.

### 🖼️ 2. Image-to-Image & Style Referencing
Upload reference images alongside your text prompts! Our **Gemini-powered assistant** analyzes the uploaded image's lighting, composition, and color palette, blending it with the text prompt for precise, highly controlled Image-to-Image generation.

### 📁 3. Project Workspaces & RBAC Governance
Persistent project folders with **Role-Based Access Control (RBAC)**. Project owners can securely invite members via an in-app notification system, assigning **Editor** or **Viewer** permissions, while an **Activity Feed** tracks every modification with timestamped logs.

### 💬 4. Live Team Chat & Anti-Spam
A persistent, real-time chatbox built directly into the project workspaces—eliminating the need to switch to third-party messaging apps. Features include an **unread message badge system** and a **1.5-second anti-spam cooldown mechanism**.

### 🛡️ 5. Intelligent Content & Safety Filtering
To ensure a safe environment for all teams, we engineered a custom regex and keyword-based filtering system. It automatically intercepts and blocks violent, explicit, or offensive language across both **image generation prompts** and **live chat messages**.

### ⚡ 6. Upgraded AI Engine (FLUX Model)
We upgraded our image generation engine to **Pollinations.ai**, specifically routing generation requests through the photorealistic **FLUX model** to deliver high-fidelity results with zero credit bottlenecks.

---

## 🖥️ Tech Stack

### Frontend
- **Framework:** React 19, Vite
- **Styling & UI:** Tailwind CSS, Lucide React Icons
- **Animations:** Motion (Framer Motion)
- **Real-Time Communication:** Socket.io-client
- **HTTP & Toast Notifications:** Axios, React Router, React Toastify

### Backend
- **Runtime & Framework:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose ORM
- **Real-Time Socket Layer:** Socket.io
- **Security & Authentication:** JWT (JSON Web Tokens), Bcrypt, Regex Safety Middleware
- **Payment Gateway:** Razorpay API
- **AI Engines:** Google Gemini AI API, Pollinations.ai (FLUX Model Engine)

---

## 🧠 Imagify 2.0 Workflow Architecture

                   [ User Prompt / Image Reference Upload ]
                                     │
                                     ▼
             [ Regex & Keyword Safety Content Guardrail ]
                                     │
                  ┌──────────────────┴──────────────────┐
                  ▼                                     ▼
        (Violation Intercepted)                 (Passed Safety Check)
                  │                                     │
       [ Real-time Alert Triggered ]                    ▼
                                       [ Google Gemini Analysis Engine ]
                                    (Lighting, Composition & Palette Sync)
                                                        │
                                                        ▼
                                       [ Pollinations.ai (FLUX Model) ]
                                                        │
                                                        ▼
                                       [ Socket.io Room Broadcast ]
                               (Syncs Gallery, Chat & Activity Feed Live)

---
# 🚀 Screenshots

## 🏠 Home Page

<img width="1903" height="870" alt="Screenshot 2026-08-03 233536" src="https://github.com/user-attachments/assets/c8eca1fd-9e70-4b05-89d6-92714028e876" />

<img width="1892" height="879" alt="Screenshot 2026-08-03 233548" src="https://github.com/user-attachments/assets/d76f578c-2f7e-4691-b853-9bc07188ddb0" />


---

## ⚙️ How It Works

<img width="1901" height="873" alt="Screenshot 2026-08-03 233605" src="https://github.com/user-attachments/assets/48006233-7058-4548-95fb-93a50ab2d1f6" />


---

## ❓ FAQ Section

<img width="1908" height="870" alt="Screenshot 2026-08-03 233617" src="https://github.com/user-attachments/assets/687b0344-5216-46ba-8841-d483564fb793" />



---

## 🎨 Creation Studio
<img width="1900" height="860" alt="Screenshot 2026-08-03 233523" src="https://github.com/user-attachments/assets/e1ce2ba9-1874-4fbc-8d34-cad153ce5b42" />



---
### 🎨 Live Collaboration Workspace & Chat
<img width="1919" height="887" alt="Screenshot 2026-08-03 160155" src="https://github.com/user-attachments/assets/d836b4ac-ed61-4fc6-8e09-816a8b06fa5c" />


---

## 🤖 AI Prompt Assistant

<img width="1600" height="723" alt="image" src="https://github.com/user-attachments/assets/617c0ada-becd-44e4-8385-8f481d700594" />


---
### 🖼️ Image-to-Image & Style Reference Studio
<img width="1893" height="868" alt="Screenshot 2026-08-04 100111" src="https://github.com/user-attachments/assets/86433e93-a7f3-46be-b30f-ffc4e4d24da7" />


---
### 📁 Project Gallery & Activity Feed
<img width="1887" height="768" alt="Screenshot 2026-08-03 160613" src="https://github.com/user-attachments/assets/7c8fd119-c6cc-4d7b-b4b5-97a0433bb279" />
<img width="1919" height="883" alt="Screenshot 2026-08-03 155229" src="https://github.com/user-attachments/assets/cc884685-728c-4cc6-bf16-df1a480e2107" />
<img width="1919" height="871" alt="Screenshot 2026-08-03 155243" src="https://github.com/user-attachments/assets/df1c3e33-cebb-4175-86b7-0698f5000aa6" />




---

## 🖼️ Generated Result

<img width="1600" height="734" alt="image" src="https://github.com/user-attachments/assets/093bed38-a873-49eb-a42e-606b3cdd66c0" />


---

## 💳 Pricing Plans

<img width="1600" height="732" alt="image" src="https://github.com/user-attachments/assets/1939fbc8-31c4-443d-816a-6fff29a99a23" />


---

## 📁 My Creations

<img width="1908" height="874" alt="Screenshot 2026-08-03 160538" src="https://github.com/user-attachments/assets/a8d99641-03f0-4a6b-9942-0cb1c7224faf" />



---

# ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/yourusername/imagify.git
```

Frontend

```bash
cd client
npm install
npm run dev
```

Backend

```bash
cd server
npm install
npm run server
```

---

# 🔑 Environment Variables

### Server

```env
MONGODB_URI=
JWT_SECRET=

GEMINI_API_KEY=


RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

### Client

```env
VITE_BACKEND_URL=
VITE_RAZORPAY_KEY_ID=
```

---

# 🧠 AI & Real-Time Workflow

User Text Prompt / Image Reference
│
▼
Safety & Content Guardrail
(Regex & Keyword Filter Check)
│
▼
Gemini AI
(Prompt Enhancement & Image Analysis)
│
▼
Pollinations.ai (FLUX Model)
(High-Fidelity Image Synthesis)
│
▼
MongoDB Storage
│
▼
Socket.io Event Sync
│
▼
Live Broadcast to Workspace Room


---

# 💳 Credit Workflow

Purchase Credits
│
▼
Razorpay Payment
│
▼
Payment Verification
│
▼
Credits Updated
│
▼
Generate AI Assets


---

# 📂 Project Structure

```text
Imagify
│
├── client
│   ├── src
│   │   ├── components
│   │   │   ├── common       # Navbar, Footer, Modals, ChatBox, Notifications
│   │   │   ├── studio       # PromptInput, StyleSelector, ImageToImageUploader
│   │   │   └── workspace    # ActivityFeed, MembersList, AssetGallery, RoleBadge
│   │   ├── pages            # Home, ProjectWorkspace, Dashboard, BuyCredit
│   │   ├── context          # AppContext (Auth, Socket.io, Workspace State)
│   │   ├── assets           # Icons, Media, Visual Assets
│   │   └── App.jsx
│   └── vite.config.js
│
├── server
│   ├── config               # Database & Socket.io Initialization
│   ├── controllers          # Workspace, AI, Chat, User, Payment Controllers
│   ├── middleware           # JWT Auth, RBAC Guards, Content Moderation Middleware
│   ├── models               # User, Workspace, ChatMessage, Activity Log Models
│   ├── routes               # Express REST API Endpoints
│   ├── sockets              # Real-Time Event Handlers & Chat Sockets
│   └── server.js            # Express Server & Socket.io Bootstrapper
│
└── README.md
```

# 🔒 Security, Authentication & Governance

- 👤 **User Auth:** JWT-based Token Authentication & Bcrypt Password Hashing.
- 🛡️ **Role-Based Access Control (RBAC):** Granular permissions for *Owner*, *Editor*, and *Viewer* roles within workspaces.
- 🚨 **Safety Content Guardrails:** Automated Regex and keyword filtering for explicit, violent, or profane prompt & chat intercept.
- ⌛ **Anti-Spam Controls:** Cooldown mechanisms (1.5s delay) to prevent message flooding in live room chats.
- 🔔 **Workspace Notifications:** Secure in-app room invitations and real-time permission updates.

---

# 📦 APIs & Engines Used

- 🧠 **Google Gemini AI API:** Prompt enhancement, style parsing, and reference image analysis.
- ⚡ **Pollinations.ai (FLUX Model):** Open-source, photorealistic text-to-image synthesis engine.
- 🔌 **Socket.io Engine:** Bi-directional WebSockets for real-time collaboration, live messaging, and room syncing.
- 💳 **Razorpay Payment Gateway:** Secure payment processing for credit purchases.

---

# 🚀 Future Roadmap

- 🖌️ **In-Canvas AI Inpainting & Outpainting:** Edit specific regions of generated assets directly inside the canvas.
- 🔍 **Native Resolution Upscaling:** Super-resolution upscaling for high-dpi print downloads.
- 🎙️ **Voice Prompts:** Real-time speech-to-prompt AI creation.
- 🌐 **Public Community Showcase:** Publish, share, and remix creative studio projects.

---

# 👨‍💻 Contributors

### Pragati Singh
GitHub: [https://github.com/pragati956](https://github.com/pragati956)

---

### Sandipan Ray
GitHub: [https://github.com/notoveryet-51](https://github.com/notoveryet-51)

---

# 📄 License

This project is licensed under the **MIT License**.

---

⭐ **If you found this project useful, consider giving it a star on GitHub!**
⭐ If you found this project useful, consider giving it a star!
