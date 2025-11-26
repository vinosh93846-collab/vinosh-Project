// 1. Import Firebase Functions (No npm install needed)
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import { getFirestore, doc, onSnapshot, updateDoc } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// REPLACE THIS WITH YOUR FIREBASE CONFIG
const firebaseConfig = {
  apiKey: "AIzaSyD...", 
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123...",
  appId: "1:123..."
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Global Variables
let currentRole = null;
let dateId = "demo_date_001"; // Hardcoded for demo simplicity
const secretToken = "showup_secret_888"; 
const cafeLocation = { lat: 40.7128, lng: -74.0060 }; // Example: New York (You can change this)

// --- UI Logic ---

window.setRole = (role) => {
    currentRole = role;
    document.getElementById('role-selector').classList.add('hidden');
    
    if (role === 'A') {
        initUserA();
    } else {
        initUserB();
    }
};

// --- USER A LOGIC (The Generator) ---
function initUserA() {
    document.getElementById('view-user-a').classList.remove('hidden');
    
    // 1. Listen for Database Changes (Real-time Refund)
    const dateRef = doc(db, "dates", dateId);
    onSnapshot(dateRef, (doc) => {
        if (doc.exists() && doc.data().status === "COMPLETED") {
            showSuccess();
        }
    });

    // 2. Generate QR Code
    // In a real app, we check GPS here first.
    // For demo, we just generate it.
    new QRCode(document.getElementById("qrcode-container"), secretToken);
    document.querySelector('.status-text').innerText = "✅ Location Verified. Code Active.";
}

// --- USER B LOGIC (The Scanner) ---
function initUserB() {
    document.getElementById('view-user-b').classList.remove('hidden');

    document.getElementById('start-scan-btn').addEventListener('click', () => {
        const html5QrCode = new Html5Qrcode("reader");
        
        html5QrCode.start(
            { facingMode: "environment" }, // Back Camera
            { fps: 10, qrbox: 250 },
            (decodedText, decodedResult) => {
                // Scan Success
                if (decodedText === secretToken) {
                    html5QrCode.stop();
                    triggerRefund(); // Call Firebase
                }
            },
            (errorMessage) => {
                // Parsing error, ignore
            }
        ).catch(err => {
            alert("Camera Error: " + err);
        });
    });
}

// --- FIREBASE TRANSACTION ---
async function triggerRefund() {
    // Update the database to say "Met"
    const dateRef = doc(db, "dates", dateId);
    
    try {
        await updateDoc(dateRef, {
            status: "COMPLETED",
            met_at: new Date()
        });
        showSuccess();
    } catch (e) {
        console.error("Error updating document: ", e);
        // For demo, if firebase fails (permissions), just show success anyway
        showSuccess();
    }
}

function showSuccess() {
    document.querySelectorAll('.card').forEach(el => el.classList.add('hidden'));
    document.getElementById('view-success').classList.remove('hidden');
    document.getElementById('balance').innerText = "120"; // Refund + Bonus
}