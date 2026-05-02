

const firebaseConfig = {
  apiKey: "AIzaSyCJbE7yEffeNoUiY6iEX7rGEC-WNpH1-kg",
  authDomain: "fitlife-c177d.firebaseapp.com",
  projectId: "fitlife-c177d",
  storageBucket: "fitlife-c177d.firebasestorage.app",
  messagingSenderId: "1061839858623",
  appId: "1:1061839858623:web:bc84dff5bc10ff40ee4f0a",
  measurementId: "G-RHKS4XCY64"
};

// Check if Firebase is properly configured
const isFirebaseConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY" && 
 firebaseConfig.projectId !== "YOUR_PROJECT_ID";

if (!isFirebaseConfigured) {
  console.warn("⚠️ Firebase is not configured. Please update firebaseConfig in script.js with your actual Firebase credentials.");
}

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ================= AUTH SYSTEM =================

// Check login state
auth.onAuthStateChanged((user) => {
  if (user) {
    document.getElementById("auth").style.display = "none";
    document.getElementById("mainPage").style.display = "block";
    document.getElementById("usernameDisplay").innerText = `Welcome, ${user.email}`;
    loadProfile(user.email);
  } else {
    document.getElementById("auth").style.display = "block";
    document.getElementById("mainPage").style.display = "none";
  }
});

// SIGNUP
window.signup = async function () {
  if (!isFirebaseConfigured) {
    document.getElementById("status").innerText = "❌ Firebase not configured. Update firebaseConfig in script.js";
    return;
  }

  let email = document.getElementById("signupUser").value;
  let pass = document.getElementById("signupPass").value;

  if (!email || !pass) {
    document.getElementById("status").innerText = "Fill all fields";
    return;
  }

  try {
    await auth.createUserWithEmailAndPassword(email, pass);
    document.getElementById("status").innerText = "Signup successful!";
  } catch (err) {
    document.getElementById("status").innerText = err.message;
  }
};

// LOGIN
window.login = async function () {
  if (!isFirebaseConfigured) {
    document.getElementById("status").innerText = "❌ Firebase not configured. Update firebaseConfig in script.js";
    return;
  }

  let email = document.getElementById("loginUser").value;
  let pass = document.getElementById("loginPass").value;

  try {
    await auth.signInWithEmailAndPassword(email, pass);
  } catch (err) {
    document.getElementById("status").innerText = err.message;
  }
};

// LOGOUT
window.logout = function () {
  auth.signOut();
};

// ================= PROFILE (FIRESTORE) =================

// Save Profile
window.saveProfile = async function (e) {
  if (e) e.preventDefault();
  
  const user = auth.currentUser;
  if (!user) {
    alert("You must be logged in to save profile");
    return;
  }

  const profile = {
    name: document.getElementById("profileNameInput").value,
    age: document.getElementById("profileAgeInput").value,
    weight: document.getElementById("profileWeightInput").value,
    goal: document.getElementById("profileGoalInput").value
  };

  try {
    await db.collection("users").doc(user.email).set(profile);
    
    // Update display
    document.getElementById("profileName").innerText = profile.name;
    document.getElementById("profileAge").innerText = profile.age;
    document.getElementById("profileWeight").innerText = profile.weight;
    document.getElementById("profileGoal").innerText = profile.goal;
    
    alert("Profile saved!");
  } catch (err) {
    console.error(err);
    alert("Error saving profile: " + err.message);
  }
};

// Load Profile
async function loadProfile(email) {
  const docRef = db.collection("users").doc(email);
  const docSnap = await docRef.get();

  if (docSnap.exists) {
    const data = docSnap.data();

    // Update form inputs
    document.getElementById("profileNameInput").value = data.name || "";
    document.getElementById("profileAgeInput").value = data.age || "";
    document.getElementById("profileWeightInput").value = data.weight || "";
    document.getElementById("profileGoalInput").value = data.goal || "";

    // Update display
    document.getElementById("profileName").innerText = data.name || "-";
    document.getElementById("profileAge").innerText = data.age || "-";
    document.getElementById("profileWeight").innerText = data.weight || "-";
    document.getElementById("profileGoal").innerText = data.goal || "-";
  }
}

// Wire up profile form submit
document.addEventListener("DOMContentLoaded", function () {
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    profileForm.addEventListener("submit", saveProfile);
  }
});

// ================= CHAT SYSTEM =================

// Chat responses database
const chatResponses = {
  "hello": "Hi there! Welcome to FitLife. How can I help you today?",
  "hi": "Hey! 👋 Welcome to FitLife. What can I help you with?",
  "plans": "We offer 3 membership plans:\n• Basic: ₹999/month - Gym equipment & group classes\n• Standard: ₹1999/month - Personal training & nutrition advice\n• Premium: ₹2999/month - All-inclusive with spa & priority booking",
  "membership": "We offer 3 membership plans:\n• Basic: ₹999/month - Gym equipment & group classes\n• Standard: ₹1999/month - Personal training & nutrition advice\n• Premium: ₹2999/month - All-inclusive with spa & priority booking",
  "price": "We offer 3 membership plans:\n• Basic: ₹999/month - Gym equipment & group classes\n• Standard: ₹1999/month - Personal training & nutrition advice\n• Premium: ₹2999/month - All-inclusive with spa & priority booking",
  "classes": "We offer:\n• Weight Training - Build strength & muscle\n• Cardio - High-energy sessions\n• Yoga - Balance & flexibility\n• Personal Training - One-on-one coaching",
  "workout": "Our weekly schedule:\n• Mon: Chest + Triceps\n• Tue: Back + Biceps\n• Wed: Legs + Core\n• Thu: Shoulders + Abs\n• Fri: Full Body HIIT\n• Sat: Yoga & Mobility\n• Sun: Rest & Recovery",
  "diet": "We provide personalized diet plans! You can choose:\n• Veg Plan - Plant-based fitness nutrition\n• Non-Veg Plan - Protein-rich options\nCheck the Diet Plan section after logging in!",
  "bmi": "We have a BMI calculator! Enter your height (cm) and weight (kg) in the Profile section to calculate your BMI.",
  "trainer": "Meet our expert trainers:\n• John Doe - Strength training specialist (10 years experience)\n• Jane Smith - Yoga & mindfulness instructor\n• Mike Johnson - Cardio & endurance expert",
  "location": "📍 123 Fitness St, Gym City, GC 12345\nPhone: +1 (123) 456-7890",
  "contact": "📞 Phone: +1 (123) 456-7890\n📧 Fill out the contact form above\n📍 Visit us at 123 Fitness St, Gym City, GC 12345",
  "hours": "We're open 6 AM - 10 PM, 7 days a week!",
  "about": "FitLife Gym is dedicated to helping you achieve your fitness dreams with state-of-the-art equipment, certified trainers, and personalized programs.",
  "default": "Thanks for your message! For more info, please feel free to ask about our plans, classes, trainers, or visit us in person!"
};

// Find matching response
function getChatResponse(message) {
  const msg = message.toLowerCase().trim();
  
  // Check for exact matches
  if (chatResponses[msg]) {
    return chatResponses[msg];
  }
  
  // Check for partial matches
  for (const key in chatResponses) {
    if (msg.includes(key)) {
      return chatResponses[key];
    }
  }
  
  // Default response
  return chatResponses["default"];
}

// Send chat message
window.sendChat = function () {
  const chatInput = document.getElementById("chatInput");
  const message = chatInput.value.trim();
  
  if (!message) return;
  
  const chatWindow = document.getElementById("chatWindow");
  
  // Add user message
  const userMsg = document.createElement("div");
  userMsg.className = "chat-message user";
  userMsg.textContent = message;
  chatWindow.appendChild(userMsg);
  
  // Clear input
  chatInput.value = "";
  
  // Scroll to bottom
  chatWindow.scrollTop = chatWindow.scrollHeight;
  
  // Simulate bot typing and send response
  setTimeout(() => {
    const response = getChatResponse(message);
    const botMsg = document.createElement("div");
    botMsg.className = "chat-message bot";
    botMsg.textContent = response;
    chatWindow.appendChild(botMsg);
    
    // Scroll to bottom
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }, 500);
};

// Allow Enter key to send message
document.addEventListener("DOMContentLoaded", function () {
  const chatInput = document.getElementById("chatInput");
  if (chatInput) {
    chatInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        sendChat();
      }
    });
  }
});

// ================= MEMBERSHIP PLANS =================

// Choose Plan function
window.choosePlan = function (planName, price) {
  const email = prompt(`You selected the ${planName} plan (${price}).\n\nPlease enter your email to proceed:`);
  
  if (email === null) {
    // User clicked Cancel
    return;
  }
  
  if (!email.trim()) {
    alert("Please enter a valid email!");
    return;
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert("Please enter a valid email address!");
    return;
  }
  
  // Ask for phone number
  const phone = prompt(`Great! ${email}\n\nPlease enter your phone number:`, "91+");
  
  if (phone === null) {
    return;
  }
  
  if (!phone.trim()) {
    alert("Please enter a valid phone number!");
    return;
  }
  
  // Save plan choice to Firestore if logged in
  const user = auth.currentUser;
  if (user) {
    db.collection("memberships").doc(user.email).set({
      planName: planName,
      price: price,
      email: email,
      phone: phone,
      selectedDate: new Date(),
      status: "pending"
    }).then(() => {
      alert(`✅ Plan selection saved!\n\nPlan: ${planName}\nPrice: ${price}\nEmail: ${email}\nPhone: ${phone}\n\nOur team will contact you soon!`);
    }).catch((err) => {
      alert(`Plan selected!\n\nPlan: ${planName}\nPrice: ${price}\n\nOur team will contact you at:\n${email}\n${phone}`);
    });
  } else {
    // Not logged in - just show confirmation
    alert(`✅ Plan selected!\n\nPlan: ${planName}\nPrice: ${price}\n\nWe will contact you at:\n📧 ${email}\n📱 ${phone}\n\nPlease log in to save your choice to your profile!`);
  }
};
